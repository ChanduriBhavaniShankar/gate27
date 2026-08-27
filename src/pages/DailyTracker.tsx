import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { Clock, Flame, Pencil, Trash2 } from "lucide-react";
import type { CheckInEntry, UserId } from "@/types";
import { useUser } from "@/hooks/useUser";
import { useIdentity } from "@/hooks/useIdentity";
import {
  activeCheckIn,
  averageCheckInMinutesPerActiveDay,
  checkInMinutesForDate,
  todayCheckInMinutes,
  weeklyCheckInMinutes,
} from "@/lib/calculations";
import { formatMinutes } from "@/lib/utils";
import { StatCard } from "@/components/dashboard/StatCard";
import { CheckInWidget } from "@/components/dashboard/CheckInWidget";
import { DailyTimeChart } from "@/components/charts/DailyTimeChart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input, Label } from "@/components/ui/input";
import { ReadOnlyBanner } from "@/components/ReadOnlyBanner";

function toDatetimeLocal(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fromDatetimeLocal(value: string): string {
  return new Date(value).toISOString();
}

export default function DailyTracker() {
  const { userId } = useParams<{ userId: UserId }>();
  const { data, actions } = useUser(userId as UserId);
  const { isOwner } = useIdentity();
  const editable = isOwner(userId as UserId);

  const [editing, setEditing] = useState<CheckInEntry | null>(null);

  const openCheckIn = activeCheckIn(data.checkIns);
  const todayMinutes = todayCheckInMinutes(data.checkIns);
  const weeklyMinutes = weeklyCheckInMinutes(data.checkIns);
  const avgMinutes = averageCheckInMinutesPerActiveDay(data.checkIns, 30);

  const sorted = useMemo(
    () => [...data.checkIns].sort((a, b) => b.checkInAt.localeCompare(a.checkInAt)),
    [data.checkIns],
  );

  return (
    <div className="space-y-6">
      {!editable && <ReadOnlyBanner userId={userId as UserId} name={data.profile.name} />}
      <div>
        <h2 className="text-lg font-semibold">Daily Tracker</h2>
        <p className="text-sm text-muted-foreground">
          Check in when you start studying, check out when you're done — this is where all of that time lives.
        </p>
      </div>

      <CheckInWidget
        checkIns={data.checkIns}
        openCheckIn={openCheckIn}
        editable={editable}
        onCheckIn={actions.checkIn}
        onCheckOut={actions.checkOut}
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard icon={Clock} label="Today" value={formatMinutes(Math.round(todayMinutes))} accent="text-chart-1" />
        <StatCard icon={Clock} label="This Week" value={formatMinutes(Math.round(weeklyMinutes))} accent="text-chart-2" />
        <StatCard icon={Flame} label="Daily Average" value={formatMinutes(Math.round(avgMinutes))} hint="on days you studied" accent="text-chart-3" />
        <StatCard icon={Clock} label="Sessions Logged" value={`${data.checkIns.length}`} accent="text-chart-4" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Last 14 Days</CardTitle>
        </CardHeader>
        <CardContent>
          <DailyTimeChart checkIns={data.checkIns} days={14} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Check-In Log</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {sorted.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">No check-ins logged yet.</p>}
          {sorted.map((c) => {
            const minutes = checkInMinutesForDate([c], c.date);
            const start = new Date(c.checkInAt);
            const end = c.checkOutAt ? new Date(c.checkOutAt) : null;
            const fmtTime = (d: Date) => d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
            return (
              <div key={c.id} className="flex flex-wrap items-center gap-3 rounded-lg border border-border p-3 text-sm">
                <div className="min-w-[110px]">
                  <p className="font-medium">{c.date}</p>
                </div>
                <div className="min-w-[140px] text-muted-foreground">
                  {fmtTime(start)} – {end ? fmtTime(end) : <span className="text-success">still running</span>}
                </div>
                <div className="font-medium">{formatMinutes(Math.round(minutes))}</div>
                {editable && (
                  <div className="ml-auto flex items-center gap-1">
                    <button
                      onClick={() => setEditing(c)}
                      className="rounded p-1.5 text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                      aria-label="Edit check-in"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => actions.deleteCheckIn(c.id)}
                      className="rounded p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                      aria-label="Delete check-in"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </CardContent>
      </Card>

      {editable && editing && (
        <EditCheckInDialog
          entry={editing}
          onClose={() => setEditing(null)}
          onSave={(patch) => {
            actions.updateCheckIn(editing.id, patch);
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}

function EditCheckInDialog({
  entry,
  onClose,
  onSave,
}: {
  entry: CheckInEntry;
  onClose: () => void;
  onSave: (patch: Partial<Pick<CheckInEntry, "date" | "checkInAt" | "checkOutAt">>) => void;
}) {
  const [checkInAt, setCheckInAt] = useState(toDatetimeLocal(entry.checkInAt));
  const [checkOutAt, setCheckOutAt] = useState(entry.checkOutAt ? toDatetimeLocal(entry.checkOutAt) : "");

  return (
    <Dialog open onClose={onClose} title="Edit Check-In" description="Fix a forgotten check-out or a wrong time.">
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          const newCheckInIso = fromDatetimeLocal(checkInAt);
          onSave({
            checkInAt: newCheckInIso,
            checkOutAt: checkOutAt ? fromDatetimeLocal(checkOutAt) : null,
            date: newCheckInIso.slice(0, 10),
          });
        }}
      >
        <div>
          <Label>Check-In Time</Label>
          <Input type="datetime-local" value={checkInAt} onChange={(e) => setCheckInAt(e.target.value)} required />
        </div>
        <div>
          <Label>Check-Out Time (leave blank if still checked in)</Label>
          <Input type="datetime-local" value={checkOutAt} onChange={(e) => setCheckOutAt(e.target.value)} />
        </div>
        <Button type="submit" className="w-full">
          Save Changes
        </Button>
      </form>
    </Dialog>
  );
}
