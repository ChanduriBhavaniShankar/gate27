import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { format, parseISO } from "date-fns";
import type { CheckInEntry } from "@/types";
import { dailyCheckInMinutesSeries } from "@/lib/calculations";
import { formatMinutes } from "@/lib/utils";
import { AXIS_COLOR, CHART_COLORS, GRID_COLOR, TOOLTIP_STYLE } from "@/lib/chartColors";
import { EmptyChart } from "@/components/charts/MockTrendChart";

export function DailyTimeChart({ checkIns, days = 14 }: { checkIns: CheckInEntry[]; days?: number }) {
  const series = dailyCheckInMinutesSeries(checkIns, days);
  const hasData = series.some((s) => s.minutes > 0);

  if (!hasData) {
    return <EmptyChart message="Check in for a study session to see your daily time here." />;
  }

  const data = series.map((s) => ({ ...s, label: format(parseISO(s.date), "d MMM") }));

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={GRID_COLOR} vertical={false} />
        <XAxis dataKey="label" stroke={AXIS_COLOR} fontSize={11} tickLine={false} axisLine={{ stroke: GRID_COLOR }} interval="preserveStartEnd" minTickGap={20} />
        <YAxis stroke={AXIS_COLOR} fontSize={11} tickLine={false} axisLine={false} width={36} />
        <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v) => [formatMinutes(Math.round(Number(v))), "Studied"]} />
        <Bar dataKey="minutes" fill={CHART_COLORS[0]} radius={[4, 4, 0, 0]} maxBarSize={28} />
      </BarChart>
    </ResponsiveContainer>
  );
}
