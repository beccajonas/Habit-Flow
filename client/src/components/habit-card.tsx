import { Check, Flame, MoreHorizontal, Pencil, Trash2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { HabitWithStats } from "@shared/schema";
import { cn } from "@/lib/utils";

interface HabitCardProps {
  habit: HabitWithStats;
  onToggleComplete: (habitId: string, completed: boolean) => void;
  onEdit: (habit: HabitWithStats) => void;
  onDelete: (habitId: string) => void;
  onArchive?: (habitId: string) => void;
  onRestore?: (habitId: string) => void;
  isArchived?: boolean;
}

export function HabitCard({
  habit,
  onToggleComplete,
  onEdit,
  onDelete,
  onArchive,
  onRestore,
  isArchived = false,
}: HabitCardProps) {
  const progressPercent = habit.frequency === "daily"
    ? (habit.weeklyCompletions / 7) * 100
    : (habit.weeklyCompletions / (habit.targetDaysPerWeek || 7)) * 100;

  const progressLabel = habit.frequency === "daily"
    ? `${habit.weeklyCompletions}/7 days`
    : `${habit.weeklyCompletions}/${habit.targetDaysPerWeek || 7} days`;

  return (
    <Card
      className={cn(
        "group relative p-4 transition-all duration-300",
        habit.completedToday && !isArchived && "ring-2 ring-primary/20"
      )}
      data-testid={`card-habit-${habit.id}`}
    >
      <div className="flex items-start gap-4">
        {!isArchived && (
          <button
            onClick={() => onToggleComplete(habit.id, !habit.completedToday)}
            className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-300",
              habit.completedToday
                ? "border-primary bg-primary text-primary-foreground scale-105"
                : "border-muted-foreground/30 hover:border-primary/50"
            )}
            data-testid={`button-toggle-${habit.id}`}
            aria-label={habit.completedToday ? "Mark as incomplete" : "Mark as complete"}
          >
            {habit.completedToday && <Check className="h-4 w-4" />}
          </button>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3
                className={cn(
                  "text-lg font-medium truncate",
                  habit.completedToday && !isArchived && "text-muted-foreground"
                )}
                data-testid={`text-habit-name-${habit.id}`}
              >
                {habit.name}
              </h3>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <Badge variant="secondary" className="text-xs">
                  {habit.frequency === "daily" ? "Daily" : "Weekly"}
                </Badge>
                {habit.currentStreak > 0 && !isArchived && (
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Flame className="h-3.5 w-3.5 text-orange-500" />
                    <span data-testid={`text-streak-${habit.id}`}>
                      {habit.currentStreak} day streak
                    </span>
                  </div>
                )}
              </div>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                  data-testid={`button-menu-${habit.id}`}
                >
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {!isArchived && (
                  <DropdownMenuItem
                    onClick={() => onEdit(habit)}
                    data-testid={`button-edit-${habit.id}`}
                  >
                    <Pencil className="h-4 w-4 mr-2" />
                    Edit
                  </DropdownMenuItem>
                )}
                {isArchived && onRestore ? (
                  <DropdownMenuItem
                    onClick={() => onRestore(habit.id)}
                    data-testid={`button-restore-${habit.id}`}
                  >
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Restore
                  </DropdownMenuItem>
                ) : onArchive ? (
                  <DropdownMenuItem
                    onClick={() => onArchive(habit.id)}
                    data-testid={`button-archive-${habit.id}`}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Archive
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuItem
                  onClick={() => onDelete(habit.id)}
                  className="text-destructive focus:text-destructive"
                  data-testid={`button-delete-${habit.id}`}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete permanently
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {!isArchived && (
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">This week</span>
                <span className="font-medium" data-testid={`text-progress-${habit.id}`}>
                  {progressLabel}
                </span>
              </div>
              <Progress
                value={Math.min(progressPercent, 100)}
                className="h-2"
                aria-label={`${Math.round(progressPercent)}% complete this week`}
              />
            </div>
          )}

          {habit.currentStreak >= 7 && !isArchived && (
            <div className="mt-3 flex items-center gap-2 text-sm text-primary">
              <Flame className="h-4 w-4" />
              <span className="font-medium">
                {habit.currentStreak >= 100
                  ? "Legendary streak! 100+ days!"
                  : habit.currentStreak >= 30
                    ? "Amazing! 30+ day streak!"
                    : "Great job! 7+ day streak!"}
              </span>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
