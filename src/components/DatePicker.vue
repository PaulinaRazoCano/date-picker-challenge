<template>
  <div ref="datePickerRoot" class="date-picker">
    <input
      ref="inputRef"
      type="text"
      :value="formattedDate"
      :placeholder="placeholder"
      readonly
      role="combobox"
      aria-haspopup="dialog"
      :aria-expanded="isOpen"
      :aria-controls="isOpen ? dialogId : undefined"
      @click="openCalendar"
    />

    <div
      v-if="isOpen"
      :id="dialogId"
      class="calendar"
      role="dialog"
      aria-modal="true"
      :aria-labelledby="monthLabelId"
      tabindex="-1"
      @keydown="onCalendarKeydown"
    >
      <div class="header">
        <button
          type="button"
          class="nav-btn"
          aria-label="Previous month"
          @click="prevMonth"
        >
          ‹
        </button>
        <span :id="monthLabelId" class="month-title">{{ monthLabel }}</span>
        <button
          type="button"
          class="nav-btn"
          aria-label="Next month"
          @click="nextMonth"
        >
          ›
        </button>
      </div>

      <div class="week days-header" role="row">
        <span
          v-for="col in weekDayHeaders"
          :key="col.id"
          role="columnheader"
          class="dow"
        >
          {{ col.short }}
        </span>
      </div>

      <div
        v-for="(week, weekIndex) in grid"
        :key="weekIndex"
        class="week"
        role="row"
      >
        <template v-for="(day, dayIndex) in week" :key="dayKey(day)">
          <button
            v-if="day.isCurrentMonth"
            type="button"
            class="day"
            :class="{
              selected: day.isSelected,
              today: day.isToday
            }"
            :aria-label="dayAriaLabel(day)"
            :aria-current="day.isToday ? 'date' : undefined"
            :aria-pressed="day.isSelected"
            :ref="(el) => setCellRef(weekIndex * 7 + dayIndex, el)"
            @click="selectDay(day.date)"
          >
            {{ day.date.getDate() }}
          </button>
          <span
            v-else
            class="day outside"
            aria-hidden="true"
          >
            {{ day.date.getDate() }}
          </span>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onUnmounted, useId } from 'vue'
import { DatePickerEngine, isSameCalendarDay, type Day } from '../engine/datePicker'

export type InputDateFormatStyle = 'short' | 'medium' | 'long' | 'iso'

const props = withDefaults(
  defineProps<{
    /** BCP 47 locale for labels and input formatting */
    locale?: string
    /** Display style for the value in the input; `iso` → YYYY-MM-DD (local calendar date) */
    inputDateFormat?: InputDateFormatStyle
    placeholder?: string
  }>(),
  {
    locale: 'en-US',
    inputDateFormat: 'medium',
    placeholder: 'Select a date'
  }
)

const dialogId = useId()
const monthLabelId = useId()

const weekDayHeaders = [
  { id: 'd0', short: 'Su' },
  { id: 'd1', short: 'Mo' },
  { id: 'd2', short: 'Tu' },
  { id: 'd3', short: 'We' },
  { id: 'd4', short: 'Th' },
  { id: 'd5', short: 'Fr' },
  { id: 'd6', short: 'Sa' }
] as const

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && isOpen.value) {
    isOpen.value = false
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
  document.removeEventListener('pointerdown', onDocPointerDown, true)
})

const engine = new DatePickerEngine()
const currentDate = ref(new Date())

const isOpen = ref(false)
const grid = ref(engine.getMonthGrid())

const datePickerRoot = ref<HTMLElement | null>(null)
const inputRef = ref<HTMLInputElement | null>(null)
const cellRefs = ref<(HTMLButtonElement | null)[]>(
  Array.from({ length: 42 }, () => null)
)

const focusedFlatIndex = ref(0)

function setCellRef(i: number, el: unknown) {
  if (el instanceof HTMLButtonElement) cellRefs.value[i] = el
  else cellRefs.value[i] = null
}

function dayKey(day: Day): string {
  const d = day.date
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
}

function formatDateForInput(date: Date): string {
  if (props.inputDateFormat === 'iso') {
    const y = date.getFullYear()
    const m = String(date.getMonth() + 1).padStart(2, '0')
    const d = String(date.getDate()).padStart(2, '0')
    return `${y}-${m}-${d}`
  }
  return date.toLocaleDateString(props.locale, {
    dateStyle: props.inputDateFormat
  })
}

function dayAriaLabel(day: Day): string {
  return day.date.toLocaleDateString(props.locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
}

function bump() {
  currentDate.value = new Date()
  grid.value = engine.getMonthGrid()
}

function getInitialFocusFlatIndex(): number {
  const flat = grid.value.flat()
  const selected = engine.getSelectedDate()
  if (selected) {
    const idx = flat.findIndex(
      (d) => d.isCurrentMonth && isSameCalendarDay(d.date, selected)
    )
    if (idx >= 0) return idx
  }
  const todayIdx = flat.findIndex((d) => d.isCurrentMonth && d.isToday)
  if (todayIdx >= 0) return todayIdx
  const first = flat.findIndex((d) => d.isCurrentMonth)
  return first >= 0 ? first : 0
}

function focusCurrentFlatIndex() {
  nextTick(() => {
    cellRefs.value[focusedFlatIndex.value]?.focus()
  })
}

function moveHorizontal(delta: 1 | -1) {
  const flat = grid.value.flat()
  let i = focusedFlatIndex.value
  for (let s = 0; s < 42; s++) {
    i = (i + delta + 42) % 42
    if (flat[i]?.isCurrentMonth) {
      focusedFlatIndex.value = i
      focusCurrentFlatIndex()
      return
    }
  }
}

function moveVertical(dir: 1 | -1) {
  const flat = grid.value.flat()
  const from = focusedFlatIndex.value
  const row = Math.floor(from / 7)
  const col = from % 7
  const newRow = row + dir
  if (newRow < 0 || newRow > 5) return

  const direct = newRow * 7 + col
  if (flat[direct]?.isCurrentMonth) {
    focusedFlatIndex.value = direct
    focusCurrentFlatIndex()
    return
  }

  for (const off of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6]) {
    const t = newRow * 7 + col + off
    if (t < newRow * 7 || t > newRow * 7 + 6) continue
    if (flat[t]?.isCurrentMonth) {
      focusedFlatIndex.value = t
      focusCurrentFlatIndex()
      return
    }
  }
}

function focusFirstOfMonth() {
  const idx = grid.value.flat().findIndex((d) => d.isCurrentMonth)
  if (idx >= 0) {
    focusedFlatIndex.value = idx
    focusCurrentFlatIndex()
  }
}

function focusLastOfMonth() {
  const flat = grid.value.flat()
  for (let i = flat.length - 1; i >= 0; i--) {
    if (flat[i].isCurrentMonth) {
      focusedFlatIndex.value = i
      focusCurrentFlatIndex()
      return
    }
  }
}

function onCalendarKeydown(e: KeyboardEvent) {
  if (!isOpen.value) return

  if (e.key === 'ArrowRight') {
    e.preventDefault()
    moveHorizontal(1)
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault()
    moveHorizontal(-1)
  } else if (e.key === 'ArrowDown') {
    e.preventDefault()
    moveVertical(1)
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    moveVertical(-1)
  } else if (e.key === 'Home') {
    e.preventDefault()
    focusFirstOfMonth()
  } else if (e.key === 'End') {
    e.preventDefault()
    focusLastOfMonth()
  }
}

function onDocPointerDown(e: Event) {
  const t = e.target as Node
  if (datePickerRoot.value?.contains(t)) return
  isOpen.value = false
}

function openCalendar() {
  grid.value = engine.getMonthGrid()
  isOpen.value = true
}

watch(isOpen, (open) => {
  if (open) {
    document.addEventListener('pointerdown', onDocPointerDown, true)
    nextTick(() => {
      focusedFlatIndex.value = getInitialFocusFlatIndex()
      nextTick(() => cellRefs.value[focusedFlatIndex.value]?.focus())
    })
  } else {
    document.removeEventListener('pointerdown', onDocPointerDown, true)
    nextTick(() => inputRef.value?.focus())
  }
})

function nextMonth() {
  engine.nextMonth()
  bump()
  if (isOpen.value) {
    focusedFlatIndex.value = getInitialFocusFlatIndex()
    focusCurrentFlatIndex()
  }
}

function prevMonth() {
  engine.prevMonth()
  bump()
  if (isOpen.value) {
    focusedFlatIndex.value = getInitialFocusFlatIndex()
    focusCurrentFlatIndex()
  }
}

function selectDay(date: Date) {
  engine.selectDate(date)
  bump()
  isOpen.value = false
}

const monthLabel = computed(() => {
  currentDate.value

  const date = new Date(engine.getYear(), engine.getMonth())
  return date.toLocaleDateString(props.locale, {
    month: 'long',
    year: 'numeric'
  })
})

const formattedDate = computed(() => {
  currentDate.value

  const selected = engine.getSelectedDate()
  if (!selected) return ''

  return formatDateForInput(selected)
})
</script>

<style scoped>
.date-picker {
  --dp-radius: var(--radius-md);
  --dp-accent: var(--accent);
  --dp-text: var(--text-h);
  --dp-muted: var(--text);
  --dp-surface: var(--code-bg);
  --dp-panel-bg: var(--bg);
  --dp-border: var(--border);
  --dp-hover: var(--interactive-hover);
  --dp-on-accent: var(--on-accent);

  position: relative;
  width: 100%;
  max-width: 280px;
}

input {
  width: 100%;
  box-sizing: border-box;
  padding: 10px 12px;
  color: var(--dp-text);
  background: var(--dp-surface);
  border: 1px solid var(--dp-border);
  border-radius: var(--dp-radius);
}

input:focus-visible {
  outline: 2px solid var(--dp-accent);
  outline-offset: 2px;
}

.calendar {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  right: 0;
  background: var(--dp-panel-bg);
  border: 1px solid var(--dp-border);
  border-radius: var(--dp-radius);
  padding: 10px;
  z-index: 10;
  box-shadow: var(--shadow);
}

.calendar:focus-visible {
  outline: none;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.month-title {
  text-transform: capitalize;
  color: var(--dp-text);
  font-weight: 500;
}

.nav-btn {
  border: none;
  background: transparent;
  color: var(--dp-text);
  cursor: pointer;
  font-size: 1.25rem;
  line-height: 1;
  padding: 4px 8px;
  border-radius: var(--radius-sm);
}

.nav-btn:hover {
  background: var(--dp-hover);
}

.nav-btn:focus-visible {
  outline: 2px solid var(--dp-accent);
  outline-offset: 2px;
}

.week {
  display: flex;
  gap: 4px;
  margin-bottom: 4px;
}

.day {
  width: 30px;
  height: 30px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  color: var(--dp-text);
  cursor: pointer;
  border-radius: var(--radius-sm);
  font: inherit;
  padding: 0;
}

.day:focus-visible {
  outline: 2px solid var(--dp-accent);
  outline-offset: 2px;
}

.day.outside {
  color: var(--dp-muted);
  opacity: 0.55;
  cursor: default;
}

.day.selected {
  background: var(--dp-accent);
  color: var(--dp-on-accent);
  border-radius: 50%;
}

.day:hover:not(.outside) {
  background: var(--dp-hover);
}

.day.today:not(.selected) {
  border: 1px solid var(--dp-border);
}

.days-header {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: var(--dp-muted);
}

.dow {
  flex: 1 1 0;
  min-width: 0;
  text-align: center;
  font-size: 10px;
}
</style>
