import { useState } from "react";
import { Navigate, Outlet, useParams } from "react-router-dom";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { useAppContext } from "@/context/AppContext";
import type { UserId } from "@/types";

// Once past AppGate (shared password + identity chosen), anyone can VIEW
// any of the three dashboards — editing is restricted per-page via
// useIdentity().isOwner(userId), not by blocking navigation here.
export function AppLayout() {
  const { userId } = useParams<{ userId: string }>();
  const { state } = useAppContext();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!userId || !(userId in state.users)) {
    return <Navigate to="/" replace />;
  }

  const user = state.users[userId as UserId];

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          title={`${user.profile.name}'s GATE Dashboard`}
          subtitle={`${user.profile.paper} · GATE ${user.profile.examYear}`}
          onMenuClick={() => setMobileOpen(true)}
        />
        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
