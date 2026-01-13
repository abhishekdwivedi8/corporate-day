import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ClockTimePicker } from "./ClockTimePicker";
import { Plus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface TaskFormProps {
  onSubmit: (task: {
    title: string;
    description: string;
    start_time: string;
    end_time: string;
    category: string;
  }) => void;
  isLoading?: boolean;
}

const categories = [
  { value: "meeting", label: "Meeting" },
  { value: "development", label: "Development" },
  { value: "review", label: "Code Review" },
  { value: "documentation", label: "Documentation" },
  { value: "communication", label: "Communication" },
  { value: "planning", label: "Planning" },
  { value: "other", label: "Other" },
];

export const TaskForm = ({ onSubmit, isLoading }: TaskFormProps) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");
  const [category, setCategory] = useState("development");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    
    onSubmit({
      title: title.trim(),
      description: description.trim(),
      start_time: startTime,
      end_time: endTime,
      category,
    });

    // Reset form
    setTitle("");
    setDescription("");
    setStartTime("09:00");
    setEndTime("10:00");
    setCategory("development");
  };

  return (
    <Card className="border-2 border-border shadow-lg">
      <CardHeader className="pb-4">
        <CardTitle className="text-xl flex items-center gap-2">
          <Plus className="w-5 h-5 text-primary" />
          Add Task
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">
                Task Title
              </label>
              <Input
                placeholder="What did you work on?"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="h-11"
                required
              />
            </div>

            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">
                Description (Optional)
              </label>
              <Textarea
                placeholder="Add details about this task..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="min-h-[80px] resize-none"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">
                Category
              </label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-popover border border-border">
                  {categories.map((cat) => (
                    <SelectItem key={cat.value} value={cat.value}>
                      {cat.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 py-4">
            <ClockTimePicker
              value={startTime}
              onChange={setStartTime}
              label="Start Time"
            />
            <ClockTimePicker
              value={endTime}
              onChange={setEndTime}
              label="End Time"
            />
          </div>

          <Button 
            type="submit" 
            className="w-full h-12 text-base font-medium"
            disabled={isLoading || !title.trim()}
          >
            <Plus className="w-5 h-5 mr-2" />
            {isLoading ? "Adding..." : "Add Task"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
