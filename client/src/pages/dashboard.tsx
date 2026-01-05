import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { format } from "date-fns";
import { Calendar } from "lucide-react";
import { HabitCard } from "@/components/habit-card";
import { HabitDialog } from "@/components/habit-dialog";
import { CalendarView } from "@/components/calendar-view";
import { MotivationalMessage } from "@/components/motivational-message";
import { StatsSummary } from "@/components/stats-summary";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { HabitWithStats, Habit, Completion } from "@shared/schema";

interface DashboardProps {
  dialogOpen: boolean;
  onDialogOpenChange: (open: boolean) => void;
}

export default function Dashboard({ dialogOpen, onDialogOpenChange }: DashboardProps) {
  const { toast } = useToast();
  const [editingHabit, setEditingHabit] = useState<HabitWithStats | null>(null);
  const [calendarHabit, setCalendarHabit] = useState<HabitWithStats | null>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(new Date());

  const { data: habits = [], isLoading: habitsLoading } = useQuery<HabitWithStats[]>({
    queryKey: ["/api/habits"],
  });

  const { data: completions = [] } = useQuery<Completion[]>({
    queryKey: ["/api/completions"],
  });

  const activeHabits = habits.filter((h) => !h.isArchived);

  const createHabitMutation = useMutation({
    mutationFn: async (data: { name: string; frequency: string; targetDaysPerWeek: number }) => {
      return apiRequest("POST", "/api/habits", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/habits"] });
      onDialogOpenChange(false);
      toast({ title: "Habit created successfully!" });
    },
    onError: () => {
      toast({ title: "Failed to create habit", variant: "destructive" });
    },
  });

  const updateHabitMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: { name: string; frequency: string; targetDaysPerWeek: number } }) => {
      return apiRequest("PATCH", `/api/habits/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/habits"] });
      setEditingHabit(null);
      toast({ title: "Habit updated successfully!" });
    },
    onError: () => {
      toast({ title: "Failed to update habit", variant: "destructive" });
    },
  });

  const toggleCompletionMutation = useMutation({
    mutationFn: async ({ habitId, completed }: { habitId: string; completed: boolean }) => {
      if (completed) {
        return apiRequest("POST", "/api/completions", { habitId });
      } else {
        return apiRequest("DELETE", `/api/completions/${habitId}/today`);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/habits"] });
      queryClient.invalidateQueries({ queryKey: ["/api/completions"] });
    },
    onError: () => {
      toast({ title: "Failed to update completion", variant: "destructive" });
    },
  });

  const archiveHabitMutation = useMutation({
    mutationFn: async (habitId: string) => {
      return apiRequest("PATCH", `/api/habits/${habitId}`, { isArchived: true });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/habits"] });
      toast({ title: "Habit archived" });
    },
    onError: () => {
      toast({ title: "Failed to archive habit", variant: "destructive" });
    },
  });

  const deleteHabitMutation = useMutation({
    mutationFn: async (habitId: string) => {
      return apiRequest("DELETE", `/api/habits/${habitId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/habits"] });
      queryClient.invalidateQueries({ queryKey: ["/api/completions"] });
      toast({ title: "Habit deleted permanently" });
    },
    onError: () => {
      toast({ title: "Failed to delete habit", variant: "destructive" });
    },
  });

  const handleSubmit = (data: { name: string; frequency: string; targetDaysPerWeek: number }) => {
    if (editingHabit) {
      updateHabitMutation.mutate({ id: editingHabit.id, data });
    } else {
      createHabitMutation.mutate(data);
    }
  };

  const handleEdit = (habit: HabitWithStats) => {
    setEditingHabit(habit);
  };

  const handleViewCalendar = (habit: HabitWithStats) => {
    setCalendarHabit(habit);
    setCalendarMonth(new Date());
    setCalendarOpen(true);
  };

  const today = format(new Date(), "EEEE, MMMM d");

  if (habitsLoading) {
    return (
      <div className="max-w-5xl mx-auto p-6 space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-6 w-32" />
        </div>
        <Skeleton className="h-20 w-full" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-40 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold" data-testid="text-page-title">
          My Dashboard
        </h1>
        <p className="text-muted-foreground" data-testid="text-today-date">
          {today}
        </p>
      </div>

      {/* Motivational message */}
      <MotivationalMessage habits={activeHabits} />

      {/* Stats summary */}
      {activeHabits.length > 0 && <StatsSummary habits={activeHabits} />}

      {/* Habits grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium">Today's Habits</h2>
          {activeHabits.length > 0 && (
            <span className="text-sm text-muted-foreground">
              {activeHabits.filter((h) => h.completedToday).length} of {activeHabits.length} completed
            </span>
          )}
        </div>

        {activeHabits.length === 0 ? (
          <EmptyState
            title="No habits yet"
            description="Start building better habits today. Add your first habit to track your progress and build consistency."
            actionLabel="Add Your First Habit"
            onAction={() => onDialogOpenChange(true)}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeHabits.map((habit) => (
              <div key={habit.id} className="relative group">
                <HabitCard
                  habit={habit}
                  onToggleComplete={(habitId, completed) =>
                    toggleCompletionMutation.mutate({ habitId, completed })
                  }
                  onEdit={handleEdit}
                  onDelete={(habitId) => deleteHabitMutation.mutate(habitId)}
                  onArchive={(habitId) => archiveHabitMutation.mutate(habitId)}
                />
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => handleViewCalendar(habit)}
                  data-testid={`button-calendar-${habit.id}`}
                >
                  <Calendar className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create/Edit Habit Dialog */}
      <HabitDialog
        open={dialogOpen || !!editingHabit}
        onOpenChange={(open) => {
          if (!open) {
            setEditingHabit(null);
            onDialogOpenChange(false);
          }
        }}
        onSubmit={handleSubmit}
        habit={editingHabit}
        isLoading={createHabitMutation.isPending || updateHabitMutation.isPending}
      />

      {/* Calendar View */}
      <CalendarView
        open={calendarOpen}
        onOpenChange={setCalendarOpen}
        habit={calendarHabit}
        completions={completions}
        currentMonth={calendarMonth}
        onMonthChange={setCalendarMonth}
      />
    </div>
  );
}
