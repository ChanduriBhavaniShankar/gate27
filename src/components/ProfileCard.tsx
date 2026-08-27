import { useNavigate } from "react-router-dom";
import { ArrowRight, BookOpen, CalendarClock, FlaskConical, Trophy } from "lucide-react";
import type { UserData } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  computeOverallCompletion,
  computeSubjectSummaries,
  daysRemaining,
  latestMockScorePct,
} from "@/lib/calculations";
import { getSyllabusForPaper } from "@/data/syllabus";
import { cn } from "@/lib/utils";

export function ProfileCard({ data, examDate }: { data: UserData; examDate: string }) {
  const navigate = useNavigate();

  const syllabus = getSyllabusForPaper(data.profile.paper);
  const summaries = computeSubjectSummaries(syllabus, data.subjectProgress);
  const completion = computeOverallCompletion(summaries);
  const completedTopics = summaries.reduce((s, x) => s + x.completedTopics, 0);
  const latestMock = latestMockScorePct(data.mocks);
  const remaining = daysRemaining(examDate);

  return (
    <Card
      className={cn("group cursor-pointer text-left transition-all hover:-translate-y-1 hover:shadow-lg")}
      onClick={() => navigate(`/${data.profile.id}/dashboard`)}
    >
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <div
              className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-current/10 text-lg font-bold"
              style={{ color: `var(--${data.profile.avatarColor})` }}
            >
              {data.profile.name.charAt(0)}
            </div>
            <h3 className="text-lg font-semibold">{data.profile.name}</h3>
            <p className="text-xs text-muted-foreground">{data.profile.paperLabel}</p>
          </div>
          <span
            className="rounded-full px-2.5 py-1 text-xs font-semibold"
            style={{ backgroundColor: `color-mix(in oklch, var(--${data.profile.avatarColor}) 15%, transparent)`, color: `var(--${data.profile.avatarColor})` }}
          >
            {data.profile.paper}
          </span>
        </div>

        <div className="mt-5 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Syllabus progress</span>
            <span className="font-medium">{completion}%</span>
          </div>
          <Progress value={completion} />
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <MiniStat icon={CalendarClock} label="Days left" value={`${remaining}`} />
          <MiniStat icon={BookOpen} label="Topics done" value={`${completedTopics}`} />
          <MiniStat icon={FlaskConical} label="Mocks" value={`${data.mocks.length}`} />
          <MiniStat icon={Trophy} label="Latest mock" value={`${latestMock}%`} />
        </div>

        <div className="mt-5 flex items-center justify-end text-sm font-medium text-primary opacity-70 transition-opacity group-hover:opacity-100">
          Open dashboard <ArrowRight className="ml-1 h-3.5 w-3.5" />
        </div>
      </CardContent>
    </Card>
  );
}

function MiniStat({ icon: Icon, label, value }: { icon: typeof BookOpen; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2 rounded-lg bg-muted/60 px-2.5 py-2">
      <Icon className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold leading-none">{value}</p>
        <p className="truncate text-[10px] text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}
