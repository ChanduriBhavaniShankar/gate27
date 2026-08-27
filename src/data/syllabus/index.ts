import type { GatePaper, SyllabusConfig } from "@/types";
import { DA_SYLLABUS } from "./da";
import { CS_SYLLABUS } from "./cs";

export { DA_SYLLABUS } from "./da";
export { CS_SYLLABUS } from "./cs";

const SYLLABUS_BY_PAPER: Record<GatePaper, SyllabusConfig> = {
  DA: DA_SYLLABUS,
  CS: CS_SYLLABUS,
};

export function getSyllabusForPaper(paper: GatePaper): SyllabusConfig {
  return SYLLABUS_BY_PAPER[paper];
}

export function findTopicDef(paper: GatePaper, topicId: string) {
  const syllabus = getSyllabusForPaper(paper);
  for (const subject of syllabus) {
    const topic = subject.topics.find((t) => t.id === topicId);
    if (topic) return { subject, topic };
  }
  return null;
}

export function findSubjectDef(paper: GatePaper, subjectId: string) {
  const syllabus = getSyllabusForPaper(paper);
  return syllabus.find((s) => s.id === subjectId) ?? null;
}
