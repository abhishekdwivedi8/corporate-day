import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { History, Clock, CheckCircle2, Tag } from "lucide-react";
import { cn } from "@/lib/utils";

interface DaySummary {
  date: string;
  taskCount: number;
  totalMinutes: number;
  categories: Record<string, number>;
}

interface PreviousDaysSummaryProps {
  previousDays: DaySummary[];
  isLoading?: boolean;
}

const categoryLabels: Record<string, string> = {
  meeting: "Meeting",
  development: "Development",
  review: "Code Review",
  documentation: "Documentation",
  communication: "Communication",
  planning: "Planning",
  other: "Other",
};

const categoryColors: Record<string, string> = {
  meeting: "bg-chart-1/20 text-chart-1",
  development: "bg-chart-2/20 text-chart-2",
  review: "bg-chart-3/20 text-chart-3",
  documentation: "bg-chart-4/20 text-chart-4",
  communication: "bg-chart-5/20 text-chart-5",
  planning: "bg-primary/20 text-primary",
  other: "bg-muted text-muted-foreground",
};

const formatDuration = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours > 0 && mins > 0) return `${hours}h ${mins}m`;
  if (hours > 0) return `${hours}h`;
  return `${mins}m`;
};

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (dateStr === yesterday.toISOString().split('T')[0]) {
    return 'Yesterday';
  }

  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
};

export const PreviousDaysSummary = ({ previousDays, isLoading }: PreviousDaysSummaryProps) => {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <History className="w-5 h-5 text-primary" />
            Previous Days
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-20 bg-muted rounded-lg" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (previousDays.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <History className="w-5 h-5 text-primary" />
            Previous Days
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <History className="w-10 h-10 text-muted-foreground mb-3" />
            <p className="text-sm text-muted-foreground">
              No previous activity yet
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Your daily summaries will appear here (last 7 days)
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <History className="w-5 h-5 text-primary" />
          Previous Days
          <span className="text-xs font-normal text-muted-foreground ml-auto">
            Last 7 days
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {previousDays.map((day) => (
          <div
            key={day.date}
            className="p-4 rounded-lg bg-muted/30 border border-border hover:bg-muted/50 transition-colors"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="font-semibold text-foreground">
                {formatDate(day.date)}
              </span>
              <span className="text-xs text-muted-foreground">
                {new Date(day.date).toLocaleDateString('en-US', {
                  month: 'numeric',
                  day: 'numeric',
                  year: '2-digit',
                })}
              </span>
            </div>

            <div className="flex items-center gap-4 mb-3">
              <div className="flex items-center gap-1.5 text-sm">
                <CheckCircle2 className="w-4 h-4 text-primary" />
                <span className="font-medium text-foreground">{day.taskCount}</span>
                <span className="text-muted-foreground">tasks</span>
              </div>
              <div className="flex items-center gap-1.5 text-sm">
                <Clock className="w-4 h-4 text-chart-2" />
                <span className="font-medium text-foreground">{formatDuration(day.totalMinutes)}</span>
              </div>
            </div>

            {Object.keys(day.categories).length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {Object.entries(day.categories).map(([cat, count]) => (
                  <span
                    key={cat}
                    className={cn(
                      "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium",
                      categoryColors[cat] || categoryColors.other
                    )}
                  >
                    <Tag className="w-3 h-3" />
                    {categoryLabels[cat] || cat} ({count})
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
};
