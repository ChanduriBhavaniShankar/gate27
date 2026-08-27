import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { MockTest } from "@/types";
import { mockScorePct } from "@/lib/calculations";
import { AXIS_COLOR, CHART_COLORS, GRID_COLOR, TOOLTIP_STYLE } from "@/lib/chartColors";

export function MockTrendChart({ mocks }: { mocks: MockTest[] }) {
  const sorted = [...mocks].sort((a, b) => a.date.localeCompare(b.date));
  const data = sorted.map((m, i) => ({ name: `Mock ${i + 1}`, score: mockScorePct(m), date: m.date }));

  if (data.length === 0) {
    return <EmptyChart message="Log a mock test to see your score trend." />;
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} vertical={false} />
        <XAxis
          dataKey="name"
          stroke={AXIS_COLOR}
          fontSize={11}
          tickLine={false}
          axisLine={{ stroke: GRID_COLOR }}
          interval="preserveStartEnd"
          minTickGap={20}
        />
        <YAxis stroke={AXIS_COLOR} fontSize={11} tickLine={false} axisLine={false} width={36} domain={[0, 100]} />
        <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v) => [`${v}%`, "Score"]} />
        <Line
          type="monotone"
          dataKey="score"
          stroke={CHART_COLORS[0]}
          strokeWidth={2}
          dot={{ r: 3, fill: CHART_COLORS[0], strokeWidth: 0 }}
          activeDot={{ r: 5 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function EmptyChart({ message }: { message: string }) {
  return (
    <div className="flex h-[220px] items-center justify-center rounded-lg border border-dashed border-border text-center text-sm text-muted-foreground">
      {message}
    </div>
  );
}
