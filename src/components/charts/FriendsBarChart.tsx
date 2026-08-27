import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { ComparisonMetrics } from "@/types";
import { AXIS_COLOR, GRID_COLOR, TOOLTIP_STYLE, USER_COLORS } from "@/lib/chartColors";

export function FriendsBarChart({ metrics }: { metrics: ComparisonMetrics[] }) {
  const rows = [
    { metric: "Syllabus %", key: "overallCompletionPct" as const },
    { metric: "Consistency %", key: "consistencyScore" as const },
    { metric: "Best Mock %", key: "bestMockScorePct" as const },
  ];

  const data = rows.map((r) => {
    const row: Record<string, number | string> = { metric: r.metric };
    for (const m of metrics) row[m.name] = m[r.key];
    return row;
  });

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} vertical={false} />
        <XAxis dataKey="metric" stroke={AXIS_COLOR} fontSize={11} tickLine={false} axisLine={{ stroke: GRID_COLOR }} />
        <YAxis stroke={AXIS_COLOR} fontSize={11} tickLine={false} axisLine={false} width={36} domain={[0, 100]} />
        <Tooltip contentStyle={TOOLTIP_STYLE} />
        <Legend wrapperStyle={{ fontSize: 11 }} />
        {metrics.map((m) => (
          <Bar key={m.userId} dataKey={m.name} fill={USER_COLORS[m.userId]} radius={[4, 4, 0, 0]} maxBarSize={28} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}
