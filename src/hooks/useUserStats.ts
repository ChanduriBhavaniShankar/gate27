import { useMemo } from "react";
import { useUser } from "@/hooks/useUser";
import type { UserId } from "@/types";
import {
  activeCheckIn,
  buildComparisonMetrics,
  computeOverallCompletion,
  computeStreaks,
  computeSubjectSummaries,
  consistencyScore,
  getActivityDates,
  overdueTasks,
  todayCheckInMinutes,
  todaysTasks,
  weeklyCheckInMinutes,
} from "@/lib/calculations";

export function useUserStats(userId: UserId) {
  const { data, syllabus, actions } = useUser(userId);

  const stats = useMemo(() => {
    const subjectSummaries = computeSubjectSummaries(syllabus, data.subjectProgress);
    const overallCompletion = computeOverallCompletion(subjectSummaries);
    const activityDates = getActivityDates(data);
    const streaks = computeStreaks(activityDates);
    const consistency = consistencyScore(activityDates);
    const comparison = buildComparisonMetrics(data, syllabus);

    return {
      subjectSummaries,
      overallCompletion,
      activityDates,
      streaks,
      consistency,
      comparison,
      todaysTasks: todaysTasks(data.tasks),
      overdueTasks: overdueTasks(data.tasks),
      openCheckIn: activeCheckIn(data.checkIns),
      todayMinutes: todayCheckInMinutes(data.checkIns),
      weeklyMinutes: weeklyCheckInMinutes(data.checkIns),
    };
  }, [data, syllabus]);

  return { data, syllabus, actions, stats };
}
