import { pgTable, text, varchar, boolean, integer, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const habits = pgTable("habits", {
  id: varchar("id").primaryKey(),
  name: text("name").notNull(),
  frequency: text("frequency").notNull(), // 'daily' | 'weekly'
  targetDaysPerWeek: integer("target_days_per_week").default(7),
  isArchived: boolean("is_archived").default(false),
});

export const completions = pgTable("completions", {
  id: varchar("id").primaryKey(),
  habitId: varchar("habit_id").notNull(),
  completedDate: text("completed_date").notNull(), // YYYY-MM-DD format
});

export const insertHabitSchema = createInsertSchema(habits).omit({
  id: true,
  isArchived: true,
});

export const insertCompletionSchema = createInsertSchema(completions).omit({
  id: true,
  completedDate: true,
}).extend({
  completedDate: z.string().optional(),
});

export type InsertHabit = z.infer<typeof insertHabitSchema>;
export type Habit = typeof habits.$inferSelect;
export type InsertCompletion = z.infer<typeof insertCompletionSchema>;
export type Completion = typeof completions.$inferSelect;

// Frontend types for computed data
export interface HabitWithStats extends Habit {
  currentStreak: number;
  longestStreak: number;
  completedToday: boolean;
  weeklyCompletions: number;
  totalCompletions: number;
  completionRate: number;
}
