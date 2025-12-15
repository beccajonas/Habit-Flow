import { useMemo } from "react";
import { ChevronLeft, ChevronRight, Check } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { HabitWithStats, Completion } from "@shared/schema";
import { cn } from "@/lib/utils";

interface CalendarViewProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  habit: HabitWithStats | null;
  completions: Completion[];
  currentMonth: Date;
  onMonthChange: (date: Date) => void;
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

export function CalendarView({
  open,
  onOpenChange,
  habit,
  completions,
  currentMonth,
  onMonthChange,
}: CalendarViewProps) {
  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startPadding = firstDay.getDay();
    const daysInMonth = lastDay.getDate();

    const days: { date: Date; isCurrentMonth: boolean; isCompleted: boolean; isToday: boolean }[] = [];

    // Previous month padding
    for (let i = startPadding - 1; i >= 0; i--) {
      const date = new Date(year, month, -i);
      days.push({
        date,
        isCurrentMonth: false,
        isCompleted: false,
        isToday: false,
      });
    }

    // Current month days
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const completionDates = new Set(
      completions
        .filter((c) => c.habitId === habit?.id)
        .map((c) => c.completedDate)
    );

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const dateStr = date.toISOString().split("T")[0];
      const dateOnly = new Date(date);
      dateOnly.setHours(0, 0, 0, 0);

      days.push({
        date,
        isCurrentMonth: true,
        isCompleted: completionDates.has(dateStr),
        isToday: dateOnly.getTime() === today.getTime(),
      });
    }

    // Next month padding to fill the grid
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      const date = new Date(year, month + 1, i);
      days.push({
        date,
        isCurrentMonth: false,
        isCompleted: false,
        isToday: false,
      });
    }

    return days;
  }, [currentMonth, completions, habit]);

  const navigateMonth = (direction: number) => {
    const newDate = new Date(currentMonth);
    newDate.setMonth(newDate.getMonth() + direction);
    onMonthChange(newDate);
  };

  if (!habit) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle data-testid="text-calendar-title">
            {habit.name} - History
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Month navigation */}
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigateMonth(-1)}
              data-testid="button-prev-month"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <h3 className="text-lg font-semibold" data-testid="text-current-month">
              {MONTHS[currentMonth.getMonth()]} {currentMonth.getFullYear()}
            </h3>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigateMonth(1)}
              data-testid="button-next-month"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          {/* Day headers */}
          <div className="grid grid-cols-7 gap-1">
            {DAYS.map((day) => (
              <div
                key={day}
                className="text-center text-xs font-medium text-muted-foreground py-2"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar grid */}
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day, index) => (
              <div
                key={index}
                className={cn(
                  "relative flex h-10 w-full items-center justify-center rounded-md text-sm",
                  !day.isCurrentMonth && "text-muted-foreground/40",
                  day.isToday && "ring-2 ring-primary ring-offset-2 ring-offset-background",
                  day.isCompleted && day.isCurrentMonth && "bg-primary text-primary-foreground"
                )}
                data-testid={`calendar-day-${day.date.toISOString().split("T")[0]}`}
              >
                {day.isCompleted && day.isCurrentMonth ? (
                  <Check className="h-4 w-4" />
                ) : (
                  day.date.getDate()
                )}
              </div>
            ))}
          </div>

          {/* Stats summary */}
          <div className="flex items-center justify-between pt-4 border-t">
            <div className="text-center">
              <p className="text-2xl font-bold text-primary" data-testid="text-current-streak">
                {habit.currentStreak}
              </p>
              <p className="text-xs text-muted-foreground">Current Streak</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold" data-testid="text-longest-streak">
                {habit.longestStreak}
              </p>
              <p className="text-xs text-muted-foreground">Longest Streak</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold" data-testid="text-total-completions">
                {habit.totalCompletions}
              </p>
              <p className="text-xs text-muted-foreground">Total Days</p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
