export type Day = {
  date: Date
  isCurrentMonth: boolean
  isSelected: boolean
  isToday: boolean
}

export function isSameCalendarDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

export class DatePickerEngine {
  private currentDate: Date
  private selectedDate: Date | null

  constructor(initialDate?: Date) {
    this.currentDate = initialDate || new Date()
    this.selectedDate = null
  }

  getMonth(): number {
    return this.currentDate.getMonth() // 0–11
  }

  getYear(): number {
    return this.currentDate.getFullYear()
  }

  nextMonth(): void {
    this.currentDate = new Date(
      this.getYear(),
      this.getMonth() + 1,
      1
    )
  }

  prevMonth(): void {
    this.currentDate = new Date(
      this.getYear(),
      this.getMonth() - 1,
      1
    )
  }

  getMonthGrid(): Day[][] {
    const year = this.getYear()
    const month = this.getMonth()

    const today = new Date()
  
    const firstDayOfMonth = new Date(year, month, 1)
    const startDay = firstDayOfMonth.getDay() // 0 (Sunday) – 6 (Saturday)
  
    const daysInMonth = new Date(year, month + 1, 0).getDate()
  
    const grid: Day[] = []

    // 1. Leading days from the previous month
    for (let i = startDay - 1; i >= 0; i--) {
      const date = new Date(year, month, -i)

      grid.push({
        date,
        isCurrentMonth: false,
        isSelected: this.isSelected(date),
        isToday: isSameCalendarDay(date, today)
      })
    }
  
    // 2. Days in the current month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day)

      grid.push({
        date,
        isCurrentMonth: true,
        isSelected: this.isSelected(date),
        isToday: isSameCalendarDay(date, today)
      })
    }
  
    // 3. Pad to 42 cells (6 weeks)
    const totalCells = 42
    const remaining = totalCells - grid.length
  
    for (let i = 1; i <= remaining; i++) {
      const date = new Date(year, month + 1, i)

      grid.push({
        date,
        isCurrentMonth: false,
        isSelected: this.isSelected(date),
        isToday: isSameCalendarDay(date, today)
      })
    }
  
    // 4. Split into weeks
    const weeks: Day[][] = []
  
    for (let i = 0; i < grid.length; i += 7) {
      weeks.push(grid.slice(i, i + 7))
    }
  
    return weeks
  }

  selectDate(date: Date): void {
    this.selectedDate = date
  }

  isSelected(date: Date): boolean {
    if (!this.selectedDate) return false
  
    return (
      date.getFullYear() === this.selectedDate.getFullYear() &&
      date.getMonth() === this.selectedDate.getMonth() &&
      date.getDate() === this.selectedDate.getDate()
    )
  }

  getSelectedDate(): Date | null {
    return this.selectedDate
  }

}