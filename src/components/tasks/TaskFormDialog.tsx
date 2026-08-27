import { useState } from "react";
import type { Priority, Task, TaskStatus } from "@/types";
import { todayIso } from "@/lib/calculations";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";

export function TaskFormDialog({
  open,
  onClose,
  editing,
  defaultDueDate,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  editing: Task | null;
  defaultDueDate?: string;
  onSubmit: (values: Omit<Task, "id" | "createdAt" | "completedAt">) => void;
}) {
  const [name, setName] = useState(editing?.name ?? "");
  const [subject, setSubject] = useState(editing?.subject ?? "");
  const [dueDate, setDueDate] = useState(editing?.dueDate ?? defaultDueDate ?? todayIso());
  const [priority, setPriority] = useState<Priority>(editing?.priority ?? "medium");
  const [estimatedMinutes, setEstimatedMinutes] = useState(editing?.estimatedMinutes ?? 45);
  const [status, setStatus] = useState<TaskStatus>(editing?.status ?? "todo");

  return (
    <Dialog open={open} onClose={onClose} title={editing ? "Edit Task" : "Add Task"}>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit({ name, subject, dueDate, priority, estimatedMinutes, status });
        }}
      >
        <div>
          <Label>Task Name</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} required autoFocus placeholder="e.g. Revise Linear Algebra" />
        </div>
        <div>
          <Label>Subject / Category (optional)</Label>
          <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. Linear Algebra — type anything" />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <Label>Due Date</Label>
            <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} required />
          </div>
          <div>
            <Label>Priority</Label>
            <Select value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </Select>
          </div>
          <div>
            <Label>Est. Minutes</Label>
            <Input type="number" min={5} step={5} value={estimatedMinutes} onChange={(e) => setEstimatedMinutes(Number(e.target.value))} />
          </div>
        </div>
        <div>
          <Label>Status</Label>
          <Select value={status} onChange={(e) => setStatus(e.target.value as TaskStatus)}>
            <option value="todo">Todo</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </Select>
        </div>
        <Button type="submit" className="w-full">
          {editing ? "Save Changes" : "Add Task"}
        </Button>
      </form>
    </Dialog>
  );
}
