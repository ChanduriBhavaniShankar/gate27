import {
  differenceInCalendarDays,
  eachDayOfInterval,
  format,
  isWithinInterval,
  parseISO,
  startOfWeek,
  endOfWeek,
  subDays,
} from "date-fns";
import type {
  AppSettings,
  CheckInEntry,
  ComparisonMetrics,
  GatePaper,
  MockTest,
  SubjectProgressMap,
  SubjectProgressSummary,
  SyllabusConfig,
  Task,
  UserData,
} from "@/types";

// ── Date helpers ────────────────────────────────────────────────────────

export function todayIso(): string {
  return format(new Date(), "yyyy-MM-dd");
}

export function daysRemaining(examDateIso: string): number {
  return Math.max(0, differenceInCalendarDays(parseISO(examDateIso), new Date()));
}

// GATE DA and GATE CS are held on different days — look up the date that
// applies to a given paper rather than assuming one shared exam date.
export function examDateForPaper(settings: AppSettings, paper: GatePaper): string {
  return paper === "DA" ? settings.examDateDA : settings.examDateCS;
}

export function countdownParts(examDateIso: string) {
  const target = parseISO(examDateIso).getTime();
  const now = Date.now();
  const diff = Math.max(0, target - now);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  return { days, hours, minutes };
}

// ── Syllabus completion ─────────────────────────────────────────────────

export function computeSubjectSummaries(
  syllabus: SyllabusConfig,
  progress: SubjectProgressMap,
): SubjectProgressSummary[] {
  return syllabus.map((subject) => {
    const topicIds = subject.topics.map((t) => t.id);
    const totalTopics = topicIds.length;
    const completedTopics = topicIds.filter((id) => progress[id]?.status === "completed").length;
    return {
      subjectId: subject.id,
      subjectName: subject.name,
      totalTopics,
      completedTopics,
      notStartedTopics: totalTopics - completedTopics,
      completionPct: totalTopics === 0 ? 0 : Math.round((completedTopics / totalTopics) * 100),
    };
  });
}

export function computeOverallCompletion(summaries: SubjectProgressSummary[]): number {
  const total = summaries.reduce((s, x) => s + x.totalTopics, 0);
  const completed = summaries.reduce((s, x) => s + x.completedTopics, 0);
  return total === 0 ? 0 : Math.round((completed / total) * 100);
}

// ── Activity tracking (replaces explicit study-session logging) ─────────
// A "study day" is any day the user checked off a topic, completed a task,
// logged a mock test, or checked in. Streaks/consistency are derived from
// these dates instead of manually-logged session times.

export function getActivityDates(data: UserData): string[] {
  const dates: string[] = [];
  for (const p of Object.values(data.subjectProgress)) {
    if (p.completedDate) dates.push(p.completedDate);
  }
  for (const t of data.tasks) {
    if (t.completedAt) dates.push(t.completedAt.slice(0, 10));
  }
  for (const m of data.mocks) {
    if (m.date) dates.push(m.date);
  }
  for (const c of data.checkIns) {
    dates.push(c.date);
  }
  return dates;
}

export function activityCountByDate(dates: string[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const d of dates) map.set(d, (map.get(d) ?? 0) + 1);
  return map;
}

// ── Check-in / check-out (daily time spent) ──────────────────────────────

export function activeCheckIn(checkIns: CheckInEntry[]): CheckInEntry | null {
  return checkIns.find((c) => c.checkOutAt === null) ?? null;
}

// Minutes spent on a given date, counting any still-open check-in as
// running until now (so a live "checked in for Xh Ym" display works).
export function checkInMinutesForDate(checkIns: CheckInEntry[], dateIso: string): number {
  const now = Date.now();
  return checkIns
    .filter((c) => c.date === dateIso)
    .reduce((sum, c) => {
      const start = new Date(c.checkInAt).getTime();
      const end = c.checkOutAt ? new Date(c.checkOutAt).getTime() : now;
      return sum + Math.max(0, (end - start) / 60000);
    }, 0);
}

export function todayCheckInMinutes(checkIns: CheckInEntry[]): number {
  return checkInMinutesForDate(checkIns, todayIso());
}

export function weeklyCheckInMinutes(checkIns: CheckInEntry[]): number {
  const weekInterval = { start: startOfWeek(new Date(), { weekStartsOn: 1 }), end: endOfWeek(new Date(), { weekStartsOn: 1 }) };
  const days = new Set(checkIns.filter((c) => isWithinInterval(parseISO(c.date), weekInterval)).map((c) => c.date));
  let total = 0;
  for (const d of days) total += checkInMinutesForDate(checkIns, d);
  return total;
}

// Minutes spent per day over the trailing `days` window (including today),
// for the Daily Tracker's history chart.
export function dailyCheckInMinutesSeries(checkIns: CheckInEntry[], days: number): { date: string; minutes: number }[] {
  const end = new Date();
  const start = subDays(end, days - 1);
  return eachDayOfInterval({ start, end }).map((d) => {
    const dateStr = format(d, "yyyy-MM-dd");
    return { date: dateStr, minutes: round1(checkInMinutesForDate(checkIns, dateStr)) };
  });
}

// Average minutes/day across days that actually had any check-in time, over
// the trailing `days` window — a more honest "average" than dividing by the
// whole window when most days have nothing logged yet.
export function averageCheckInMinutesPerActiveDay(checkIns: CheckInEntry[], days: number): number {
  const series = dailyCheckInMinutesSeries(checkIns, days).filter((d) => d.minutes > 0);
  if (series.length === 0) return 0;
  return round1(series.reduce((s, d) => s + d.minutes, 0) / series.length);
}

// ── Study streaks ───────────────────────────────────────────────────────

export function computeStreaks(activityDates: string[]): { current: number; longest: number } {
  if (activityDates.length === 0) return { current: 0, longest: 0 };

  const days = Array.from(new Set(activityDates)).sort();
  const daySet = new Set(days);

  let longest = 0;
  let running = 0;
  let prevDate: Date | null = null;
  for (const d of days) {
    const cur = parseISO(d);
    if (prevDate && differenceInCalendarDays(cur, prevDate) === 1) {
      running += 1;
    } else {
      running = 1;
    }
    longest = Math.max(longest, running);
    prevDate = cur;
  }

  let current = 0;
  let cursor = new Date();
  if (!daySet.has(format(cursor, "yyyy-MM-dd"))) {
    cursor = subDays(cursor, 1);
  }
  while (daySet.has(format(cursor, "yyyy-MM-dd"))) {
    current += 1;
    cursor = subDays(cursor, 1);
  }

  return { current, longest };
}

// ── Consistency score ───────────────────────────────────────────────────

// Ratio of active days to days-elapsed over the last N days, 0-100.
export function consistencyScore(activityDates: string[], windowDays = 30): number {
  const end = new Date();
  const start = subDays(end, windowDays - 1);
  const activeDays = new Set(
    activityDates.filter((d) => isWithinInterval(parseISO(d), { start, end })),
  );
  return Math.round((activeDays.size / windowDays) * 100);
}

// ── Goals ───────────────────────────────────────────────────────────────

export function goalProgress(current: number, target: number): number {
  if (target <= 0) return 0;
  return Math.min(100, Math.round((current / target) * 100));
}

export function weeklyTopicsCount(progress: SubjectProgressMap): number {
  const weekInterval = { start: startOfWeek(new Date(), { weekStartsOn: 1 }), end: endOfWeek(new Date(), { weekStartsOn: 1 }) };
  return Object.values(progress).filter(
    (p) => p.status === "completed" && p.completedDate && isWithinInterval(parseISO(p.completedDate), weekInterval),
  ).length;
}

export function weeklyMockCount(mocks: MockTest[]): number {
  const weekInterval = { start: startOfWeek(new Date(), { weekStartsOn: 1 }), end: endOfWeek(new Date(), { weekStartsOn: 1 }) };
  return mocks.filter((m) => isWithinInterval(parseISO(m.date), weekInterval)).length;
}

// ── Mock tests ──────────────────────────────────────────────────────────

export function mockScorePct(mock: MockTest): number {
  return mock.totalMarks === 0 ? 0 : round1((mock.marksObtained / mock.totalMarks) * 100);
}

export function bestMockScorePct(mocks: MockTest[]): number {
  if (mocks.length === 0) return 0;
  return Math.max(...mocks.map(mockScorePct));
}

export function latestMockScorePct(mocks: MockTest[]): number {
  if (mocks.length === 0) return 0;
  const sorted = [...mocks].sort((a, b) => a.date.localeCompare(b.date));
  return mockScorePct(sorted[sorted.length - 1]);
}

export function improvementPct(mocks: MockTest[]): number {
  if (mocks.length < 2) return 0;
  const sorted = [...mocks].sort((a, b) => a.date.localeCompare(b.date));
  const mid = Math.floor(sorted.length / 2);
  const firstHalf = sorted.slice(0, mid || 1);
  const secondHalf = sorted.slice(mid || 1);
  const avg = (arr: MockTest[]) => arr.reduce((s, m) => s + mockScorePct(m), 0) / arr.length;
  const firstAvg = avg(firstHalf);
  const secondAvg = avg(secondHalf.length ? secondHalf : firstHalf);
  if (firstAvg === 0) return 0;
  return round1(((secondAvg - firstAvg) / firstAvg) * 100);
}

// ── Tasks ───────────────────────────────────────────────────────────────

export function todaysTasks(tasks: Task[]): Task[] {
  const today = todayIso();
  return tasks.filter((t) => t.dueDate === today && t.status !== "completed");
}

export function overdueTasks(tasks: Task[]): Task[] {
  const today = todayIso();
  return tasks.filter((t) => t.dueDate < today && t.status !== "completed");
}

// ── Leaderboard ranking (supports ties) ─────────────────────────────────

export interface RankedEntry<T> {
  item: T;
  value: number;
  rank: number; // 1-based, ties share a rank
}

export function rankByMetric<T>(items: T[], getValue: (item: T) => number): RankedEntry<T>[] {
  const sorted = [...items].sort((a, b) => getValue(b) - getValue(a));
  const ranked: RankedEntry<T>[] = [];
  let lastValue: number | null = null;
  let lastRank = 0;
  sorted.forEach((item, idx) => {
    const value = getValue(item);
    const rank = value === lastValue ? lastRank : idx + 1;
    ranked.push({ item, value, rank });
    lastValue = value;
    lastRank = rank;
  });
  return ranked;
}

// ── Comparison metrics (used by friends/leaderboard dashboards) ─────────

export function buildComparisonMetrics(
  userData: UserData,
  syllabus: SyllabusConfig,
): ComparisonMetrics {
  const summaries = computeSubjectSummaries(syllabus, userData.subjectProgress);
  const activityDates = getActivityDates(userData);
  const streaks = computeStreaks(activityDates);

  return {
    userId: userData.profile.id,
    name: userData.profile.name,
    paper: userData.profile.paper,
    overallCompletionPct: computeOverallCompletion(summaries),
    completedTopics: summaries.reduce((s, x) => s + x.completedTopics, 0),
    mockCount: userData.mocks.length,
    bestMockScorePct: bestMockScorePct(userData.mocks),
    latestMockScorePct: latestMockScorePct(userData.mocks),
    currentStreak: streaks.current,
    longestStreak: streaks.longest,
    improvementPct: improvementPct(userData.mocks),
    consistencyScore: consistencyScore(activityDates),
  };
}

// ── Misc ────────────────────────────────────────────────────────────────

export function round1(n: number): number {
  return Math.round(n * 10) / 10;
}
