import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { AuthForm } from "@/components/AuthForm";
import { TaskForm } from "@/components/TaskForm";
import { TaskList } from "@/components/TaskList";
import { ProductivityReport } from "@/components/ProductivityReport";
import { PreviousDaysSummary } from "@/components/PreviousDaysSummary";
import { useTasks } from "@/hooks/useTasks";
import { usePreviousDays } from "@/hooks/usePreviousDays";
import { Clock, LogOut, FileBarChart, Calendar } from "lucide-react";
import type { User } from "@supabase/supabase-js";

const Index = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showReport, setShowReport] = useState(false);
  const [selectedDate, setSelectedDate] = useState(() => 
    new Date().toISOString().split('T')[0]
  );

  const { tasks, isLoading: tasksLoading, addTask, deleteTask, isAdding } = useTasks(
    user?.id,
    selectedDate
  );

  const { previousDays, isLoading: previousDaysLoading } = usePreviousDays(
    user?.id,
    selectedDate
  );

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setIsLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse flex items-center gap-2">
          <Clock className="w-6 h-6 text-primary" />
          <span className="text-foreground font-medium">Loading...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthForm />;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Clock className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">DayTrack Pro</h1>
                <p className="text-sm text-muted-foreground">Track your daily productivity</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button
                onClick={() => setShowReport(true)}
                disabled={tasks.length === 0}
                className="hidden sm:flex"
              >
                <FileBarChart className="w-4 h-4 mr-2" />
                Generate Report
              </Button>
              <Button variant="ghost" size="icon" onClick={handleLogout}>
                <LogOut className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Date Selector */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <Calendar className="w-5 h-5 text-primary" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3 py-2 bg-card border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
            {selectedDate === new Date().toISOString().split('T')[0] && (
              <span className="px-2 py-1 bg-primary/10 text-primary rounded-md text-sm font-medium">
                Today
              </span>
            )}
          </div>
          <Button
            onClick={() => setShowReport(true)}
            disabled={tasks.length === 0}
            className="sm:hidden"
          >
            <FileBarChart className="w-4 h-4 mr-2" />
            Generate Report
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Task Form */}
          <div className="lg:col-span-2">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <TaskForm onSubmit={addTask} isLoading={isAdding} />
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-foreground">
                    Today's Tasks
                  </h2>
                  {tasks.length > 0 && (
                    <span className="text-sm text-muted-foreground">
                      {tasks.length} task{tasks.length !== 1 ? 's' : ''}
                    </span>
                  )}
                </div>
                <TaskList 
                  tasks={tasks} 
                  onDelete={deleteTask}
                  isLoading={tasksLoading}
                />
              </div>
            </div>
          </div>

          {/* Previous Days Summary */}
          <div>
            <PreviousDaysSummary 
              previousDays={previousDays}
              isLoading={previousDaysLoading}
            />
          </div>
        </div>
      </main>

      {/* Report Modal */}
      {showReport && (
        <ProductivityReport
          tasks={tasks}
          onClose={() => setShowReport(false)}
          date={selectedDate}
        />
      )}
    </div>
  );
};

export default Index;
