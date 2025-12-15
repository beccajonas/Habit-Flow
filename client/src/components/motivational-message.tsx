import { useMemo } from "react";
import { Sparkles, Flame, Rocket, Heart, Star, Zap } from "lucide-react";
import type { HabitWithStats } from "@shared/schema";

interface MotivationalMessageProps {
  habits: HabitWithStats[];
}

const morningMessages = [
  { text: "Ready to build great habits today?", icon: Sparkles },
  { text: "A new day, a new opportunity to grow!", icon: Star },
  { text: "Small steps lead to big changes.", icon: Rocket },
];

const streakMessages = [
  { text: "You're on fire! Keep that streak going!", icon: Flame },
  { text: "Consistency is your superpower!", icon: Zap },
  { text: "Amazing dedication! You're unstoppable!", icon: Star },
];

const completionMessages = [
  { text: "Great progress today! Keep it up!", icon: Heart },
  { text: "Every check mark is a win!", icon: Star },
  { text: "You're crushing your goals!", icon: Rocket },
];

const encouragementMessages = [
  { text: "Every journey starts with a single step.", icon: Heart },
  { text: "Today is the perfect day to start.", icon: Sparkles },
  { text: "You've got this! One habit at a time.", icon: Star },
];

export function MotivationalMessage({ habits }: MotivationalMessageProps) {
  const message = useMemo(() => {
    const completedToday = habits.filter((h) => h.completedToday).length;
    const totalActive = habits.filter((h) => !h.isArchived).length;
    const maxStreak = Math.max(...habits.map((h) => h.currentStreak), 0);
    const hour = new Date().getHours();

    // Prioritize messages based on context
    if (maxStreak >= 7) {
      const msgs = streakMessages;
      return msgs[Math.floor(Math.random() * msgs.length)];
    }

    if (completedToday > 0 && completedToday >= totalActive * 0.5) {
      const msgs = completionMessages;
      return msgs[Math.floor(Math.random() * msgs.length)];
    }

    if (hour >= 5 && hour < 12) {
      const msgs = morningMessages;
      return msgs[Math.floor(Math.random() * msgs.length)];
    }

    const msgs = encouragementMessages;
    return msgs[Math.floor(Math.random() * msgs.length)];
  }, [habits]);

  const Icon = message.icon;

  return (
    <div
      className="flex items-center gap-3 rounded-lg bg-card border border-card-border p-4"
      role="status"
      data-testid="motivational-message"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-base font-medium" data-testid="text-motivational">
        {message.text}
      </p>
    </div>
  );
}
