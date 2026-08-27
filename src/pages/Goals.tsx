import { useState, type FormEvent } from "react";
import { useParams } from "react-router-dom";
import { CheckCircle2, FlaskConical, Target } from "lucide-react";
import type { UserId } from "@/types";
import { useUser } from "@/hooks/useUser";
import { useIdentity } from "@/hooks/useIdentity";
import { goalProgress, weeklyMockCount, weeklyTopicsCount } from "@/lib/calculations";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ReadOnlyBanner } from "@/components/ReadOnlyBanner";

export default function Goals() {
  const { userId } = useParams<{ userId: UserId }>();
  const { data, actions } = useUser(userId as UserId);
  const { isOwner } = useIdentity();
  const editable = isOwner(userId as UserId);
  const [form, setForm] = useState(data.goals);

  const topicsDone = weeklyTopicsCount(data.subjectProgress);
  const mocksDone = weeklyMockCount(data.mocks);

  const goalCards = [
    {
      key: "topicsWeekly",
      icon: Target,
      label: "Weekly Topics Goal",
      current: topicsDone,
      target: data.goals.topicsWeekly,
      unit: "topics/week",
    },
    {
      key: "mockWeekly",
      icon: FlaskConical,
      label: "Weekly Mock Goal",
      current: mocksDone,
      target: data.goals.mockWeekly,
      unit: "mocks/week",
    },
  ] as const;

  const save = (e: FormEvent) => {
    e.preventDefault();
    actions.updateGoals(form);
  };

  return (
    <div className="space-y-6">
      {!editable && <ReadOnlyBanner userId={userId as UserId} name={data.profile.name} />}
      <div>
        <h2 className="text-lg font-semibold">Goals</h2>
        <p className="text-sm text-muted-foreground">Set weekly targets and track how close you are.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {goalCards.map((g) => {
          const pct = goalProgress(g.current, g.target);
          return (
            <Card key={g.key}>
              <CardContent className="p-5">
                <div className="mb-3 flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <g.icon className="h-4 w-4" />
                  </div>
                  <p className="text-sm font-semibold">{g.label}</p>
                </div>
                <div className="mb-1.5 flex items-baseline justify-between">
                  <span className="text-2xl font-bold tabular-nums">
                    {g.current} <span className="text-sm font-normal text-muted-foreground">/ {g.target}</span>
                  </span>
                  <span className="text-sm font-medium text-muted-foreground">{pct}%</span>
                </div>
                <Progress value={pct} />
                <p className="mt-1.5 text-[11px] text-muted-foreground">{g.unit}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {editable && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4" /> Edit Targets
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={save} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Label>Topics / Week</Label>
                <Input
                  type="number"
                  min={0}
                  value={form.topicsWeekly}
                  onChange={(e) => setForm((f) => ({ ...f, topicsWeekly: Number(e.target.value) }))}
                />
              </div>
              <div>
                <Label>Mocks / Week</Label>
                <Input
                  type="number"
                  min={0}
                  value={form.mockWeekly}
                  onChange={(e) => setForm((f) => ({ ...f, mockWeekly: Number(e.target.value) }))}
                />
              </div>
              <div className="sm:col-span-2">
                <Button type="submit">Save Goals</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
