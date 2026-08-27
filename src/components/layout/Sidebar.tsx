import { NavLink, useNavigate, useParams } from "react-router-dom";
import {
  BookOpen,
  Calendar,
  CheckSquare,
  Clock,
  FlaskConical,
  GraduationCap,
  LayoutDashboard,
  Lock,
  Settings,
  Target,
  UserCog,
  Users,
  X,
} from "lucide-react";
import { useAppContext } from "@/context/AppContext";
import { useAppUnlock } from "@/hooks/useAppUnlock";
import { useIdentity } from "@/hooks/useIdentity";
import type { UserId } from "@/types";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { to: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "daily", label: "Daily Tracker", icon: Clock },
  { to: "calendar", label: "Calendar", icon: Calendar },
  { to: "subjects", label: "Syllabus", icon: BookOpen },
  { to: "tasks", label: "Daily Tasks", icon: CheckSquare },
  { to: "mocks", label: "Mock Tests", icon: FlaskConical },
  { to: "goals", label: "Goals", icon: Target },
  { to: "settings", label: "Settings", icon: Settings },
];

export function Sidebar({ mobileOpen, onCloseMobile }: { mobileOpen: boolean; onCloseMobile: () => void }) {
  const { userId } = useParams<{ userId: UserId }>();
  const { state } = useAppContext();
  const { identity, setIdentity } = useIdentity();
  const { lock } = useAppUnlock();
  const navigate = useNavigate();

  const users = Object.values(state.users);
  const me = identity ? state.users[identity] : null;

  const handleLock = () => {
    lock();
    navigate("/");
  };

  const content = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b border-sidebar-border px-5 py-4">
        <GraduationCap className="h-6 w-6 text-primary shrink-0" />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold leading-tight">GATE Tracker</p>
          <p className="truncate text-[11px] text-muted-foreground">Study smarter, together</p>
        </div>
      </div>

      <div className="border-b border-sidebar-border p-3">
        <select
          value={userId}
          onChange={(e) => navigate(`/${e.target.value}/dashboard`)}
          className="w-full cursor-pointer rounded-md border border-input bg-background px-2.5 py-1.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {users.map((u) => (
            <option key={u.profile.id} value={u.profile.id}>
              {u.profile.name} — {u.profile.paper}
            </option>
          ))}
        </select>
        {me && (
          <p className="mt-2 truncate text-[11px] text-muted-foreground">
            Signed in as <span className="font-medium text-foreground">{me.profile.name}</span>
          </p>
        )}
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={`/${userId}/${item.to}`}
            onClick={onCloseMobile}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-sidebar-foreground/80 hover:bg-accent hover:text-accent-foreground",
              )
            }
          >
            <item.icon className="h-4 w-4 shrink-0" />
            {item.label}
          </NavLink>
        ))}

        <div className="my-2 border-t border-sidebar-border" />

        <NavLink
          to="/friends"
          onClick={onCloseMobile}
          className={({ isActive }) =>
            cn(
              "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              isActive
                ? "bg-primary/10 text-primary"
                : "text-sidebar-foreground/80 hover:bg-accent hover:text-accent-foreground",
            )
          }
        >
          <Users className="h-4 w-4 shrink-0" />
          Friends
        </NavLink>

        <button
          onClick={() => setIdentity(null)}
          className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-sidebar-foreground/80 transition-colors hover:bg-accent hover:text-accent-foreground"
        >
          <UserCog className="h-4 w-4 shrink-0" />
          Switch Identity
        </button>

        <button
          onClick={handleLock}
          className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-sidebar-foreground/80 transition-colors hover:bg-destructive/10 hover:text-destructive"
        >
          <Lock className="h-4 w-4 shrink-0" />
          Lock App
        </button>
      </nav>

      <div className="border-t border-sidebar-border p-4 text-[11px] text-muted-foreground">
        GATE 2027 · Study Tracker
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 border-r border-sidebar-border bg-sidebar lg:block">{content}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={onCloseMobile} aria-hidden />
          <aside className="fixed inset-y-0 left-0 z-50 w-72 bg-sidebar shadow-lg">
            <button
              onClick={onCloseMobile}
              className="absolute right-3 top-3 rounded-md p-1.5 text-muted-foreground hover:bg-accent"
              aria-label="Close menu"
            >
              <X className="h-4 w-4" />
            </button>
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
