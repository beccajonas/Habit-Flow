import type { Habit, InsertHabit, Completion, InsertCompletion, HabitWithStats } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Habits
  getHabits(): Promise<Habit[]>;
  getHabit(id: string): Promise<Habit | undefined>;
  createHabit(habit: InsertHabit): Promise<Habit>;
  updateHabit(id: string, updates: Partial<InsertHabit & { isArchived: boolean }>): Promise<Habit | undefined>;
  deleteHabit(id: string): Promise<boolean>;

  // Completions
  getCompletions(): Promise<Completion[]>;
  getCompletionsByHabit(habitId: string): Promise<Completion[]>;
  createCompletion(completion: InsertCompletion): Promise<Completion>;
  deleteCompletionByHabitAndDate(habitId: string, date: string): Promise<boolean>;
  deleteCompletionsByHabit(habitId: string): Promise<void>;

  // Computed
  getHabitsWithStats(): Promise<HabitWithStats[]>;
}

export class MemStorage implements IStorage {
  private habits: Map<string, Habit>;
  private completions: Map<string, Completion>;

  constructor() {
    this.habits = new Map();
    this.completions = new Map();
  }

  async getHabits(): Promise<Habit[]> {
    return Array.from(this.habits.values());
  }

  async getHabit(id: string): Promise<Habit | undefined> {
    return this.habits.get(id);
  }

  async createHabit(insertHabit: InsertHabit): Promise<Habit> {
    const id = randomUUID();
    const habit: Habit = {
      id,
      name: insertHabit.name,
      frequency: insertHabit.frequency,
      targetDaysPerWeek: insertHabit.targetDaysPerWeek ?? 7,
      isArchived: false,
    };
    this.habits.set(id, habit);
    return habit;
  }

  async updateHabit(id: string, updates: Partial<InsertHabit & { isArchived: boolean }>): Promise<Habit | undefined> {
    const habit = this.habits.get(id);
    if (!habit) return undefined;

    const updated: Habit = {
      ...habit,
      ...updates,
    };
    this.habits.set(id, updated);
    return updated;
  }

  async deleteHabit(id: string): Promise<boolean> {
    return this.habits.delete(id);
  }

  async getCompletions(): Promise<Completion[]> {
    return Array.from(this.completions.values());
  }

  async getCompletionsByHabit(habitId: string): Promise<Completion[]> {
    return Array.from(this.completions.values()).filter(c => c.habitId === habitId);
  }

  async createCompletion(insertCompletion: InsertCompletion): Promise<Completion> {
    const id = randomUUID();
    const today = new Date().toISOString().split("T")[0];
    const completion: Completion = {
      id,
      habitId: insertCompletion.habitId,
      completedDate: insertCompletion.completedDate || today,
    };
    this.completions.set(id, completion);
    return completion;
  }

  async deleteCompletionByHabitAndDate(habitId: string, date: string): Promise<boolean> {
    const entries = Array.from(this.completions.entries());
    for (const [id, completion] of entries) {
      if (completion.habitId === habitId && completion.completedDate === date) {
        return this.completions.delete(id);
      }
    }
    return false;
  }

  async deleteCompletionsByHabit(habitId: string): Promise<void> {
    const entries = Array.from(this.completions.entries());
    for (const [id, completion] of entries) {
      if (completion.habitId === habitId) {
        this.completions.delete(id);
      }
    }
  }

  async getHabitsWithStats(): Promise<HabitWithStats[]> {
    const habits = await this.getHabits();
    const completions = await this.getCompletions();
    const today = new Date().toISOString().split("T")[0];

    // Get start of current week (Sunday)
    const now = new Date();
    const dayOfWeek = now.getDay();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - dayOfWeek);
    startOfWeek.setHours(0, 0, 0, 0);
    const startOfWeekStr = startOfWeek.toISOString().split("T")[0];

    return habits.map(habit => {
      const habitCompletions = completions
        .filter(c => c.habitId === habit.id)
        .map(c => c.completedDate)
        .sort();

      const completedToday = habitCompletions.includes(today);
      const totalCompletions = habitCompletions.length;

      // Weekly completions (current week)
      const weeklyCompletions = habitCompletions.filter(date => date >= startOfWeekStr).length;

      // Calculate current streak
      let currentStreak = 0;
      const sortedDates = [...habitCompletions].sort().reverse();
      
      if (sortedDates.length > 0) {
        // Check if completed today or yesterday to continue streak
        const checkDate = new Date();
        if (!completedToday) {
          checkDate.setDate(checkDate.getDate() - 1);
        }
        
        for (let i = 0; i < 365; i++) {
          const dateStr = checkDate.toISOString().split("T")[0];
          if (sortedDates.includes(dateStr)) {
            currentStreak++;
            checkDate.setDate(checkDate.getDate() - 1);
          } else {
            break;
          }
        }
      }

      // Calculate longest streak
      let longestStreak = 0;
      let tempStreak = 0;
      const sortedAsc = [...habitCompletions].sort();
      
      for (let i = 0; i < sortedAsc.length; i++) {
        if (i === 0) {
          tempStreak = 1;
        } else {
          const prevDate = new Date(sortedAsc[i - 1]);
          const currDate = new Date(sortedAsc[i]);
          const diffDays = Math.round((currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));
          
          if (diffDays === 1) {
            tempStreak++;
          } else {
            tempStreak = 1;
          }
        }
        longestStreak = Math.max(longestStreak, tempStreak);
      }

      // Calculate completion rate (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const thirtyDaysAgoStr = thirtyDaysAgo.toISOString().split("T")[0];
      const recentCompletions = habitCompletions.filter(date => date >= thirtyDaysAgoStr).length;
      const completionRate = Math.round((recentCompletions / 30) * 100);

      return {
        ...habit,
        currentStreak,
        longestStreak,
        completedToday,
        weeklyCompletions,
        totalCompletions,
        completionRate,
      };
    });
  }
}

export const storage = new MemStorage();
