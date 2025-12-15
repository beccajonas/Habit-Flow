# HabitFlow - Personal Habit Tracker

## Overview

HabitFlow is a personal habit tracking application designed for daily use. Users can create habits, mark them complete, track streaks, and visualize their progress over time. The app follows a clean, productivity-focused design inspired by Linear and Notion, prioritizing clarity and instant feedback over visual flourish.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style)
- **Build Tool**: Vite with React plugin

The frontend uses a sidebar-based layout with two main pages:
- Dashboard: Shows active habits with completion tracking, stats summary, and motivational messages
- Archive: Displays archived habits that can be restored or permanently deleted

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Style**: RESTful JSON API
- **Development Server**: Vite middleware for HMR during development
- **Production**: Static file serving from built assets

API endpoints handle CRUD operations for habits and completions:
- `/api/habits` - Get, create, update, delete habits
- `/api/completions` - Track habit completions by date

### Data Storage
- **Schema Definition**: Drizzle ORM with PostgreSQL dialect
- **Current Implementation**: In-memory storage (MemStorage class)
- **Database Ready**: Schema defined for habits and completions tables, ready for PostgreSQL connection

The schema includes:
- `habits` table: id, name, frequency (daily/weekly), targetDaysPerWeek, isArchived
- `completions` table: id, habitId, completedDate

### Key Design Patterns
- **Separation of Concerns**: Client code in `client/`, server code in `server/`, shared types in `shared/`
- **Type Safety**: Zod schemas for validation, Drizzle-Zod integration for database types
- **Component Architecture**: Reusable UI components via shadcn/ui, custom components for habit-specific features
- **Path Aliases**: `@/` for client source, `@shared/` for shared code

## External Dependencies

### Frontend Libraries
- **UI Components**: Radix UI primitives (dialog, dropdown, progress, etc.)
- **Forms**: React Hook Form with Zod resolver
- **Date Handling**: date-fns
- **Icons**: Lucide React

### Backend Libraries
- **Database**: Drizzle ORM (PostgreSQL ready, requires DATABASE_URL environment variable)
- **Validation**: Zod with drizzle-zod integration
- **Session Storage**: connect-pg-simple (available for session management)

### Build & Development
- **Bundler**: Vite for frontend, esbuild for server production build
- **TypeScript**: Strict mode enabled with bundler module resolution
- **Replit Integration**: Runtime error overlay, cartographer, and dev banner plugins