import type { SyllabusTopicDef, TopicProgress } from "@/types";
import { cn } from "@/lib/utils";

export function TopicRow({
  topic,
  progress,
  readOnly,
  onChange,
}: {
  topic: SyllabusTopicDef;
  progress: TopicProgress | undefined;
  readOnly?: boolean;
  onChange: (patch: Partial<TopicProgress>) => void;
}) {
  const done = progress?.status === "completed";
  const subtopics = topic.subtopics ?? [];

  return (
    <div className="rounded-lg border border-border">
      <label className={cn("flex items-center gap-3 p-3", readOnly ? "cursor-default" : "cursor-pointer")}>
        <input
          type="checkbox"
          checked={done}
          disabled={readOnly}
          onChange={(e) => onChange({ status: e.target.checked ? "completed" : "not-started" })}
          className="h-4 w-4 shrink-0 accent-primary disabled:cursor-not-allowed disabled:opacity-50"
        />
        <span className={cn("text-sm font-medium", done && "text-muted-foreground line-through")}>{topic.name}</span>
      </label>

      {subtopics.length > 0 && (
        <div className="space-y-1.5 border-t border-border bg-muted/30 p-3 pl-9">
          {subtopics.map((st) => {
            const subDone = progress?.subtopics[st.id]?.status === "completed";
            return (
              <label key={st.id} className={cn("flex items-center gap-2 text-xs", readOnly ? "cursor-default" : "cursor-pointer")}>
                <input
                  type="checkbox"
                  checked={subDone}
                  disabled={readOnly}
                  onChange={(e) =>
                    onChange({
                      subtopics: {
                        ...(progress?.subtopics ?? {}),
                        [st.id]: { subtopicId: st.id, status: e.target.checked ? "completed" : "not-started" },
                      },
                    })
                  }
                  className="h-3.5 w-3.5 accent-primary disabled:cursor-not-allowed disabled:opacity-50"
                />
                <span className={cn(subDone && "text-muted-foreground line-through")}>{st.name}</span>
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}
