<script setup lang="ts">
import DatePicker from './components/DatePicker.vue'
</script>

<template>
  <div class="demo-page">
    <header class="demo-header">
      <h1 class="demo-title">Date picker</h1>
      <p class="demo-lead">
        Pick a date from the calendar. Click or focus the field and press
        <kbd>Esc</kbd> to close the panel.
      </p>
    </header>

    <main class="demo-main">
      <!-- inputDateFormat: short | medium | long | iso (YYYY-MM-DD); optional locale -->
      <DatePicker input-date-format="medium" locale="en-US" />
    </main>

    <p class="demo-hint" role="note">
      Vanilla TypeScript engine with no dependencies. Vue is only the UI layer.
    </p>
    <p class="demo-hint" role="note">
      By Paulina Razo
    </p>
  </div>
</template>

<style scoped>
.demo-page {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 36rem;
  margin-inline: auto;
  padding: clamp(1.5rem, 5vw, 3rem) 1.25rem;
  gap: 1.75rem;
  box-sizing: border-box;
}

.demo-header {
  text-align: center;
  max-width: 28rem;
}

h1.demo-title {
  margin: 0 0 0.75rem;
  font-size: clamp(1.5rem, 4vw, 2.25rem);
  letter-spacing: -0.03em;
  line-height: 1.2;
}

.demo-lead {
  margin: 0;
  font-size: 0.95rem;
  line-height: 1.55;
  color: var(--text);
}

.demo-lead kbd {
  font-family: var(--mono);
  font-size: 0.8em;
  padding: 0.12em 0.4em;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--code-bg);
  color: var(--text-h);
}

.demo-main {
  width: 100%;
  display: flex;
  justify-content: center;
}

.demo-hint {
  margin: 0;
  font-size: 0.8rem;
  color: var(--text);
  opacity: 0.85;
  text-align: center;
  max-width: 24rem;
}
</style>
