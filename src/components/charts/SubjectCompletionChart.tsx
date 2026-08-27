import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { SubjectProgressSummary } from "@/types";
import { AXIS_COLOR, GRID_COLOR, STATUS_COLORS, TOOLTIP_STYLE } from "@/lib/chartColors";
import { EmptyChart } from "@/components/charts/MockTrendChart";

export function SubjectCompletionChart({ summaries }: { summaries: SubjectProgressSummary[] }) {
  if (summaries.length === 0) return <EmptyChart message="No subjects available." />;

  const data = summaries.map((s) => ({
    name: s.subjectName.length > 16 ? `${s.subjectName.slice(0, 15)}…` : s.subjectName,
    fullName: s.subjectName,
    Completed: s.completedTopics,
    "Not Started": s.notStartedTopics,
  }));

  return (
    <ResponsiveContainer width="100%" height={Math.max(280, data.length * 34)}>
      <BarChart data={data} layout="vertical" margin={{ top: 10, right: 16, left: 8, bottom: 0 }} barCategoryGap={10}>
        <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} horizontal={false} />
        <XAxis type="number" stroke={AXIS_COLOR} fontSize={11} tickLine={false} axisLine={{ stroke: GRID_COLOR }} />
        <YAxis type="category" dataKey="name" stroke={AXIS_COLOR} fontSize={11} tickLine={false} axisLine={false} width={130} />
        <Tooltip contentStyle={TOOLTIP_STYLE} labelFormatter={(_, p) => p?.[0]?.payload?.fullName ?? ""} />
        <Legend wrapperStyle={{ fontSize: 11 }} />
        <Bar dataKey="Completed" stackId="a" fill={STATUS_COLORS.completed} />
        <Bar dataKey="Not Started" stackId="a" fill={STATUS_COLORS.notStarted} radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
