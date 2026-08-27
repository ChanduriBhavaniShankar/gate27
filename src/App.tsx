import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AppProvider } from "@/context/AppContext";
import { AuthProvider } from "@/context/AuthContext";
import { AppGate } from "@/components/AppGate";
import { AppLayout } from "@/components/layout/AppLayout";
import Landing from "@/pages/Landing";

const Dashboard = lazy(() => import("@/pages/Dashboard"));
const DailyTracker = lazy(() => import("@/pages/DailyTracker"));
const Calendar = lazy(() => import("@/pages/Calendar"));
const Subjects = lazy(() => import("@/pages/Subjects"));
const Tasks = lazy(() => import("@/pages/Tasks"));
const MockTests = lazy(() => import("@/pages/MockTests"));
const Friends = lazy(() => import("@/pages/Friends"));
const Goals = lazy(() => import("@/pages/Goals"));
const Settings = lazy(() => import("@/pages/Settings"));

function PageFallback() {
  return <div className="p-6 text-sm text-muted-foreground">Loading…</div>;
}

export default function App() {
  return (
    <AppProvider>
      <AuthProvider>
        <AppGate>
          <Suspense fallback={<PageFallback />}>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/friends" element={<Friends />} />
              <Route path="/:userId" element={<AppLayout />}>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="daily" element={<DailyTracker />} />
                <Route path="calendar" element={<Calendar />} />
                <Route path="subjects" element={<Subjects />} />
                <Route path="tasks" element={<Tasks />} />
                <Route path="mocks" element={<MockTests />} />
                <Route path="goals" element={<Goals />} />
                <Route path="settings" element={<Settings />} />
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </AppGate>
      </AuthProvider>
    </AppProvider>
  );
}
