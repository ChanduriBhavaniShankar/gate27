import { useParams, Link } from "react-router-dom";
import {
  CalendarClock,
  CheckCircle2,
  FlaskConical,
  Flame,
  Sparkles,
  Target,
  BookOpen,
} from "lucide-react";
import type { UserId } from "@/types";
import { useUserStats } from "@/hooks/useUserStats";
import { useIdentity } from "@/hooks/useIdentity";
import { useAppContext } from "@/context/AppContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CircularProgress, Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/dashboard/StatCard";
import { CheckInWidget } from "@/components/dashboard/CheckInWidget";
import { ReadOnlyBanner } from "@/components/ReadOnlyBanner";
import { Countdown } from "@/components/Countdown";
import { MockTrendChart } from "@/components/charts/MockTrendChart";
import { buildMotivationLines } from "@/lib/motivation";
import { daysRemaining, examDateForPaper, goalProgress, weeklyMockCount, weeklyTopicsCount } from "@/lib/calculations";
import { cn } from "@/lib/utils";

export default function Dashboard() {
  const { userId } = useParams<{ userId: UserId }>();
  const { state } = useAppContext();
  const { data, stats, actions } = useUserStats(userId as UserId);
  const { isOwner } = useIdentity();
  const editable = isOwner(userId as UserId);

  const examDate = examDateForPaper(state.settings, data.profile.paper);
  const remaining = daysRemaining(examDate);
  const motivation = buildMotivationLines(data);
  const completedTopics = stats.subjectSummaries.reduce((s, x) => s + x.completedTopics, 0);
  const topicsPct = goalProgress(weeklyTopicsCount(data.subjectProgress), data.goals.topicsWeekly);
  const mocksPct = goalProgress(weeklyMockCount(data.mocks), data.goals.mockWeekly);

  return (
    <div className="space-y-6">
      {!editable && <ReadOnlyBanner userId={userId as UserId} name={data.profile.name} />}

      {/* Countdown + motivation */}
      <Card className="overflow-hidden">
        <CardContent className="flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              GATE {data.profile.examYear} · {data.profile.paper}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {motivation.map((m, i) => (
                <span key={i} className="flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-medium">
                  <Sparkles className="h-3 w-3 text-primary" />
                  {m}
                </span>
              ))}
            </div>
          </div>
          <Countdown examDate={examDate} />
        </CardContent>
      </Card>

      {/* Check-in / check-out */}
      <div>
        <CheckInWidget
          checkIns={data.checkIns}
          openCheckIn={stats.openCheckIn}
          editable={editable}
          onCheckIn={actions.checkIn}
          onCheckOut={actions.checkOut}
        />
        <Link to={`/${userId}/daily`} className="mt-1.5 block text-right text-xs font-medium text-primary hover:underline">
          View Daily Tracker (history, log & chart) →
        </Link>
      </div>

      {/* Key stats row */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <StatCard icon={CalendarClock} label="Days Remaining" value={`${remaining}`} accent="text-chart-1" />
        <StatCard icon={Flame} label="Study Streak" value={`${stats.streaks.current}d`} hint={`Best ${stats.streaks.longest}d`} accent="text-chart-2" />
        <StatCard icon={CheckCircle2} label="Completion" value={`${stats.overallCompletion}%`} accent="text-chart-3" />
        <StatCard icon={BookOpen} label="Topics Done" value={`${completedTopics}`} accent="text-chart-4" />
        <StatCard icon={FlaskConical} label="Mock Tests" value={`${data.mocks.length}`} accent="text-chart-5" />
      </div>

      {/* Progress overview */}
      <div>
        <h2 className="mb-3 text-sm font-semibold text-muted-foreground">Progress Overview</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <ProgressCard label="Overall Syllabus" value={stats.overallCompletion} icon={BookOpen} />
          <ProgressCard label="Weekly Topics Goal" value={topicsPct} icon={Target} />
          <ProgressCard label="Weekly Mock Goal" value={mocksPct} icon={FlaskConical} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Tasks */}
        <Card>
          <CardHeader>
            <CardTitle>Today & Overdue Tasks</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <TaskGroup title="Today" tasks={stats.todaysTasks} empty="Nothing due today." />
            <TaskGroup title="Overdue" tasks={stats.overdueTasks} empty="No overdue tasks." isOverdue />
            <Link to={`/${userId}/tasks`} className="block text-center text-xs font-medium text-primary hover:underline">
              View all tasks →
            </Link>
          </CardContent>
        </Card>

        {/* Goals */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-1.5">
              <Target className="h-3.5 w-3.5" /> Goal Progress
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <GoalRow label="Weekly Topics Goal" current={weeklyTopicsCount(data.subjectProgress)} target={data.goals.topicsWeekly} unit="topics" pct={topicsPct} />
            <GoalRow label="Weekly Mock Goal" current={weeklyMockCount(data.mocks)} target={data.goals.mockWeekly} unit="mocks" pct={mocksPct} />
            <Link to={`/${userId}/goals`} className="block text-center text-xs font-medium text-primary hover:underline">
              Manage goals →
            </Link>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Mock Score Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <MockTrendChart mocks={data.mocks} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Syllabus Progress</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {stats.subjectSummaries.slice(0, 6).map((s) => (
              <div key={s.subjectId}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-medium">{s.subjectName}</span>
                  <span className="text-muted-foreground">{s.completionPct}%</span>
                </div>
                <Progress value={s.completionPct} />
              </div>
            ))}
            <Link to={`/${userId}/subjects`} className="block pt-1 text-center text-xs font-medium text-primary hover:underline">
              View full syllabus →
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ProgressCard({ label, value, icon: Icon }: { label: string; value: number; icon: typeof BookOpen }) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-2 p-4 text-center">
        <CircularProgress value={value} size={84} strokeWidth={8} />
        <p className="flex items-center justify-center gap-1 text-xs font-medium">
          <Icon className="h-3 w-3 text-muted-foreground" />
          {label}
        </p>
      </CardContent>
    </Card>
  );
}

function TaskGroup({
  title,
  tasks,
  empty,
  isOverdue,
}: {
  title: string;
  tasks: { id: string; name: string; priority: string }[];
  empty: string;
  isOverdue?: boolean;
}) {
  return (
    <div>
      <p className="mb-1.5 text-xs font-semibold text-muted-foreground">{title}</p>
      {tasks.length === 0 ? (
        <p className="text-xs text-muted-foreground">{empty}</p>
      ) : (
        <div className="space-y-1.5">
          {tasks.slice(0, 4).map((t) => (
            <div
              key={t.id}
              className={cn(
                "flex items-center justify-between rounded-md border px-2.5 py-1.5 text-xs",
                isOverdue ? "border-destructive/30 bg-destructive/5" : "border-border bg-muted/40",
              )}
            >
              <span className="truncate">{t.name}</span>
              <Badge variant={t.priority === "high" ? "destructive" : t.priority === "medium" ? "warning" : "secondary"} className="shrink-0">
                {t.priority}
              </Badge>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function GoalRow({ label, current, target, unit, pct }: { label: string; current: number; target: number; unit: string; pct: number }) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="font-medium">{label}</span>
        <span className="text-muted-foreground">
          {current}/{target} {unit}
        </span>
      </div>
      <Progress value={pct} />
      <p className="mt-1 text-right text-[10px] text-muted-foreground">{pct}%</p>
    </div>
  );
}
