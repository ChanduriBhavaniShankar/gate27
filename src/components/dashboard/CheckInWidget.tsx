import { useEffect, useState } from "react";
import { LogIn, LogOut } from "lucide-react";
import type { CheckInEntry } from "@/types";
import { checkInMinutesForDate, todayIso } from "@/lib/calculations";
import { formatMinutes } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function CheckInWidget({
  checkIns,
  openCheckIn,
  editable,
  onCheckIn,
  onCheckOut,
}: {
  checkIns: CheckInEntry[];
  openCheckIn: CheckInEntry | null;
  editable: boolean;
  onCheckIn: () => void;
  onCheckOut: () => void;
}) {
  // Tick every 30s so an open check-in's "time so far" stays live.
  const [, setTick] = useState(0);
  useEffect(() => {
    if (!openCheckIn) return;
    const interval = setInterval(() => setTick((t) => t + 1), 30_000);
    return () => clearInterval(interval);
  }, [openCheckIn]);

  const todayMinutes = checkInMinutesForDate(checkIns, todayIso());

  return (
    <Card>
      <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
        <div>
          <p className="text-xs font-medium text-muted-foreground">Today's study time</p>
          <p className="text-2xl font-semibold tabular-nums">{formatMinutes(Math.round(todayMinutes))}</p>
          {openCheckIn && <p className="text-[11px] text-success">Checked in — still running</p>}
        </div>
        {editable ? (
          openCheckIn ? (
            <Button variant="destructive" className="gap-1.5" onClick={onCheckOut}>
              <LogOut className="h-4 w-4" /> Check Out
            </Button>
          ) : (
            <Button className="gap-1.5" onClick={onCheckIn}>
              <LogIn className="h-4 w-4" /> Check In
            </Button>
          )
        ) : (
          <p className="text-xs text-muted-foreground">Read-only</p>
        )}
      </CardContent>
    </Card>
  );
}
