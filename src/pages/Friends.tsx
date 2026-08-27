import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  Flame,
  GraduationCap,
  Moon,
  Rocket,
  Sun,
  SunMoon,
  Trophy,
} from "lucide-react";
import { useAppContext } from "@/context/AppContext";
import { useTheme } from "@/hooks/useTheme";
import { getSyllabusForPaper } from "@/data/syllabus";
import { buildComparisonMetrics, rankByMetric } from "@/lib/calculations";
import type { ComparisonMetrics } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FriendsBarChart } from "@/components/charts/FriendsBarChart";
import { USER_COLORS } from "@/lib/chartColors";
import { cn } from "@/lib/utils";

export default function Friends() {
  const { state } = useAppContext();
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const ThemeIcon = theme === "light" ? Sun : theme === "dark" ? Moon : SunMoon;

  const metrics: ComparisonMetrics[] = Object.values(state.users).map((u) =>
    buildComparisonMetrics(u, getSyllabusForPaper(u.profile.paper)),
  );

  const insights = [
    {
      label: "Improving Fastest",
      icon: Rocket,
      ranked: rankByMetric(metrics, (m) => m.improvementPct),
      format: (v: number) => `${v > 0 ? "+" : ""}${v}%`,
    },
    {
      label: "Most Consistent",
      icon: Flame,
      ranked: rankByMetric(metrics, (m) => m.consistencyScore),
      format: (v: number) => `${v}%`,
    },
    {
      label: "Strongest in Mocks",
      icon: Trophy,
      ranked: rankByMetric(metrics, (m) => m.bestMockScorePct),
      format: (v: number) => `${v}%`,
    },
  ];

  const leaderboards = [
    { title: "Overall Progress", emoji: "🏆", metric: (m: ComparisonMetrics) => m.overallCompletionPct, format: (v: number) => `${v}%` },
    { title: "Longest Streak", emoji: "🔥", metric: (m: ComparisonMetrics) => m.longestStreak, format: (v: number) => `${v}d` },
    { title: "Most Topics Completed", emoji: "📚", metric: (m: ComparisonMetrics) => m.completedTopics, format: (v: number) => `${v}` },
    { title: "Best Mock Score", emoji: "🎯", metric: (m: ComparisonMetrics) => m.bestMockScorePct, format: (v: number) => `${v}%` },
    { title: "Biggest Improvement", emoji: "📈", metric: (m: ComparisonMetrics) => m.improvementPct, format: (v: number) => `${v}%` },
    { title: "Most Mock Tests", emoji: "📝", metric: (m: ComparisonMetrics) => m.mockCount, format: (v: number) => `${v}` },
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="flex items-center justify-between px-6 py-5 sm:px-10">
        <button onClick={() => navigate("/")} className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        <div className="flex items-center gap-2">
          <GraduationCap className="h-5 w-5 text-primary" />
          <span className="text-sm font-semibold">GATE Tracker</span>
        </div>
        <Button variant="outline" size="icon" onClick={() => setTheme(theme === "light" ? "dark" : theme === "dark" ? "system" : "light")}>
          <ThemeIcon className="h-4 w-4" />
        </Button>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-6 pb-16 pt-2 sm:px-10">
        <div className="text-center">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">GATE Friends Leaderboard</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            DA and CS have different syllabi, so we compare normalized effort and performance — not raw subject overlap.
          </p>
        </div>

        {/* Insight callouts */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {insights.map((insight) => {
            const leaders = insight.ranked.filter((r) => r.rank === 1);
            return (
              <Card key={insight.label}>
                <CardContent className="p-4">
                  <div className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <insight.icon className="h-3.5 w-3.5" /> {insight.label}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {leaders.map((l) => (
                      <Badge key={l.item.userId} style={{ backgroundColor: `color-mix(in oklch, ${USER_COLORS[l.item.userId]} 18%, transparent)`, color: USER_COLORS[l.item.userId], borderColor: "transparent" }}>
                        {l.item.name} · {insight.format(l.value)}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Comparison table */}
        <Card>
          <CardHeader>
            <CardTitle>Normalized Comparison</CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted-foreground">
                  <th className="py-2 pr-4 font-medium">Metric</th>
                  {metrics.map((m) => (
                    <th key={m.userId} className="py-2 pr-4 text-right font-medium" style={{ color: USER_COLORS[m.userId] }}>
                      {m.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <ComparisonRow label="Paper" metrics={metrics} render={(m) => m.paper} />
                <ComparisonRow label="Syllabus Completion" metrics={metrics} render={(m) => `${m.overallCompletionPct}%`} />
                <ComparisonRow label="Topics Completed" metrics={metrics} render={(m) => `${m.completedTopics}`} />
                <ComparisonRow label="Mock Tests" metrics={metrics} render={(m) => `${m.mockCount}`} />
                <ComparisonRow label="Best Mock Score" metrics={metrics} render={(m) => `${m.bestMockScorePct}%`} />
                <ComparisonRow label="Current Streak" metrics={metrics} render={(m) => `${m.currentStreak}d`} />
                <ComparisonRow label="Consistency" metrics={metrics} render={(m) => `${m.consistencyScore}%`} />
              </tbody>
            </table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Normalized Metrics Chart</CardTitle>
          </CardHeader>
          <CardContent>
            <FriendsBarChart metrics={metrics} />
          </CardContent>
        </Card>

        {/* Leaderboard */}
        <div>
          <h2 className="mb-3 text-center text-lg font-semibold">Leaderboard</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {leaderboards.map((board) => {
              const ranked = rankByMetric(metrics, board.metric);
              return (
                <Card key={board.title}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-1.5 text-foreground">
                      <span>{board.emoji}</span> {board.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-1.5">
                    {ranked.map((r) => (
                      <div key={r.item.userId} className="flex items-center justify-between rounded-md bg-muted/40 px-3 py-1.5 text-sm">
                        <span className="flex items-center gap-2">
                          <span
                            className={cn(
                              "flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold",
                              r.rank === 1 ? "bg-warning/20 text-warning" : "bg-muted text-muted-foreground",
                            )}
                          >
                            {r.rank}
                          </span>
                          {r.item.name}
                        </span>
                        <span className="font-medium">{board.format(r.value)}</span>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          {Object.values(state.users).map((u) => (
            <Link key={u.profile.id} to={`/${u.profile.id}/dashboard`}>
              <Button variant="outline" className="gap-1.5">
                <BookOpen className="h-4 w-4" /> {u.profile.name}'s Dashboard
              </Button>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}

function ComparisonRow({
  label,
  metrics,
  render,
}: {
  label: string;
  metrics: ComparisonMetrics[];
  render: (m: ComparisonMetrics) => string;
}) {
  return (
    <tr className="border-b border-border/60 last:border-0">
      <td className="py-2 pr-4 text-muted-foreground">{label}</td>
      {metrics.map((m) => (
        <td key={m.userId} className="py-2 pr-4 text-right font-medium tabular-nums">
          {render(m)}
        </td>
      ))}
    </tr>
  );
}
