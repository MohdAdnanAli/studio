"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { RoadmapItemType, RoadmapItemPriority } from "@/types/roadmap";

const formSchema = z.object({
  time: z.string().min(1, "Time is required").regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]\s*-\s*([0-1]?[0-9]|2[0-3]):[0-5][0-9]\s*(AM|PM)?$/i, "Invalid time format (e.g., 7:30 AM - 8:00 AM)"),
  activity: z.string().min(1, "Activity is required"),
  priority: z.enum(["High", "Medium", "Low"]),
  notify: z.boolean().default(false),
  notifyLeadTime: z.coerce.number().min(0).default(15),
});

type RoadmapFormValues = z.infer<typeof formSchema>;

interface RoadmapItemFormProps {
  onSubmit: (data: RoadmapItemType) => void;
  onCancel: () => void;
  initialData?: RoadmapItemType | null;
}

export function RoadmapItemForm({ onSubmit, onCancel, initialData }: RoadmapItemFormProps) {
  const form = useForm<RoadmapFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData
      ? {
          time: initialData.time,
          activity: initialData.activity,
          priority: initialData.priority,
          notify: initialData.notify,
          notifyLeadTime: initialData.notifyLeadTime,
        }
      : {
          time: "",
          activity: "",
          priority: "Medium",
          notify: false,
          notifyLeadTime: 15,
        },
  });

  const handleSubmit = (values: RoadmapFormValues) => {
    onSubmit({
      id: initialData?.id || Date.now().toString(), // Use existing ID or generate new
      ...values,
      priority: values.priority as RoadmapItemPriority, // Cast priority
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="time"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Time Slot (e.g., 7:30 AM - 8:00 AM)</FormLabel>
              <FormControl>
                <Input placeholder="7:30 AM - 8:00 AM" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="activity"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Activity</FormLabel>
              <FormControl>
                <Input placeholder="Morning Routine + Walk" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="priority"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Priority</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="High">High</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="Low">Low</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
         <FormField
          control={form.control}
          name="notifyLeadTime"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notify Lead Time (minutes)</FormLabel>
              <FormControl>
                <Input type="number" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end space-x-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit">{initialData ? "Save Changes" : "Add Item"}</Button>
        </div>
      </form>
    </Form>
  );
}
