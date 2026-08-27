import { useEffect, useState } from "react";
import { countdownParts } from "@/lib/calculations";
import { cn } from "@/lib/utils";

export function Countdown({ examDate, compact = false, className }: { examDate: string; compact?: boolean; className?: string }) {
  const [parts, setParts] = useState(() => countdownParts(examDate));

  useEffect(() => {
    const interval = setInterval(() => setParts(countdownParts(examDate)), 60_000);
    return () => clearInterval(interval);
  }, [examDate]);

  if (compact) {
    return (
      <div className={cn("flex items-baseline gap-1.5 text-sm", className)}>
        <span className="text-xl font-bold tabular-nums text-primary">{parts.days}</span>
        <span className="text-muted-foreground">days to GATE</span>
      </div>
    );
  }

  const units = [
    { label: "Days", value: parts.days },
    { label: "Hours", value: parts.hours },
    { label: "Minutes", value: parts.minutes },
  ];

  return (
    <div className={cn("flex items-center gap-3 sm:gap-5", className)}>
      {units.map((u) => (
        <div key={u.label} className="flex flex-col items-center rounded-lg bg-primary/10 px-4 py-2.5 sm:px-5 sm:py-3">
          <span className="text-2xl font-bold tabular-nums text-primary sm:text-3xl">
            {String(u.value).padStart(2, "0")}
          </span>
          <span className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground sm:text-xs">
            {u.label}
          </span>
        </div>
      ))}
    </div>
  );
}
