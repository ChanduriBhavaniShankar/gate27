import { format, subDays } from "date-fns";
import type {
  AppState,
  CheckInEntry,
  MockTest,
  Priority,
  SubjectProgressMap,
  SyllabusConfig,
  Task,
  UserData,
  UserId,
} from "@/types";
import { getSyllabusForPaper } from "@/data/syllabus";

// Deterministic PRNG (mulberry32) so seed data is stable across resets.
function makeRng(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const uid = (() => {
  let counter = 0;
  return (prefix: string) => `${prefix}-seed-${(counter++).toString(36)}`;
})();

const PRIORITIES: Priority[] = ["low", "medium", "high"];

interface SeedProfile {
  completionRatio: number; // 0-1 target overall completion
  consistency: number; // 0-1 probability a given recent day was "active"
  mockBaseScore: number; // 0-100 starting mock %
  mockGrowth: number; // % improvement across mocks
  activityWindowDays: number; // how many days back to spread activity over
  rngSeed: number;
}

// A pool of recent dates, weighted so the last few days are very likely to
// be included — gives seeded profiles a believable streak, not just random
// scatter with nothing recent.
function buildActiveDayPool(profile: SeedProfile, rng: () => number): string[] {
  const pool: string[] = [];
  for (let d = profile.activityWindowDays; d >= 0; d--) {
    const recencyBoost = d <= 2 ? 0.97 : d <= 7 ? 0.15 : 0;
    const chance = Math.min(0.97, profile.consistency + recencyBoost);
    if (rng() < chance) pool.push(format(subDays(new Date(), d), "yyyy-MM-dd"));
  }
  return pool.length > 0 ? pool : [format(new Date(), "yyyy-MM-dd")];
}

function buildSubjectProgress(
  syllabus: SyllabusConfig,
  profile: SeedProfile,
  activeDays: string[],
  rng: () => number,
): SubjectProgressMap {
  const progress: SubjectProgressMap = {};
  const allTopics = syllabus.flatMap((s) => s.topics.map((t) => ({ subjectId: s.id, topicId: t.id })));

  allTopics.forEach(({ subjectId, topicId }, idx) => {
    const positionRatio = idx / allTopics.length;
    const completed = positionRatio < profile.completionRatio;

    progress[topicId] = {
      topicId,
      subjectId,
      status: completed ? "completed" : "not-started",
      completedDate: completed ? activeDays[Math.floor(rng() * activeDays.length)] : null,
      subtopics: {},
    };
  });

  return progress;
}

function buildTasks(syllabus: SyllabusConfig, rng: () => number): Task[] {
  const tasks: Task[] = [];
  const subjects = syllabus.slice(0, 6);
  const offsets = [-4, -2, -1, 0, 0, 1, 2, 3, 5, 7];
  offsets.forEach((offset, idx) => {
    const subject = subjects[idx % subjects.length];
    const topic = subject.topics[idx % subject.topics.length];
    const dueDate = format(subDays(new Date(), -offset), "yyyy-MM-dd");
    const isPast = offset < 0;
    const completed = isPast && rng() < 0.55;
    tasks.push({
      id: uid("task"),
      name: `Revise ${topic.name}`,
      subject: subject.name,
      dueDate,
      priority: PRIORITIES[Math.floor(rng() * PRIORITIES.length)],
      estimatedMinutes: [30, 45, 60, 90][Math.floor(rng() * 4)],
      status: completed ? "completed" : isPast ? "todo" : rng() < 0.3 ? "in-progress" : "todo",
      createdAt: format(subDays(new Date(), Math.abs(offset) + 2), "yyyy-MM-dd'T'09:00:00"),
      completedAt: completed ? dueDate + "T20:00:00" : null,
    });
  });
  return tasks;
}

function buildMocks(profile: SeedProfile, rng: () => number): MockTest[] {
  const mocks: MockTest[] = [];
  const count = 6 + Math.floor(rng() * 3);
  for (let i = 0; i < count; i++) {
    const progressRatio = i / (count - 1 || 1);
    const scorePct = Math.min(
      95,
      Math.max(15, profile.mockBaseScore + progressRatio * profile.mockGrowth + (rng() - 0.5) * 6),
    );
    const totalMarks = 100;
    const marksObtained = Math.round((scorePct / 100) * totalMarks);
    mocks.push({
      id: uid("mock"),
      name: `Full Syllabus Mock ${i + 1}`,
      date: format(subDays(new Date(), (count - i) * 9), "yyyy-MM-dd"),
      totalMarks,
      marksObtained,
    });
  }
  return mocks;
}

// One check-in/check-out pair per active day, with a believable duration —
// mirrors how the real check-in/check-out feature accumulates daily time.
function buildCheckIns(activeDays: string[], rng: () => number): CheckInEntry[] {
  return activeDays.map((date, i) => {
    const startHour = 6 + Math.floor(rng() * 13);
    const startMinute = Math.floor(rng() * 60);
    const durationMinutes = Math.round(45 + rng() * 180);
    const checkInAt = new Date(`${date}T${String(startHour).padStart(2, "0")}:${String(startMinute).padStart(2, "0")}:00`);
    const checkOutAt = new Date(checkInAt.getTime() + durationMinutes * 60000);
    return {
      id: uid(`checkin-${i}`),
      date,
      checkInAt: checkInAt.toISOString(),
      checkOutAt: checkOutAt.toISOString(),
    };
  });
}

function buildUserData(
  id: UserId,
  name: string,
  paper: "DA" | "CS",
  paperLabel: string,
  avatarColor: string,
  examYear: number,
  profile: SeedProfile,
): UserData {
  const rng = makeRng(profile.rngSeed);
  const syllabus = getSyllabusForPaper(paper);
  const activeDays = buildActiveDayPool(profile, rng);
  const subjectProgress = buildSubjectProgress(syllabus, profile, activeDays, rng);
  const tasks = buildTasks(syllabus, rng);
  const mocks = buildMocks(profile, rng);
  const checkIns = buildCheckIns(activeDays, rng);

  return {
    profile: { id, name, paper, paperLabel, examYear, avatarColor },
    goals: { topicsWeekly: 10, mockWeekly: 2 },
    subjectProgress,
    tasks,
    mocks,
    checkIns,
  };
}

export function buildSeedState(): AppState {
  const examDate = `${new Date().getFullYear() < 2027 ? 2027 : new Date().getFullYear() + 1}-02-08`;

  const venky = buildUserData("venky", "Venky", "DA", "Data Science & Artificial Intelligence", "chart-1", 2027, {
    completionRatio: 0.58,
    consistency: 0.6,
    mockBaseScore: 38,
    mockGrowth: 30,
    activityWindowDays: 60,
    rngSeed: 11,
  });

  const shankar = buildUserData("shankar", "Shankar", "CS", "Computer Science & Information Technology", "chart-2", 2027, {
    completionRatio: 0.71,
    consistency: 0.78,
    mockBaseScore: 48,
    mockGrowth: 28,
    activityWindowDays: 60,
    rngSeed: 42,
  });

  const ramu = buildUserData("ramu", "Ramu", "CS", "Computer Science & Information Technology", "chart-4", 2027, {
    completionRatio: 0.4,
    consistency: 0.4,
    mockBaseScore: 30,
    mockGrowth: 22,
    activityWindowDays: 60,
    rngSeed: 77,
  });

  return {
    settings: { examDateDA: examDate, examDateCS: examDate, passwordHash: null },
    users: { venky, shankar, ramu },
  };
}
