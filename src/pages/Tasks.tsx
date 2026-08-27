import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { Plus, Trash2 } from "lucide-react";
import type { Priority, Task, UserId } from "@/types";
import { useUser } from "@/hooks/useUser";
import { useIdentity } from "@/hooks/useIdentity";
import { todayIso } from "@/lib/calculations";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs } from "@/components/ui/tabs";
import { ReadOnlyBanner } from "@/components/ReadOnlyBanner";
import { TaskFormDialog } from "@/components/tasks/TaskFormDialog";
import { formatMinutes, cn } from "@/lib/utils";

const PRIORITY_VARIANT: Record<Priority, "destructive" | "warning" | "secondary"> = {
  high: "destructive",
  medium: "warning",
  low: "secondary",
};

type FilterKey = "all" | "today" | "overdue" | "upcoming" | "completed";

export default function Tasks() {
  const { userId } = useParams<{ userId: UserId }>();
  const { data, actions } = useUser(userId as UserId);
  const { isOwner } = useIdentity();
  const editable = isOwner(userId as UserId);
  const [filter, setFilter] = useState<FilterKey>("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  // Bumped on every open so TaskFormDialog remounts with fresh field state
  // instead of reusing whatever was last typed (or the previous task edited).
  const [formKey, setFormKey] = useState(0);

  const today = todayIso();

  const filtered = useMemo(() => {
    const sorted = [...data.tasks].sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    switch (filter) {
      case "today":
        return sorted.filter((t) => t.dueDate === today && t.status !== "completed");
      case "overdue":
        return sorted.filter((t) => t.dueDate < today && t.status !== "completed");
      case "upcoming":
        return sorted.filter((t) => t.dueDate > today && t.status !== "completed");
      case "completed":
        return sorted.filter((t) => t.status === "completed");
      default:
        return sorted;
    }
  }, [data.tasks, filter, today]);

  const counts = useMemo(
    () => ({
      all: data.tasks.length,
      today: data.tasks.filter((t) => t.dueDate === today && t.status !== "completed").length,
      overdue: data.tasks.filter((t) => t.dueDate < today && t.status !== "completed").length,
      upcoming: data.tasks.filter((t) => t.dueDate > today && t.status !== "completed").length,
      completed: data.tasks.filter((t) => t.status === "completed").length,
    }),
    [data.tasks, today],
  );

  const openNew = () => {
    setEditing(null);
    setFormKey((k) => k + 1);
    setFormOpen(true);
  };
  const openEdit = (t: Task) => {
    if (!editable) return;
    setEditing(t);
    setFormKey((k) => k + 1);
    setFormOpen(true);
  };

  const toggleComplete = (t: Task) => {
    if (!editable) return;
    actions.updateTask(t.id, { status: t.status === "completed" ? "todo" : "completed" });
  };

  return (
    <div className="space-y-4">
      {!editable && <ReadOnlyBanner userId={userId as UserId} name={data.profile.name} />}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Daily Tasks</h2>
          <p className="text-sm text-muted-foreground">Plan and track your day-to-day study to-dos.</p>
        </div>
        {editable && (
          <Button onClick={openNew} className="gap-1.5">
            <Plus className="h-4 w-4" /> Add Task
          </Button>
        )}
      </div>

      <Tabs
        active={filter}
        onChange={(v) => setFilter(v as FilterKey)}
        tabs={[
          { value: "all", label: `All (${counts.all})` },
          { value: "today", label: `Today (${counts.today})` },
          { value: "overdue", label: `Overdue (${counts.overdue})` },
          { value: "upcoming", label: `Upcoming (${counts.upcoming})` },
          { value: "completed", label: `Completed (${counts.completed})` },
        ]}
      />

      <div className="space-y-2">
        {filtered.length === 0 && (
          <Card>
            <CardContent className="py-10 text-center text-sm text-muted-foreground">No tasks in this view.</CardContent>
          </Card>
        )}
        {filtered.map((t) => {
          const isOverdue = t.dueDate < today && t.status !== "completed";
          return (
            <Card key={t.id} className={cn(isOverdue && "border-destructive/40")}>
              <CardContent className="flex items-center gap-3 p-3.5">
                <input
                  type="checkbox"
                  checked={t.status === "completed"}
                  onChange={() => toggleComplete(t)}
                  disabled={!editable}
                  className="h-4 w-4 shrink-0 accent-primary disabled:cursor-not-allowed disabled:opacity-50"
                />
                <div
                  className={cn("min-w-0 flex-1", editable && "cursor-pointer")}
                  onClick={() => openEdit(t)}
                >
                  <p className={cn("truncate text-sm font-medium", t.status === "completed" && "text-muted-foreground line-through")}>
                    {t.name}
                  </p>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {t.subject || "General"} · Due {t.dueDate} · {formatMinutes(t.estimatedMinutes)}
                    {isOverdue && <span className="ml-1 font-medium text-destructive">· Overdue</span>}
                  </p>
                </div>
                <Badge variant={PRIORITY_VARIANT[t.priority]}>{t.priority}</Badge>
                <Badge variant="outline" className="capitalize">
                  {t.status.replace("-", " ")}
                </Badge>
                {editable && (
                  <button
                    onClick={() => actions.deleteTask(t.id)}
                    className="rounded p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                    aria-label="Delete task"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {editable && (
        <TaskFormDialog
          key={formKey}
          open={formOpen}
          onClose={() => setFormOpen(false)}
          editing={editing}
          onSubmit={(values) => {
            if (editing) actions.updateTask(editing.id, values);
            else actions.addTask(values);
            setFormOpen(false);
          }}
        />
      )}
    </div>
  );
}
