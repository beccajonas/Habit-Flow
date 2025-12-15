# Personal Habit Tracker - Design Guidelines

## Design Approach

**Selected Approach:** Design System with Linear/Notion inspiration
**Rationale:** As a daily-use productivity tool, this app prioritizes clarity, efficiency, and motivational feedback over visual flourish. Drawing from Linear's clean aesthetics and Notion's content organization creates an interface that users can engage with effortlessly every day.

**Core Principles:**
- Clarity over decoration: Every element serves habit tracking
- Instant feedback: Visual confirmation of completions and progress
- Motivational without distraction: Subtle celebratory moments
- Scannable at a glance: Users should quickly assess daily progress

---

## Typography

**Font Stack:** Inter (Google Fonts) - exceptional readability for data-dense interfaces

**Hierarchy:**
- Page titles: text-2xl, font-semibold (Dashboard, My Habits)
- Habit names: text-lg, font-medium
- Streak counters: text-3xl, font-bold (for prominence)
- Motivational messages: text-base, font-normal
- Metadata (last completed, frequency): text-sm, font-normal
- Progress percentages: text-sm, font-medium

---

## Layout System

**Spacing Primitives:** Tailwind units of 2, 4, 6, and 8
- Component padding: p-4 to p-6
- Card spacing: gap-4
- Section margins: mb-6 to mb-8
- Icon-to-text spacing: gap-2

**Container Strategy:**
- Main content: max-w-5xl mx-auto (focused, not sprawling)
- Dashboard grid: 1 column mobile, 2 columns desktop for habit cards
- No hero section needed - dashboard immediately actionable

---

## Component Library

### Dashboard Layout
Full-page application interface with sidebar navigation (desktop) or bottom nav (mobile). Main content area displays habit cards in responsive grid.

### Habit Cards
Rounded containers (rounded-lg) with:
- Large checkbox/circle indicator for completion (left-aligned)
- Habit name and frequency label
- Current streak display with flame/fire icon
- Horizontal progress bar showing weekly/monthly completion rate
- Small "Edit" icon button (top-right corner)

### Progress Bars
- Height: h-2 (subtle but visible)
- Rounded: rounded-full
- Width fills container
- Percentage label adjacent (e.g., "6/7 days")

### Streak Display
- Large number with icon (🔥 or equivalent from Heroicons)
- Format: "12 day streak" below number
- Milestone celebrations at 7, 30, 100 days (subtle badge or highlight)

### Motivational Messages
Fixed position banner (top of dashboard) that rotates based on:
- Morning: "Ready to build great habits today?"
- Completion milestones: "Amazing! 5 habits completed today! 🎉"
- Streak achievements: "You're on fire! 7 day streak!"
- Low activity: "Every journey starts with a single step"

Messages use rounded-md banner with icon, dismissible but reappears daily.

### Calendar View
Monthly grid showing completion dots or checkmarks for selected habit. Toggleable modal/slide-out panel. Uses minimal table structure with date headers.

### Create/Edit Habit Modal
Centered modal (max-w-md) with:
- Habit name input (large, prominent)
- Frequency selector (radio buttons: Daily, Weekly with day selection)
- Goal setting (optional target days per week)
- Delete button (if editing, positioned at bottom with warning styling)

### Navigation
**Desktop:** Left sidebar (w-64) with:
- App logo/name at top
- Dashboard link
- "Add Habit" button (prominent)
- Archive/settings at bottom

**Mobile:** Bottom navigation bar with 3-4 icons

---

## Interactions & Animations

**Completion Action:** 
Checkbox click triggers gentle scale animation (scale-105) and check animation. Progress bar fills smoothly (transition-all duration-300).

**Streak Milestones:**
At 7, 30, 100 days, show brief confetti animation or subtle glow effect around streak number (use lightweight library like canvas-confetti).

**No Distracting Animations:**
Avoid: scroll-triggered effects, continuous animations, elaborate transitions. Keep interface calm for daily use.

---

## Accessibility

- All checkboxes keyboard accessible with visible focus states
- Progress bars include aria-labels with completion percentages
- Motivational messages use role="status" for screen reader announcements
- High contrast ratios maintained throughout
- Form inputs have associated labels and error states

---

## Images

**No hero images needed.** This is a functional dashboard application.

**Optional Small Illustrations:**
- Empty state: Simple illustration when no habits exist ("Start building your first habit!")
- Achievement badges: Small icon graphics for milestone celebrations (SVG from Heroicons, not custom)

---

## Page Structure

### Main Dashboard
1. **Top bar:** Date display, motivational message banner
2. **Habit grid:** 2-column layout (desktop), cards with completion checkboxes
3. **Quick stats:** Total active habits, overall completion rate (small summary card)
4. **Add button:** Floating action button (bottom-right, mobile) or sidebar (desktop)

### Individual Habit Detail (Optional View)
- Large habit name header
- Current streak prominently displayed
- Calendar view showing history
- Edit/delete actions
- Weekly/monthly statistics

---

**Visual Balance:** Clean whitespace, organized card layouts, data-forward design. The interface should feel productive, encouraging, and respectful of users' time. Focus on making daily habit logging effortless and progress immediately visible.