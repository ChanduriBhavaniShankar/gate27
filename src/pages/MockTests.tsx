import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { Award, Plus, Target, TrendingUp, Trash2, Trophy } from "lucide-react";
import type { MockTest, UserId } from "@/types";
import { useUser } from "@/hooks/useUser";
import { useIdentity } from "@/hooks/useIdentity";
import { bestMockScorePct, improvementPct, mockScorePct, todayIso } from "@/lib/calculations";
import { StatCard } from "@/components/dashboard/StatCard";
import { MockTrendChart } from "@/components/charts/MockTrendChart";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog } from "@/components/ui/dialog";
import { Input, Label } from "@/components/ui/input";
import { ReadOnlyBanner } from "@/components/ReadOnlyBanner";

export default function MockTests() {
  const { userId } = useParams<{ userId: UserId }>();
  const { data, actions } = useUser(userId as UserId);
  const { isOwner } = useIdentity();
  const editable = isOwner(userId as UserId);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<MockTest | null>(null);
  // Bumped on every open so MockFormDialog remounts with fresh field state
  // instead of reusing whatever was last typed (or the previous mock edited).
  const [formKey, setFormKey] = useState(0);

  const best = bestMockScorePct(data.mocks);
  const improvement = improvementPct(data.mocks);
  const avgScore = data.mocks.length
    ? Math.round(data.mocks.reduce((s, m) => s + mockScorePct(m), 0) / data.mocks.length)
    : 0;

  const sorted = useMemo(() => [...data.mocks].sort((a, b) => b.date.localeCompare(a.date)), [data.mocks]);

  const openNew = () => {
    setEditing(null);
    setFormKey((k) => k + 1);
    setFormOpen(true);
  };

  return (
    <div className="space-y-6">
      {!editable && <ReadOnlyBanner userId={userId as UserId} name={data.profile.name} />}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Mock Test Tracker</h2>
          <p className="text-sm text-muted-foreground">Log a title and your score — watch the trend build up.</p>
        </div>
        {editable && (
          <Button onClick={openNew} className="gap-1.5">
            <Plus className="h-4 w-4" /> Add Mock Test
          </Button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard icon={Trophy} label="Mocks Taken" value={`${data.mocks.length}`} accent="text-chart-1" />
        <StatCard icon={Award} label="Best Score" value={`${best}%`} accent="text-chart-3" />
        <StatCard icon={Target} label="Avg Score" value={`${avgScore}%`} accent="text-chart-4" />
        <StatCard
          icon={TrendingUp}
          label="Improvement"
          value={`${improvement > 0 ? "+" : ""}${improvement}%`}
          accent={improvement >= 0 ? "text-success" : "text-destructive"}
        />
      </div>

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
          <CardTitle>Mock Test Log</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {sorted.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">No mock tests logged yet.</p>}
          {sorted.map((m) => (
            <div key={m.id} className="flex flex-wrap items-center gap-3 rounded-lg border border-border p-3.5 text-sm">
              <div className="min-w-[160px] flex-1">
                <p className="font-medium">{m.name}</p>
                <p className="text-[11px] text-muted-foreground">{m.date}</p>
              </div>
              <Badge variant={mockScorePct(m) >= 60 ? "success" : mockScorePct(m) >= 40 ? "warning" : "destructive"}>
                {m.marksObtained}/{m.totalMarks} ({mockScorePct(m)}%)
              </Badge>
              {editable && (
                <>
                  <button
                    onClick={() => {
                      setEditing(m);
                      setFormKey((k) => k + 1);
                      setFormOpen(true);
                    }}
                    className="ml-auto text-xs font-medium text-primary hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => actions.deleteMock(m.id)}
                    className="rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                    aria-label="Delete mock"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      {editable && (
        <MockFormDialog
          key={formKey}
          open={formOpen}
          onClose={() => setFormOpen(false)}
          editing={editing}
          onSubmit={(values) => {
            if (editing) actions.updateMock(editing.id, values);
            else actions.addMock(values);
            setFormOpen(false);
          }}
        />
      )}
    </div>
  );
}

function MockFormDialog({
  open,
  onClose,
  editing,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  editing: MockTest | null;
  onSubmit: (values: Omit<MockTest, "id">) => void;
}) {
  const [name, setName] = useState(editing?.name ?? "");
  const [date, setDate] = useState(editing?.date ?? todayIso());
  const [totalMarks, setTotalMarks] = useState(editing?.totalMarks ?? 100);
  const [marksObtained, setMarksObtained] = useState(editing?.marksObtained ?? 50);

  return (
    <Dialog open={open} onClose={onClose} title={editing ? "Edit Mock Test" : "Add Mock Test"}>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit({ name, date, totalMarks, marksObtained });
        }}
      >
        <div>
          <Label>Title</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} required placeholder="e.g. Full Syllabus Mock 6" />
        </div>
        <div>
          <Label>Date</Label>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Total Marks</Label>
            <Input type="number" min={1} value={totalMarks} onChange={(e) => setTotalMarks(Number(e.target.value))} required />
          </div>
          <div>
            <Label>Marks Obtained</Label>
            <Input type="number" min={0} value={marksObtained} onChange={(e) => setMarksObtained(Number(e.target.value))} required />
          </div>
        </div>
        <Button type="submit" className="w-full">
          {editing ? "Save Changes" : "Add Mock Test"}
        </Button>
      </form>
    </Dialog>
  );
}
