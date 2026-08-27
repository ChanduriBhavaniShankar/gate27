import type { UserData } from "@/types";
import {
  computeStreaks,
  computeSubjectSummaries,
  getActivityDates,
  goalProgress,
  improvementPct,
  weeklyTopicsCount,
} from "@/lib/calculations";
import { getSyllabusForPaper } from "@/data/syllabus";

export function buildMotivationLines(data: UserData): string[] {
  const lines: string[] = [];
  const syllabus = getSyllabusForPaper(data.profile.paper);
  const streaks = computeStreaks(getActivityDates(data));
  const summaries = computeSubjectSummaries(syllabus, data.subjectProgress);
  const weeklyTopicsPct = goalProgress(weeklyTopicsCount(data.subjectProgress), data.goals.topicsWeekly);
  const improvement = improvementPct(data.mocks);

  if (streaks.current >= 3) {
    lines.push(`${streaks.current} day streak. Keep the momentum going.`);
  } else if (streaks.current === 0 && (data.mocks.length > 0 || data.tasks.some((t) => t.completedAt))) {
    lines.push("No activity logged today yet — checking off one topic keeps your streak alive.");
  }

  if (data.goals.topicsWeekly > 0 && weeklyTopicsPct >= 100) {
    lines.push("You're ahead of your weekly topics target.");
  } else if (data.goals.topicsWeekly > 0 && weeklyTopicsPct >= 70) {
    lines.push(`You're at ${weeklyTopicsPct}% of your weekly topics goal — close to target.`);
  }

  const closestSubject = summaries
    .filter((s) => s.completionPct < 100 && s.completionPct > 0)
    .sort((a, b) => b.completionPct - a.completionPct)[0];
  if (closestSubject) {
    const remaining = closestSubject.totalTopics - closestSubject.completedTopics;
    if (remaining > 0 && remaining <= 4) {
      lines.push(`${remaining} topic${remaining === 1 ? "" : "s"} left to complete ${closestSubject.subjectName}.`);
    }
  }

  if (improvement > 5) {
    lines.push(`Your mock scores improved ${improvement}% recently.`);
  } else if (improvement < -5) {
    lines.push(`Mock scores dipped ${Math.abs(improvement)}% recently — a focused revision pass could help.`);
  }

  if (lines.length === 0) {
    lines.push("Check off your first syllabus topic to start tracking progress.");
  }

  return lines.slice(0, 4);
}
