import { Target, CheckCircle2, Flame, TrendingUp } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { HabitWithStats } from "@shared/schema";

interface StatsSummaryProps {
  habits: HabitWithStats[];
}

export function StatsSummary({ habits }: StatsSummaryProps) {
  const activeHabits = habits.filter((h) => !h.isArchived);
  const completedToday = activeHabits.filter((h) => h.completedToday).length;
  const totalActive = activeHabits.length;
  const maxStreak = Math.max(...activeHabits.map((h) => h.currentStreak), 0);
  const avgCompletion = totalActive > 0
    ? Math.round(
        activeHabits.reduce((sum, h) => sum + (h.weeklyCompletions / 7) * 100, 0) / totalActive
      )
    : 0;

  const stats = [
    {
      label: "Active Habits",
      value: totalActive,
      icon: Target,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
    },
    {
      label: "Completed Today",
      value: `${completedToday}/${totalActive}`,
      icon: CheckCircle2,
      color: "text-green-500",
      bgColor: "bg-green-500/10",
    },
    {
      label: "Best Streak",
      value: `${maxStreak} days`,
      icon: Flame,
      color: "text-orange-500",
      bgColor: "bg-orange-500/10",
    },
    {
      label: "Weekly Avg",
      value: `${avgCompletion}%`,
      icon: TrendingUp,
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {stats.map((stat) => (
        <Card
          key={stat.label}
          className="p-4"
          data-testid={`card-stat-${stat.label.toLowerCase().replace(/\s/g, "-")}`}
        >
          <div className="flex items-center gap-3">
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md ${stat.bgColor}`}>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </div>
            <div className="min-w-0">
              <p className="text-2xl font-bold truncate" data-testid={`text-stat-value-${stat.label.toLowerCase().replace(/\s/g, "-")}`}>
                {stat.value}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {stat.label}
              </p>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
