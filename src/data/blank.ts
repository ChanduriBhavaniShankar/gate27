import type { AppState, UserData, UserId, GatePaper } from "@/types";

// A genuinely empty starting state — no demo/seed data. Used as the default
// for first-time loads and for "Clear All Data" in Settings, so the tracker
// starts as a real blank slate rather than pre-filled sample progress.

interface BlankProfile {
  id: UserId;
  name: string;
  paper: GatePaper;
  paperLabel: string;
  avatarColor: string;
  examYear: number;
}

const BLANK_PROFILES: BlankProfile[] = [
  { id: "venky", name: "Venky", paper: "DA", paperLabel: "Data Science & Artificial Intelligence", avatarColor: "chart-1", examYear: 2027 },
  { id: "shankar", name: "Shankar", paper: "CS", paperLabel: "Computer Science & Information Technology", avatarColor: "chart-2", examYear: 2027 },
  { id: "ramu", name: "Ramu", paper: "CS", paperLabel: "Computer Science & Information Technology", avatarColor: "chart-4", examYear: 2027 },
];

function buildBlankUserData(profile: BlankProfile): UserData {
  return {
    profile: {
      id: profile.id,
      name: profile.name,
      paper: profile.paper,
      paperLabel: profile.paperLabel,
      examYear: profile.examYear,
      avatarColor: profile.avatarColor,
    },
    goals: { topicsWeekly: 0, mockWeekly: 0 },
    subjectProgress: {},
    tasks: [],
    mocks: [],
    checkIns: [],
  };
}

export function buildBlankState(): AppState {
  const examDate = `${new Date().getFullYear() < 2027 ? 2027 : new Date().getFullYear() + 1}-02-08`;

  const users = {} as Record<UserId, UserData>;
  for (const profile of BLANK_PROFILES) {
    users[profile.id] = buildBlankUserData(profile);
  }

  return {
    settings: { examDateDA: examDate, examDateCS: examDate, passwordHash: null },
    users,
  };
}
