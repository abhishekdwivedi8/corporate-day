import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface NewTask {
  title: string;
  description: string;
  start_time: string;
  end_time: string;
  category: string;
}

export const useTasks = (userId: string | undefined, date: string) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ['tasks', userId, date],
    queryFn: async () => {
      if (!userId) return [];
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('user_id', userId)
        .eq('task_date', date)
        .order('start_time', { ascending: true });
      
      if (error) throw error;
      return data;
    },
    enabled: !!userId,
  });

  const addTask = useMutation({
    mutationFn: async (task: NewTask) => {
      if (!userId) throw new Error('Not authenticated');
      
      const { data, error } = await supabase
        .from('tasks')
        .insert({
          ...task,
          user_id: userId,
          task_date: date,
        })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', userId, date] });
      toast({
        title: "Task added!",
        description: "Your task has been recorded.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteTask = useMutation({
    mutationFn: async (taskId: string) => {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', taskId);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', userId, date] });
      toast({
        title: "Task deleted",
        description: "The task has been removed.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return {
    tasks,
    isLoading,
    addTask: addTask.mutate,
    deleteTask: deleteTask.mutate,
    isAdding: addTask.isPending,
    isDeleting: deleteTask.isPending,
  };
};
