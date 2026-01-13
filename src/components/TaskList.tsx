import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2, Clock, Tag } from "lucide-react";
import { cn } from "@/lib/utils";

interface Task {
  id: string;
  title: string;
  description: string | null;
  start_time: string;
  end_time: string;
  category: string | null;
  created_at: string;
}

interface TaskListProps {
  tasks: Task[];
  onDelete: (id: string) => void;
  isLoading?: boolean;
}

const categoryColors: Record<string, string> = {
  meeting: "bg-chart-1/20 text-chart-1 border-chart-1/30",
  development: "bg-chart-2/20 text-chart-2 border-chart-2/30",
  review: "bg-chart-3/20 text-chart-3 border-chart-3/30",
  documentation: "bg-chart-4/20 text-chart-4 border-chart-4/30",
  communication: "bg-chart-5/20 text-chart-5 border-chart-5/30",
  planning: "bg-primary/20 text-primary border-primary/30",
  other: "bg-muted text-muted-foreground border-muted",
};

const formatTime = (time: string) => {
  const [hours, minutes] = time.split(':').map(Number);
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${String(minutes).padStart(2, '0')} ${ampm}`;
};

const calculateDuration = (start: string, end: string) => {
  const [startH, startM] = start.split(':').map(Number);
  const [endH, endM] = end.split(':').map(Number);
  const startMinutes = startH * 60 + startM;
  const endMinutes = endH * 60 + endM;
  const diff = endMinutes - startMinutes;
  const hours = Math.floor(diff / 60);
  const mins = diff % 60;
  if (hours > 0 && mins > 0) return `${hours}h ${mins}m`;
  if (hours > 0) return `${hours}h`;
  return `${mins}m`;
};

export const TaskList = ({ tasks, onDelete, isLoading }: TaskListProps) => {
  if (tasks.length === 0) {
    return (
      <Card className="border-2 border-dashed border-border">
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <Clock className="w-12 h-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium text-foreground mb-1">No tasks yet</h3>
          <p className="text-sm text-muted-foreground">
            Start adding tasks to track your productivity
          </p>
        </CardContent>
      </Card>
    );
  }

  // Sort tasks by start time
  const sortedTasks = [...tasks].sort((a, b) => {
    return a.start_time.localeCompare(b.start_time);
  });

  return (
    <div className="space-y-3">
      {sortedTasks.map((task) => (
        <Card 
          key={task.id} 
          className="group hover:shadow-md transition-shadow border border-border"
        >
          <CardContent className="p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <h3 className="font-semibold text-foreground truncate">
                    {task.title}
                  </h3>
                  {task.category && (
                    <span className={cn(
                      "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border",
                      categoryColors[task.category] || categoryColors.other
                    )}>
                      <Tag className="w-3 h-3" />
                      {task.category}
                    </span>
                  )}
                </div>
                
                {task.description && (
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                    {task.description}
                  </p>
                )}

                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-1.5 text-foreground">
                    <Clock className="w-4 h-4 text-primary" />
                    <span className="font-medium">
                      {formatTime(task.start_time)} - {formatTime(task.end_time)}
                    </span>
                  </div>
                  <span className="px-2 py-0.5 bg-accent text-accent-foreground rounded-md text-xs font-medium">
                    {calculateDuration(task.start_time, task.end_time)}
                  </span>
                </div>
              </div>

              <Button
                variant="ghost"
                size="icon"
                onClick={() => onDelete(task.id)}
                disabled={isLoading}
                className="opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive hover:bg-destructive/10"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
