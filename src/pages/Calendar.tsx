import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { BookOpen, ChevronLeft, ChevronRight, FlaskConical, Plus, Trash2 } from "lucide-react";
import type { Task, UserId } from "@/types";
import { useUser } from "@/hooks/useUser";
import { useIdentity } from "@/hooks/useIdentity";
import { checkInMinutesForDate, todayIso } from "@/lib/calculations";
import { formatMinutes, cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ReadOnlyBanner } from "@/components/ReadOnlyBanner";
import { TaskFormDialog } from "@/components/tasks/TaskFormDialog";

function heatClass(minutes: number): string {
  if (minutes <= 0) return "";
  if (minutes < 60) return "heat-1";
  if (minutes < 120) return "heat-2";
  if (minutes < 240) return "heat-3";
  return "heat-4";
}

export default function CalendarPage() {
  const { userId } = useParams<{ userId: UserId }>();
  const { data, syllabus, actions } = useUser(userId as UserId);
  const { isOwner } = useIdentity();
  const editable = isOwner(userId as UserId);

  const [viewedMonth, setViewedMonth] = useState(() => startOfMonth(new Date()));
  const [selectedDate, setSelectedDate] = useState(todayIso());
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  // Bumped on every open so TaskFormDialog remounts with fresh field state
  // (in particular, the correct default due date for the day clicked).
  const [formKey, setFormKey] = useState(0);

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(viewedMonth), { weekStartsOn: 0 });
    const end = endOfWeek(endOfMonth(viewedMonth), { weekStartsOn: 0 });
    return eachDayOfInterval({ start, end });
  }, [viewedMonth]);

  const topicCompletionsByDate = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of Object.values(data.subjectProgress)) {
      if (p.completedDate) map.set(p.completedDate, (map.get(p.completedDate) ?? 0) + 1);
    }
    return map;
  }, [data.subjectProgress]);

  const tasksByDate = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const t of data.tasks) {
      const arr = map.get(t.dueDate) ?? [];
      arr.push(t);
      map.set(t.dueDate, arr);
    }
    return map;
  }, [data.tasks]);

  const mocksByDate = useMemo(() => {
    const map = new Map<string, number>();
    for (const m of data.mocks) map.set(m.date, (map.get(m.date) ?? 0) + 1);
    return map;
  }, [data.mocks]);

  const today = todayIso();
  const selectedTasks = (tasksByDate.get(selectedDate) ?? []).sort((a, b) => a.priority.localeCompare(b.priority));
  const selectedTopicNames = Object.values(data.subjectProgress)
    .filter((p) => p.completedDate === selectedDate)
    .map((p) => {
      const subject = syllabus.find((s) => s.id === p.subjectId);
      const topic = subject?.topics.find((t) => t.id === p.topicId);
      return topic?.name ?? subject?.name ?? "Topic";
    });
  const selectedMocks = data.mocks.filter((m) => m.date === selectedDate);
  const selectedMinutes = checkInMinutesForDate(data.checkIns, selectedDate);

  const openAddTask = () => {
    setEditing(null);
    setFormKey((k) => k + 1);
    setFormOpen(true);
  };
  const openEditTask = (t: Task) => {
    if (!editable) return;
    setEditing(t);
    setFormKey((k) => k + 1);
    setFormOpen(true);
  };
  const toggleTaskDone = (t: Task) => {
    if (!editable) return;
    actions.updateTask(t.id, { status: t.status === "completed" ? "todo" : "completed" });
  };

  return (
    <div className="space-y-6">
      {!editable && <ReadOnlyBanner userId={userId as UserId} name={data.profile.name} />}
      <div>
        <h2 className="text-lg font-semibold">Calendar</h2>
        <p className="text-sm text-muted-foreground">
          See past activity and plan ahead — click any day to view or add tasks for it.
        </p>
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base font-semibold text-foreground">{format(viewedMonth, "MMMM yyyy")}</CardTitle>
          <div className="flex items-center gap-1">
            <Button variant="outline" size="sm" onClick={() => setViewedMonth((m) => subMonths(m, 1))} aria-label="Previous month">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setViewedMonth(startOfMonth(new Date()));
                setSelectedDate(today);
              }}
            >
              Today
            </Button>
            <Button variant="outline" size="sm" onClick={() => setViewedMonth((m) => addMonths(m, 1))} aria-label="Next month">
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-muted-foreground">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div key={d} className="pb-1">
                {d}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {days.map((day) => {
              const dateStr = format(day, "yyyy-MM-dd");
              const inMonth = isSameMonth(day, viewedMonth);
              const dayTasks = tasksByDate.get(dateStr) ?? [];
              const overdueCount = dayTasks.filter((t) => t.status !== "completed" && dateStr < today).length;
              const pendingCount = dayTasks.filter((t) => t.status !== "completed" && dateStr >= today).length;
              const topicsCount = topicCompletionsByDate.get(dateStr) ?? 0;
              const mocksCount = mocksByDate.get(dateStr) ?? 0;
              const minutes = checkInMinutesForDate(data.checkIns, dateStr);

              return (
                <button
                  key={dateStr}
                  onClick={() => setSelectedDate(dateStr)}
                  className={cn(
                    "flex min-h-[74px] flex-col items-start gap-1 rounded-md border p-1.5 text-left transition-colors",
                    inMonth ? "border-border" : "border-transparent opacity-40",
                    heatClass(minutes),
                    dateStr === selectedDate && "ring-2 ring-primary",
                    isToday(day) && "border-primary",
                  )}
                >
                  <span className={cn("text-xs font-medium", isToday(day) && "text-primary")}>{format(day, "d")}</span>
                  <div className="flex flex-wrap gap-1">
                    {topicsCount > 0 && <span className="h-1.5 w-1.5 rounded-full bg-status-good" title={`${topicsCount} topic(s) completed`} />}
                    {mocksCount > 0 && <span className="h-1.5 w-1.5 rounded-full bg-chart-4" title={`${mocksCount} mock(s)`} />}
                    {pendingCount > 0 && <span className="h-1.5 w-1.5 rounded-full bg-chart-1" title={`${pendingCount} task(s) due`} />}
                    {overdueCount > 0 && <span className="h-1.5 w-1.5 rounded-full bg-destructive" title={`${overdueCount} overdue`} />}
                  </div>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base font-semibold text-foreground">
            {format(new Date(`${selectedDate}T00:00:00`), "EEEE, MMM d")}
            {selectedDate === today && <span className="ml-1 text-sm font-normal text-muted-foreground">(Today)</span>}
          </CardTitle>
          {editable && (
            <Button size="sm" onClick={openAddTask} className="gap-1.5">
              <Plus className="h-4 w-4" /> Add Task
            </Button>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <MiniStat icon={BookOpen} label="Topics" value={`${selectedTopicNames.length}`} />
            <MiniStat icon={FlaskConical} label="Mocks" value={`${selectedMocks.length}`} />
            <MiniStat icon={ChevronRight} label="Study Time" value={formatMinutes(Math.round(selectedMinutes))} />
          </div>

          <div>
            <p className="mb-1.5 text-xs font-semibold text-muted-foreground">Tasks</p>
            {selectedTasks.length === 0 ? (
              <p className="text-xs text-muted-foreground">No tasks for this day.</p>
            ) : (
              <div className="space-y-1.5">
                {selectedTasks.map((t) => (
                  <div key={t.id} className="flex items-center gap-2 rounded-md border border-border p-2 text-sm">
                    <input
                      type="checkbox"
                      checked={t.status === "completed"}
                      onChange={() => toggleTaskDone(t)}
                      disabled={!editable}
                      className="h-4 w-4 shrink-0 accent-primary disabled:cursor-not-allowed disabled:opacity-50"
                    />
                    <span
                      className={cn("min-w-0 flex-1 truncate", editable && "cursor-pointer", t.status === "completed" && "text-muted-foreground line-through")}
                      onClick={() => openEditTask(t)}
                    >
                      {t.name}
                      {t.subject && <span className="text-muted-foreground"> · {t.subject}</span>}
                    </span>
                    <Badge variant={t.priority === "high" ? "destructive" : t.priority === "medium" ? "warning" : "secondary"}>{t.priority}</Badge>
                    {editable && (
                      <button
                        onClick={() => actions.deleteTask(t.id)}
                        className="rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        aria-label="Delete task"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {selectedTopicNames.length > 0 && (
            <div>
              <p className="mb-1.5 text-xs font-semibold text-muted-foreground">Topics Completed</p>
              <div className="space-y-1.5">
                {selectedTopicNames.map((name, i) => (
                  <div key={i} className="rounded-md bg-muted/40 px-3 py-1.5 text-sm">
                    {name}
                  </div>
                ))}
              </div>
            </div>
          )}

          {selectedMocks.length > 0 && (
            <div>
              <p className="mb-1.5 text-xs font-semibold text-muted-foreground">Mocks Logged</p>
              <div className="space-y-1.5">
                {selectedMocks.map((m) => (
                  <div key={m.id} className="rounded-md bg-muted/40 px-3 py-1.5 text-sm">
                    {m.name} — {m.marksObtained}/{m.totalMarks}
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {editable && (
        <TaskFormDialog
          key={formKey}
          open={formOpen}
          onClose={() => setFormOpen(false)}
          editing={editing}
          defaultDueDate={selectedDate}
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

function MiniStat({ icon: Icon, label, value }: { icon: typeof BookOpen; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2.5">
      <Icon className="h-4 w-4 text-muted-foreground" />
      <div>
        <p className="text-sm font-semibold leading-none">{value}</p>
        <p className="mt-0.5 text-[10px] text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}
