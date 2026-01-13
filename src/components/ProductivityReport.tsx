import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from "recharts";
import { Clock, CheckCircle2, BarChart3, X, Copy, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Task {
  id: string;
  title: string;
  description: string | null;
  start_time: string;
  end_time: string;
  category: string | null;
  created_at: string;
}

interface ProductivityReportProps {
  tasks: Task[];
  onClose: () => void;
  date: string;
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

const COLORS = [
  'hsl(27, 95%, 60%)',
  'hsl(43, 96%, 56%)',
  'hsl(47, 95%, 53%)',
  'hsl(24, 94%, 53%)',
  'hsl(0, 0%, 45%)',
  'hsl(20, 90%, 48%)',
  'hsl(37, 92%, 50%)',
];

const calculateDurationMinutes = (start: string, end: string) => {
  const [startH, startM] = start.split(':').map(Number);
  const [endH, endM] = end.split(':').map(Number);
  const startMinutes = startH * 60 + startM;
  const endMinutes = endH * 60 + endM;
  return Math.max(0, endMinutes - startMinutes);
};

const formatDuration = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours > 0 && mins > 0) return `${hours}h ${mins}m`;
  if (hours > 0) return `${hours}h`;
  return `${mins}m`;
};

const formatTime = (time: string) => {
  const [hours, minutes] = time.split(':').map(Number);
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${String(minutes).padStart(2, '0')} ${ampm}`;
};

export const ProductivityReport = ({ tasks, onClose, date }: ProductivityReportProps) => {
  const { toast } = useToast();

  // Calculate statistics
  const totalMinutes = tasks.reduce((acc, task) => 
    acc + calculateDurationMinutes(task.start_time, task.end_time), 0
  );

  // Group by category
  const categoryData = tasks.reduce((acc, task) => {
    const cat = task.category || 'other';
    if (!acc[cat]) acc[cat] = 0;
    acc[cat] += calculateDurationMinutes(task.start_time, task.end_time);
    return acc;
  }, {} as Record<string, number>);

  const pieData = Object.entries(categoryData).map(([name, value]) => ({
    name: categoryLabels[name] || name,
    value,
    percentage: Math.round((value / totalMinutes) * 100),
  }));

  // Timeline data for bar chart
  const timelineData = tasks
    .sort((a, b) => a.start_time.localeCompare(b.start_time))
    .map(task => ({
      name: task.title.length > 15 ? task.title.substring(0, 15) + '...' : task.title,
      duration: calculateDurationMinutes(task.start_time, task.end_time),
      fullName: task.title,
    }));

  const generateTextReport = () => {
    const formattedDate = new Date(date).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    let report = `📊 PRODUCTIVITY REPORT\n`;
    report += `📅 ${formattedDate}\n`;
    report += `━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;
    report += `📈 SUMMARY\n`;
    report += `• Total Tasks: ${tasks.length}\n`;
    report += `• Total Time: ${formatDuration(totalMinutes)}\n\n`;
    report += `📋 TASKS COMPLETED\n`;
    
    tasks.sort((a, b) => a.start_time.localeCompare(b.start_time)).forEach((task, i) => {
      report += `\n${i + 1}. ${task.title}\n`;
      report += `   ⏰ ${formatTime(task.start_time)} - ${formatTime(task.end_time)} (${formatDuration(calculateDurationMinutes(task.start_time, task.end_time))})\n`;
      report += `   📁 ${categoryLabels[task.category || 'other']}\n`;
      if (task.description) {
        report += `   📝 ${task.description}\n`;
      }
    });

    report += `\n━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    report += `⏱️ TIME BY CATEGORY\n`;
    pieData.forEach(item => {
      report += `• ${item.name}: ${formatDuration(item.value)} (${item.percentage}%)\n`;
    });

    return report;
  };

  const copyReport = () => {
    navigator.clipboard.writeText(generateTextReport());
    toast({
      title: "Report copied!",
      description: "The report has been copied to your clipboard.",
    });
  };

  const downloadReport = () => {
    const report = generateTextReport();
    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `productivity-report-${date}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast({
      title: "Report downloaded!",
      description: "Your report has been saved.",
    });
  };

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 overflow-auto">
      <div className="min-h-screen p-4 md:p-8">
        <div className="max-w-5xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-foreground">
                Productivity Report
              </h1>
              <p className="text-muted-foreground">
                {new Date(date).toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-full bg-primary/10">
                    <CheckCircle2 className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Tasks Completed</p>
                    <p className="text-3xl font-bold text-foreground">{tasks.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-full bg-chart-2/10">
                    <Clock className="w-6 h-6 text-chart-2" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Time</p>
                    <p className="text-3xl font-bold text-foreground">{formatDuration(totalMinutes)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-full bg-chart-3/10">
                    <BarChart3 className="w-6 h-6 text-chart-3" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Categories</p>
                    <p className="text-3xl font-bold text-foreground">{Object.keys(categoryData).length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <Card>
              <CardHeader>
                <CardTitle>Time by Category</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={90}
                        paddingAngle={2}
                        dataKey="value"
                        label={({ name, percentage }) => `${name} (${percentage}%)`}
                        labelLine={false}
                      >
                        {pieData.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={(value: number) => formatDuration(value)}
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--popover))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: 'var(--radius)',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Task Duration</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={timelineData} layout="vertical">
                      <XAxis type="number" tickFormatter={(v) => `${v}m`} />
                      <YAxis type="category" dataKey="name" width={100} />
                      <Tooltip 
                        formatter={(value: number, _, props) => [
                          formatDuration(value),
                          props.payload.fullName
                        ]}
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--popover))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: 'var(--radius)',
                        }}
                      />
                      <Bar dataKey="duration" fill="hsl(var(--primary))" radius={4} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Task List */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Task Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {tasks.sort((a, b) => a.start_time.localeCompare(b.start_time)).map((task, index) => (
                  <div key={task.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/30">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-medium">
                      {index + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-foreground">{task.title}</h4>
                      {task.description && (
                        <p className="text-sm text-muted-foreground mt-0.5">{task.description}</p>
                      )}
                      <div className="flex items-center gap-3 mt-2 text-sm">
                        <span className="text-foreground">
                          {formatTime(task.start_time)} - {formatTime(task.end_time)}
                        </span>
                        <span className="px-2 py-0.5 bg-accent text-accent-foreground rounded text-xs">
                          {formatDuration(calculateDurationMinutes(task.start_time, task.end_time))}
                        </span>
                        <span className="text-muted-foreground">
                          {categoryLabels[task.category || 'other']}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Button onClick={copyReport} className="flex-1">
              <Copy className="w-4 h-4 mr-2" />
              Copy Report
            </Button>
            <Button onClick={downloadReport} variant="secondary" className="flex-1">
              <Download className="w-4 h-4 mr-2" />
              Download Report
            </Button>
            <Button onClick={onClose} variant="outline" className="flex-1">
              Close
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
