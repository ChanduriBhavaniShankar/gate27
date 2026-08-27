import { useMemo } from "react";
import { addDays, format, startOfWeek, subWeeks } from "date-fns";
import { cn } from "@/lib/utils";

interface DayAgg {
  date: string;
  count: number;
}

function heatClass(count: number): string {
  if (count <= 0) return "heat-0";
  if (count === 1) return "heat-1";
  if (count === 2) return "heat-2";
  if (count <= 4) return "heat-3";
  return "heat-4";
}

export function StudyHeatmap({
  activityDates,
  weeks = 26,
  onSelectDay,
  selectedDate,
}: {
  activityDates: string[];
  weeks?: number;
  onSelectDay?: (date: string) => void;
  selectedDate?: string | null;
}) {
  const countByDate = useMemo(() => {
    const map = new Map<string, number>();
    for (const d of activityDates) map.set(d, (map.get(d) ?? 0) + 1);
    return map;
  }, [activityDates]);

  const { columns, monthLabels } = useMemo(() => {
    const today = new Date();
    const end = startOfWeek(today, { weekStartsOn: 0 });
    const start = subWeeks(end, weeks - 1);

    const cols: DayAgg[][] = [];
    const labels: { index: number; label: string }[] = [];
    let lastMonth = -1;

    for (let w = 0; w < weeks; w++) {
      const weekStart = addDays(start, w * 7);
      const col: DayAgg[] = [];
      for (let d = 0; d < 7; d++) {
        const day = addDays(weekStart, d);
        const dateStr = format(day, "yyyy-MM-dd");
        col.push({ date: dateStr, count: countByDate.get(dateStr) ?? 0 });
        if (d === 0) {
          const month = day.getMonth();
          if (month !== lastMonth) {
            labels.push({ index: w, label: format(day, "MMM") });
            lastMonth = month;
          }
        }
      }
      cols.push(col);
    }
    return { columns: cols, monthLabels: labels };
  }, [countByDate, weeks]);

  const todayStr = format(new Date(), "yyyy-MM-dd");

  return (
    <div className="overflow-x-auto">
      <div className="inline-flex flex-col gap-1" style={{ minWidth: weeks * 14 }}>
        <div className="relative h-4 text-[10px] text-muted-foreground">
          {monthLabels.map((m) => (
            <span key={`${m.index}-${m.label}`} className="absolute" style={{ left: m.index * 14 }}>
              {m.label}
            </span>
          ))}
        </div>
        <div className="flex gap-[3px]">
          {columns.map((col, wi) => (
            <div key={wi} className="flex flex-col gap-[3px]">
              {col.map((day) => (
                <button
                  key={day.date}
                  onClick={() => onSelectDay?.(day.date)}
                  title={`${day.date}: ${day.count} ${day.count === 1 ? "activity" : "activities"}`}
                  className={cn(
                    "h-[11px] w-[11px] rounded-[2px] transition-transform hover:scale-125",
                    heatClass(day.count),
                    day.date === todayStr && "ring-1 ring-primary",
                    day.date === selectedDate && "ring-2 ring-primary",
                    day.date > todayStr && "opacity-30",
                  )}
                  disabled={day.date > todayStr}
                />
              ))}
            </div>
          ))}
        </div>
        <div className="mt-1 flex items-center gap-1.5 text-[10px] text-muted-foreground">
          Less
          {["heat-0", "heat-1", "heat-2", "heat-3", "heat-4"].map((c) => (
            <span key={c} className={cn("h-[11px] w-[11px] rounded-[2px]", c)} />
          ))}
          More
        </div>
      </div>
    </div>
  );
}
