// ─────────────────────────────────────────────────────────────────────────
// Core domain types for the GATE Study Tracker.
// Kept storage-agnostic so the persistence layer (lib/storage.ts) can be
// swapped from LocalStorage to a real backend without touching these shapes.
// ─────────────────────────────────────────────────────────────────────────

export type GatePaper = "DA" | "CS";

export type UserId = "venky" | "shankar" | "ramu";

export type TopicStatus = "not-started" | "completed";

export type Priority = "low" | "medium" | "high";

export type TaskStatus = "todo" | "in-progress" | "completed";

export type Theme = "light" | "dark" | "system";

// ── Static syllabus configuration (immutable, versioned in code) ──────────

export interface SyllabusSubtopicDef {
  id: string;
  name: string;
}

export interface SyllabusTopicDef {
  id: string;
  name: string;
  subtopics?: SyllabusSubtopicDef[];
}

export interface SyllabusSubjectDef {
  id: string;
  name: string;
  topics: SyllabusTopicDef[];
}

export type SyllabusConfig = SyllabusSubjectDef[];

// ── Per-user mutable progress against the static syllabus ─────────────────

export interface SubtopicProgress {
  subtopicId: string;
  status: TopicStatus;
}

export interface TopicProgress {
  topicId: string;
  subjectId: string;
  status: TopicStatus;
  completedDate: string | null; // ISO date, set when checked off
  subtopics: Record<string, SubtopicProgress>;
}

export type SubjectProgressMap = Record<string, TopicProgress>; // keyed by topicId

// ── Tasks / Todos ───────────────────────────────────────────────────────
// Free-text subject/category instead of a syllabus-bound dropdown — tasks
// aren't required to map onto a syllabus topic.

export interface Task {
  id: string;
  name: string;
  subject: string; // free text, e.g. "Linear Algebra" — "" means General
  dueDate: string; // ISO date
  priority: Priority;
  estimatedMinutes: number;
  status: TaskStatus;
  createdAt: string; // ISO datetime
  completedAt: string | null; // ISO datetime
}

// ── Daily check-in / check-out (replaces manual session time-logging) ───

export interface CheckInEntry {
  id: string;
  date: string; // ISO date this entry belongs to (the check-in's local day)
  checkInAt: string; // ISO datetime
  checkOutAt: string | null; // ISO datetime, null while still checked in
}

// ── Mock tests (kept intentionally minimal: title + marks) ─────────────

export interface MockTest {
  id: string;
  name: string;
  date: string; // ISO date
  totalMarks: number;
  marksObtained: number;
}

// ── Goals ───────────────────────────────────────────────────────────────

export interface Goals {
  topicsWeekly: number;
  mockWeekly: number;
}

// ── User profile & aggregate data ──────────────────────────────────────

export interface UserProfile {
  id: UserId;
  name: string;
  paper: GatePaper;
  paperLabel: string;
  examYear: number;
  avatarColor: string; // tailwind-friendly accent token
}

export interface UserData {
  profile: UserProfile;
  goals: Goals;
  subjectProgress: SubjectProgressMap;
  tasks: Task[];
  mocks: MockTest[];
  checkIns: CheckInEntry[];
}

// Shared across all three friends via the backend — deliberately does not
// include `theme`, which is a personal, per-browser preference (see
// hooks/useTheme.ts) rather than tracked/synced app data.
//
// Exam dates are per-paper (not per-friend, not one global date) since GATE
// DA and GATE CS are held on different days — every DA candidate shares one
// date, every CS candidate shares the other.
//
// `passwordHash` backs the single shared app-wide password (see lib/auth.ts)
// — everyone unlocks the app with the same password, stored hashed here so
// it's the same across every device, not per-browser.
export interface AppSettings {
  examDateDA: string; // ISO date
  examDateCS: string; // ISO date
  passwordHash: string | null;
}

export interface AppState {
  settings: AppSettings;
  users: Record<UserId, UserData>;
}

// ── Derived / computed view models (produced by lib/calculations.ts) ────

export interface SubjectProgressSummary {
  subjectId: string;
  subjectName: string;
  totalTopics: number;
  completedTopics: number;
  notStartedTopics: number;
  completionPct: number;
}

export interface ComparisonMetrics {
  userId: UserId;
  name: string;
  paper: GatePaper;
  overallCompletionPct: number;
  completedTopics: number;
  mockCount: number;
  bestMockScorePct: number;
  latestMockScorePct: number;
  currentStreak: number;
  longestStreak: number;
  improvementPct: number; // trend of mock scores, first-half vs second-half
  consistencyScore: number; // 0-100
}
