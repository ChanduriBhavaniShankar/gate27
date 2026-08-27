import { Lock } from "lucide-react";
import type { UserId } from "@/types";
import { useIdentity } from "@/hooks/useIdentity";
import { Button } from "@/components/ui/button";

// Shown on a friend's dashboard pages when the current browser's identity
// doesn't match — data is visible but editing controls are disabled.
export function ReadOnlyBanner({ userId, name }: { userId: UserId; name: string }) {
  const { setIdentity } = useIdentity();

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-warning/30 bg-warning/10 px-4 py-2.5 text-sm">
      <span className="flex items-center gap-2 text-warning">
        <Lock className="h-4 w-4 shrink-0" />
        You're viewing {name}'s dashboard — read-only.
      </span>
      <Button size="sm" variant="outline" onClick={() => setIdentity(userId)}>
        Switch to {name}
      </Button>
    </div>
  );
}
