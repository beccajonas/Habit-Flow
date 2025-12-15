import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Habit } from "@shared/schema";
import { useEffect } from "react";

const habitFormSchema = z.object({
  name: z.string().min(1, "Habit name is required").max(100, "Name too long"),
  frequency: z.enum(["daily", "weekly"]),
  targetDaysPerWeek: z.number().min(1).max(7),
});

type HabitFormData = z.infer<typeof habitFormSchema>;

interface HabitDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: HabitFormData) => void;
  habit?: Habit | null;
  isLoading?: boolean;
}

export function HabitDialog({
  open,
  onOpenChange,
  onSubmit,
  habit,
  isLoading = false,
}: HabitDialogProps) {
  const isEditing = !!habit;

  const form = useForm<HabitFormData>({
    resolver: zodResolver(habitFormSchema),
    defaultValues: {
      name: "",
      frequency: "daily",
      targetDaysPerWeek: 7,
    },
  });

  useEffect(() => {
    if (habit) {
      form.reset({
        name: habit.name,
        frequency: habit.frequency as "daily" | "weekly",
        targetDaysPerWeek: habit.targetDaysPerWeek || 7,
      });
    } else {
      form.reset({
        name: "",
        frequency: "daily",
        targetDaysPerWeek: 7,
      });
    }
  }, [habit, form, open]);

  const handleSubmit = (data: HabitFormData) => {
    onSubmit(data);
  };

  const frequency = form.watch("frequency");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle data-testid="text-dialog-title">
            {isEditing ? "Edit Habit" : "Create New Habit"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update your habit details below."
              : "Add a new habit to track. Start small and build consistency."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Habit Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., Morning meditation, Read 20 pages..."
                      {...field}
                      data-testid="input-habit-name"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="frequency"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Frequency</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      value={field.value}
                      className="flex gap-4"
                    >
                      <div className="flex items-center gap-2">
                        <RadioGroupItem
                          value="daily"
                          id="daily"
                          data-testid="radio-daily"
                        />
                        <Label htmlFor="daily" className="cursor-pointer">
                          Daily
                        </Label>
                      </div>
                      <div className="flex items-center gap-2">
                        <RadioGroupItem
                          value="weekly"
                          id="weekly"
                          data-testid="radio-weekly"
                        />
                        <Label htmlFor="weekly" className="cursor-pointer">
                          Weekly
                        </Label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {frequency === "weekly" && (
              <FormField
                control={form.control}
                name="targetDaysPerWeek"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Target days per week</FormLabel>
                    <Select
                      onValueChange={(value) => field.onChange(parseInt(value))}
                      value={field.value.toString()}
                    >
                      <FormControl>
                        <SelectTrigger data-testid="select-target-days">
                          <SelectValue placeholder="Select target days" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {[1, 2, 3, 4, 5, 6, 7].map((num) => (
                          <SelectItem key={num} value={num.toString()}>
                            {num} {num === 1 ? "day" : "days"} per week
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                data-testid="button-cancel"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isLoading}
                data-testid="button-save-habit"
              >
                {isLoading ? "Saving..." : isEditing ? "Save Changes" : "Create Habit"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
