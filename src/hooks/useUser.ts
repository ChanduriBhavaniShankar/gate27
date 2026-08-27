import { useMemo } from "react";
import { useAppContext } from "@/context/AppContext";
import { getSyllabusForPaper } from "@/data/syllabus";
import type { CheckInEntry, Goals, MockTest, Task, TopicProgress, UserId, UserProfile } from "@/types";
import { format } from "date-fns";
import { activeCheckIn } from "@/lib/calculations";

function newId(prefix: string) {
  return `${prefix}-${crypto.randomUUID()}`;
}

function defaultTopicProgress(topicId: string, subjectId: string): TopicProgress {
  return {
    topicId,
    subjectId,
    status: "not-started",
    completedDate: null,
    subtopics: {},
  };
}

export function useUser(userId: UserId) {
  const { state, updateUser } = useAppContext();
  const data = state.users[userId];
  const syllabus = useMemo(() => getSyllabusForPaper(data.profile.paper), [data.profile.paper]);

  const actions = useMemo(
    () => ({
      // Profile / settings
      updateProfile(patch: Partial<UserProfile>) {
        updateUser(userId, (d) => ({ ...d, profile: { ...d.profile, ...patch } }));
      },
      updateGoals(patch: Partial<Goals>) {
        updateUser(userId, (d) => ({ ...d, goals: { ...d.goals, ...patch } }));
      },

      // Subject / topic progress — checking a topic marks it Completed and
      // stamps today's date; unchecking clears it back to Not Started.
      setTopicProgress(subjectId: string, topicId: string, patch: Partial<TopicProgress>) {
        updateUser(userId, (d) => {
          const existing = d.subjectProgress[topicId] ?? defaultTopicProgress(topicId, subjectId);
          const next: TopicProgress = { ...existing, ...patch };

          if (patch.status) {
            const isCompleted = patch.status === "completed";
            next.completedDate = isCompleted ? (existing.completedDate ?? format(new Date(), "yyyy-MM-dd")) : null;
          }

          return { ...d, subjectProgress: { ...d.subjectProgress, [topicId]: next } };
        });
      },

      // Tasks
      addTask(task: Omit<Task, "id" | "createdAt" | "completedAt">) {
        updateUser(userId, (d) => ({
          ...d,
          tasks: [
            ...d.tasks,
            { ...task, id: newId("task"), createdAt: new Date().toISOString(), completedAt: null },
          ],
        }));
      },
      updateTask(id: string, patch: Partial<Task>) {
        updateUser(userId, (d) => ({
          ...d,
          tasks: d.tasks.map((t) =>
            t.id === id
              ? {
                  ...t,
                  ...patch,
                  completedAt:
                    patch.status === "completed"
                      ? new Date().toISOString()
                      : patch.status
                        ? null
                        : t.completedAt,
                }
              : t,
          ),
        }));
      },
      deleteTask(id: string) {
        updateUser(userId, (d) => ({ ...d, tasks: d.tasks.filter((t) => t.id !== id) }));
      },

      // Daily check-in / check-out
      checkIn() {
        updateUser(userId, (d) => {
          if (activeCheckIn(d.checkIns)) return d; // already checked in
          const now = new Date();
          return {
            ...d,
            checkIns: [
              ...d.checkIns,
              { id: newId("checkin"), date: format(now, "yyyy-MM-dd"), checkInAt: now.toISOString(), checkOutAt: null },
            ],
          };
        });
      },
      checkOut() {
        updateUser(userId, (d) => {
          const open = activeCheckIn(d.checkIns);
          if (!open) return d;
          const now = new Date().toISOString();
          return { ...d, checkIns: d.checkIns.map((c) => (c.id === open.id ? { ...c, checkOutAt: now } : c)) };
        });
      },
      // Corrects a forgotten check-out or a wrong time after the fact.
      updateCheckIn(id: string, patch: Partial<Pick<CheckInEntry, "date" | "checkInAt" | "checkOutAt">>) {
        updateUser(userId, (d) => ({
          ...d,
          checkIns: d.checkIns.map((c) => (c.id === id ? { ...c, ...patch } : c)),
        }));
      },
      deleteCheckIn(id: string) {
        updateUser(userId, (d) => ({ ...d, checkIns: d.checkIns.filter((c) => c.id !== id) }));
      },

      // Mock tests
      addMock(mock: Omit<MockTest, "id">) {
        updateUser(userId, (d) => ({ ...d, mocks: [...d.mocks, { ...mock, id: newId("mock") }] }));
      },
      updateMock(id: string, patch: Partial<MockTest>) {
        updateUser(userId, (d) => ({ ...d, mocks: d.mocks.map((m) => (m.id === id ? { ...m, ...patch } : m)) }));
      },
      deleteMock(id: string) {
        updateUser(userId, (d) => ({ ...d, mocks: d.mocks.filter((m) => m.id !== id) }));
      },
    }),
    [userId, updateUser],
  );

  return { data, syllabus, actions };
}
