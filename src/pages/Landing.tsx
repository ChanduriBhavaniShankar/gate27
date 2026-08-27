import { useNavigate } from "react-router-dom";
import { GraduationCap, Moon, Sun, SunMoon, Users } from "lucide-react";
import { useAppContext } from "@/context/AppContext";
import { ProfileCard } from "@/components/ProfileCard";
import { Countdown } from "@/components/Countdown";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/hooks/useTheme";
import { examDateForPaper } from "@/lib/calculations";

export default function Landing() {
  const { state } = useAppContext();
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();

  const ThemeIcon = theme === "light" ? Sun : theme === "dark" ? Moon : SunMoon;

  return (
    <div className="min-h-screen bg-background">
      <header className="flex items-center justify-between px-6 py-5 sm:px-10">
        <div className="flex items-center gap-2">
          <GraduationCap className="h-6 w-6 text-primary" />
          <span className="text-sm font-semibold">GATE Tracker</span>
        </div>
        <Button
          variant="outline"
          size="icon"
          onClick={() => setTheme(theme === "light" ? "dark" : theme === "dark" ? "system" : "light")}
          aria-label="Toggle theme"
        >
          <ThemeIcon className="h-4 w-4" />
        </Button>
      </header>

      <main className="mx-auto max-w-6xl px-6 pb-20 pt-6 sm:px-10">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">GATE 2027 — Study Tracker</h1>
          <p className="mt-3 text-base text-muted-foreground sm:text-lg">
            Three friends. One goal. One tracker.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-6">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">DA Paper</p>
              <Countdown examDate={state.settings.examDateDA} />
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">CS Paper</p>
              <Countdown examDate={state.settings.examDateCS} />
            </div>
          </div>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Object.values(state.users).map((u) => (
            <ProfileCard key={u.profile.id} data={u} examDate={examDateForPaper(state.settings, u.profile.paper)} />
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <Button size="lg" className="gap-2" onClick={() => navigate("/friends")}>
            <Users className="h-4 w-4" />
            Compare All
          </Button>
        </div>
      </main>
    </div>
  );
}
