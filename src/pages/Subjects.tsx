import { useState } from "react";
import { useParams } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import type { UserId } from "@/types";
import { useUser } from "@/hooks/useUser";
import { useIdentity } from "@/hooks/useIdentity";
import { computeOverallCompletion, computeSubjectSummaries } from "@/lib/calculations";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { TopicRow } from "@/components/subjects/TopicRow";
import { ReadOnlyBanner } from "@/components/ReadOnlyBanner";
import { cn } from "@/lib/utils";

export default function Subjects() {
  const { userId } = useParams<{ userId: UserId }>();
  const { data, syllabus, actions } = useUser(userId as UserId);
  const { isOwner } = useIdentity();
  const editable = isOwner(userId as UserId);
  const [openSubject, setOpenSubject] = useState<string | null>(syllabus[0]?.id ?? null);

  const summaries = computeSubjectSummaries(syllabus, data.subjectProgress);
  const summaryMap = new Map(summaries.map((s) => [s.subjectId, s]));
  const overall = computeOverallCompletion(summaries);
  const totalTopics = syllabus.reduce((s, x) => s + x.topics.length, 0);
  const completedTopics = summaries.reduce((s, x) => s + x.completedTopics, 0);

  return (
    <div className="space-y-4">
      {!editable && <ReadOnlyBanner userId={userId as UserId} name={data.profile.name} />}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Syllabus</h2>
          <p className="text-sm text-muted-foreground">
            Official {data.profile.paperLabel} syllabus — {syllabus.length} sections · {totalTopics} topics. Check off a topic as you complete it.
          </p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold tabular-nums">{overall}%</p>
          <p className="text-xs text-muted-foreground">
            {completedTopics}/{totalTopics} topics done
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {syllabus.map((subject) => {
          const summary = summaryMap.get(subject.id)!;
          const isOpen = openSubject === subject.id;
          return (
            <Card key={subject.id}>
              <button
                className="flex w-full items-center gap-4 p-4 text-left"
                onClick={() => setOpenSubject(isOpen ? null : subject.id)}
              >
                <ChevronDown className={cn("h-4 w-4 shrink-0 text-muted-foreground transition-transform", isOpen && "rotate-180")} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold">{subject.name}</p>
                    <span className="shrink-0 text-xs font-medium text-muted-foreground">
                      {summary.completedTopics}/{summary.totalTopics} · {summary.completionPct}%
                    </span>
                  </div>
                  <Progress value={summary.completionPct} className="mt-2" />
                </div>
              </button>
              {isOpen && (
                <CardContent className="space-y-2 border-t border-border pt-4">
                  {subject.topics.map((topic) => (
                    <TopicRow
                      key={topic.id}
                      topic={topic}
                      progress={data.subjectProgress[topic.id]}
                      readOnly={!editable}
                      onChange={(patch) => actions.setTopicProgress(subject.id, topic.id, patch)}
                    />
                  ))}
                </CardContent>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
