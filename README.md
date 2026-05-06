# Headless Date Picker

## Overview

This project implements a headless Date Picker component where the core logic is fully decoupled from the UI layer.

The goal was to demonstrate strong separation of concerns by building a reusable **date engine in TypeScript** and integrating it with a **Vue 3 UI layer**.


## Architecture

The solution is divided into two main parts:

### 1. DatePicker Engine (Vanilla TypeScript)

Located in:

```
src/engine/datePicker.ts
```

Responsibilities:

* Manage current date state (month/year)
* Generate calendar grid (including leading/trailing days)
* Handle date selection
* Provide utility methods (`isSelected`, `isToday`)

Key decisions:

* No external libraries were used (e.g., Moment, Day.js)
* Native `Date` API was used carefully to avoid common pitfalls
* The engine is framework-agnostic and can be reused in any environment


### 2. Vue 3 Component (UI Layer)

Located in:

```
src/components/DatePicker.vue
```

Responsibilities:

* Render calendar UI
* Handle user interactions
* Bridge engine state with Vue reactivity

Important detail:
Since the engine is not reactive, a Vue `ref` is used as a trigger to sync UI updates.


## State Management Strategy

The engine owns all the business logic and internal state.

Vue acts as a **consumer**, pulling data via:

* `getMonthGrid()`
* `getSelectedDate()`

A reactive reference (`ref`) is used to trigger re-renders when the engine updates.

The engine is intentionally non-reactive. Vue is used as a bridge layer to trigger UI updates when the internal state of the engine changes.

This separation ensures that the business logic remains framework-agnostic while the UI layer handles reactivity concerns.

## Calendar Logic

The calendar grid is generated as a 6x7 matrix (42 cells), ensuring consistent layout.

It includes:

* Days from the current month
* Leading days from the previous month
* Trailing days from the next month

This avoids layout shifts and simplifies rendering.


## Accessibility

Basic keyboard support implemented:

* `Escape` key closes the calendar


## Styling

* CSS Custom Properties are used for theming
* No hardcoded design tokens
* Component is easily customizable


## How to Run

```bash
npm install
npm run dev
```

### Temporal API

The Temporal API was considered for this implementation. However, due to its limited browser support at the time, the native Date object was used instead without dependencies.

The design of the engine allows easy migration to Temporal in the future.

## Notes on Date Handling

The native `Date` object was used with care:

* Avoided mutating methods like `setMonth`
* Relied on safe constructors (`new Date(year, month, day)`)
* Used known patterns like `new Date(year, month + 1, 0)` to get last day of month


## Conclusion

This implementation prioritizes:

* Clean architecture
* Reusability
* Separation of concerns

The engine can be reused across frameworks, while the Vue layer remains simple and focused on rendering.
