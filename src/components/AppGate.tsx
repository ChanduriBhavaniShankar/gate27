import { useState, type FormEvent, type ReactNode } from "react";
import { GraduationCap } from "lucide-react";
import { useAppContext } from "@/context/AppContext";
import { useAppUnlock } from "@/hooks/useAppUnlock";
import { useIdentity } from "@/hooks/useIdentity";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";

function GateShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex items-center justify-center gap-2">
          <GraduationCap className="h-6 w-6 text-primary" />
          <span className="text-sm font-semibold">GATE Tracker</span>
        </div>
        {children}
      </div>
    </div>
  );
}

function PasswordGate() {
  const { hasPasswordSet, unlock } = useAppUnlock();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!hasPasswordSet && password !== confirm) {
      setError("Passwords don't match.");
      return;
    }

    setSubmitting(true);
    const result = await unlock(password);
    setSubmitting(false);
    if (!result.ok) setError(result.error ?? "Something went wrong.");
  };

  return (
    <Card>
      <CardContent className="p-6">
        <h1 className="text-base font-semibold">
          {hasPasswordSet ? "Enter the shared password" : "Set the shared password"}
        </h1>
        <p className="mt-1 mb-5 text-xs text-muted-foreground">
          {hasPasswordSet
            ? "The same password unlocks the tracker for Venky, Shankar, and Ramu."
            : "Choose one password everyone will use to open this tracker."}
        </p>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <Label>Password</Label>
            <Input
              type="password"
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          {!hasPasswordSet && (
            <div>
              <Label>Confirm Password</Label>
              <Input
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
          )}
          {error && <p className="text-xs text-destructive">{error}</p>}
          <Button type="submit" className="w-full" disabled={submitting}>
            {hasPasswordSet ? "Unlock" : "Set Password & Continue"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function IdentityGate() {
  const { state } = useAppContext();
  const { setIdentity } = useIdentity();

  return (
    <Card>
      <CardContent className="p-6">
        <h1 className="text-base font-semibold">Who are you?</h1>
        <p className="mt-1 mb-5 text-xs text-muted-foreground">
          Remembered on this browser — you can view everyone's dashboard, but this is what lets you edit your own.
        </p>
        <div className="space-y-2">
          {Object.values(state.users).map((u) => (
            <button
              key={u.profile.id}
              onClick={() => setIdentity(u.profile.id)}
              className="flex w-full items-center gap-3 rounded-lg border border-border p-3 text-left transition-colors hover:bg-accent"
            >
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-current/10 text-sm font-bold"
                style={{ color: `var(--${u.profile.avatarColor})` }}
              >
                {u.profile.name.charAt(0)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{u.profile.name}</p>
                <p className="truncate text-xs text-muted-foreground">{u.profile.paperLabel}</p>
              </div>
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export function AppGate({ children }: { children: ReactNode }) {
  const { unlocked } = useAppUnlock();
  const { identity } = useIdentity();

  if (!unlocked) {
    return (
      <GateShell>
        <PasswordGate />
      </GateShell>
    );
  }

  if (!identity) {
    return (
      <GateShell>
        <IdentityGate />
      </GateShell>
    );
  }

  return <>{children}</>;
}
