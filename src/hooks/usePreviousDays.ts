import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEffect } from "react";

interface DaySummary {
  date: string;
  taskCount: number;
  totalMinutes: number;
  categories: Record<string, number>;
}

const calculateDurationMinutes = (start: string, end: string) => {
  const [startH, startM] = start.split(':').map(Number);
  const [endH, endM] = end.split(':').map(Number);
  const startMinutes = startH * 60 + startM;
  const endMinutes = endH * 60 + endM;
  return Math.max(0, endMinutes - startMinutes);
};

export const usePreviousDays = (userId: string | undefined, currentDate: string) => {
  const queryClient = useQueryClient();

  // Cleanup old data (older than 7 days)
  const cleanupOldData = useMutation({
    mutationFn: async () => {
      if (!userId) return;
      
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      const cutoffDate = sevenDaysAgo.toISOString().split('T')[0];

      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('user_id', userId)
        .lt('task_date', cutoffDate);
      
      if (error) throw error;
    },
  });

  // Run cleanup on mount
  useEffect(() => {
    if (userId) {
      cleanupOldData.mutate();
    }
  }, [userId]);

  // Fetch previous days summaries (last 7 days, excluding current date)
  const { data: previousDays = [], isLoading } = useQuery({
    queryKey: ['previous-days', userId, currentDate],
    queryFn: async () => {
      if (!userId) return [];

      // Get dates for last 7 days excluding today
      const dates: string[] = [];
      for (let i = 1; i <= 7; i++) {
        const d = new Date(currentDate);
        d.setDate(d.getDate() - i);
        dates.push(d.toISOString().split('T')[0]);
      }

      // Fetch tasks for these dates
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('user_id', userId)
        .in('task_date', dates)
        .order('task_date', { ascending: false });

      if (error) throw error;

      // Group by date and create summaries
      const summaryMap = new Map<string, DaySummary>();

      data?.forEach(task => {
        const date = task.task_date;
        if (!summaryMap.has(date)) {
          summaryMap.set(date, {
            date,
            taskCount: 0,
            totalMinutes: 0,
            categories: {},
          });
        }

        const summary = summaryMap.get(date)!;
        summary.taskCount++;
        summary.totalMinutes += calculateDurationMinutes(task.start_time, task.end_time);
        
        const cat = task.category || 'other';
        summary.categories[cat] = (summary.categories[cat] || 0) + 1;
      });

      return Array.from(summaryMap.values()).sort((a, b) => 
        b.date.localeCompare(a.date)
      );
    },
    enabled: !!userId,
  });

  return {
    previousDays,
    isLoading,
  };
};
