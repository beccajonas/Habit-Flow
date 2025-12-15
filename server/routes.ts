import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertHabitSchema, insertCompletionSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Get all habits with stats
  app.get("/api/habits", async (req, res) => {
    try {
      const habits = await storage.getHabitsWithStats();
      res.json(habits);
    } catch (error) {
      console.error("Error fetching habits:", error);
      res.status(500).json({ error: "Failed to fetch habits" });
    }
  });

  // Create a new habit
  app.post("/api/habits", async (req, res) => {
    try {
      const validatedData = insertHabitSchema.parse(req.body);
      const habit = await storage.createHabit(validatedData);
      res.status(201).json(habit);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid habit data", details: error.errors });
      } else {
        console.error("Error creating habit:", error);
        res.status(500).json({ error: "Failed to create habit" });
      }
    }
  });

  // Update a habit
  app.patch("/api/habits/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updateSchema = insertHabitSchema.partial().extend({
        isArchived: z.boolean().optional(),
      });
      const validatedData = updateSchema.parse(req.body);
      const habit = await storage.updateHabit(id, validatedData);
      
      if (!habit) {
        return res.status(404).json({ error: "Habit not found" });
      }
      
      res.json(habit);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid habit data", details: error.errors });
      } else {
        console.error("Error updating habit:", error);
        res.status(500).json({ error: "Failed to update habit" });
      }
    }
  });

  // Delete a habit
  app.delete("/api/habits/:id", async (req, res) => {
    try {
      const { id } = req.params;
      // Also delete all completions for this habit
      await storage.deleteCompletionsByHabit(id);
      const deleted = await storage.deleteHabit(id);
      
      if (!deleted) {
        return res.status(404).json({ error: "Habit not found" });
      }
      
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting habit:", error);
      res.status(500).json({ error: "Failed to delete habit" });
    }
  });

  // Get all completions
  app.get("/api/completions", async (req, res) => {
    try {
      const completions = await storage.getCompletions();
      res.json(completions);
    } catch (error) {
      console.error("Error fetching completions:", error);
      res.status(500).json({ error: "Failed to fetch completions" });
    }
  });

  // Create a completion (mark habit as done for today)
  app.post("/api/completions", async (req, res) => {
    try {
      const { habitId } = req.body;
      
      if (!habitId) {
        return res.status(400).json({ error: "habitId is required" });
      }

      const habit = await storage.getHabit(habitId);
      if (!habit) {
        return res.status(404).json({ error: "Habit not found" });
      }

      const today = new Date().toISOString().split("T")[0];
      
      // Check if already completed today
      const existingCompletions = await storage.getCompletionsByHabit(habitId);
      const alreadyCompleted = existingCompletions.some(c => c.completedDate === today);
      
      if (alreadyCompleted) {
        return res.status(409).json({ error: "Already completed today" });
      }

      const completion = await storage.createCompletion({
        habitId,
        completedDate: today,
      });
      
      res.status(201).json(completion);
    } catch (error) {
      console.error("Error creating completion:", error);
      res.status(500).json({ error: "Failed to create completion" });
    }
  });

  // Delete today's completion for a habit
  app.delete("/api/completions/:habitId/today", async (req, res) => {
    try {
      const { habitId } = req.params;
      const today = new Date().toISOString().split("T")[0];
      
      const deleted = await storage.deleteCompletionByHabitAndDate(habitId, today);
      
      if (!deleted) {
        return res.status(404).json({ error: "Completion not found" });
      }
      
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting completion:", error);
      res.status(500).json({ error: "Failed to delete completion" });
    }
  });

  return httpServer;
}
