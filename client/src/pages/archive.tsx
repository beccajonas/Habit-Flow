import { useQuery, useMutation } from "@tanstack/react-query";
import { HabitCard } from "@/components/habit-card";
import { EmptyState } from "@/components/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { HabitWithStats } from "@shared/schema";

export default function Archive() {
  const { toast } = useToast();

  const { data: habits = [], isLoading } = useQuery<HabitWithStats[]>({
    queryKey: ["/api/habits"],
  });

  const archivedHabits = habits.filter((h) => h.isArchived);

  const restoreHabitMutation = useMutation({
    mutationFn: async (habitId: string) => {
      return apiRequest("PATCH", `/api/habits/${habitId}`, { isArchived: false });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/habits"] });
      toast({ title: "Habit restored" });
    },
    onError: () => {
      toast({ title: "Failed to restore habit", variant: "destructive" });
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

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto p-6 space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-6 w-64" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-32 w-full" />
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
          Archive
        </h1>
        <p className="text-muted-foreground">
          Archived habits are stored here. You can restore or permanently delete them.
        </p>
      </div>

      {/* Archived habits */}
      {archivedHabits.length === 0 ? (
        <EmptyState
          title="No archived habits"
          description="When you archive a habit, it will appear here. Archived habits can be restored or permanently deleted."
          icon="archive"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {archivedHabits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              onToggleComplete={() => {}}
              onEdit={() => {}}
              onDelete={(habitId) => deleteHabitMutation.mutate(habitId)}
              onRestore={(habitId) => restoreHabitMutation.mutate(habitId)}
              isArchived
            />
          ))}
        </div>
      )}
    </div>
  );
}
