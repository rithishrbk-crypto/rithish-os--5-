import { useState } from "react";
import { AuthProvider, useAuth } from "./hooks/useAuth";
import { ProfileProvider } from "./hooks/useProfile";
import { useAccentColor } from "./hooks/useAccent";
import { Sidebar } from "./components/Sidebar";
import { PageTransition, PremiumBackground } from "./components/motion";
import { Login } from "./pages/Login";
import { DashboardPage } from "./pages/Dashboard";
import { LeadCRMPage } from "./pages/LeadCRM";
import { ClientCRMPage } from "./pages/ClientCRM";
import { PortfolioPage } from "./pages/Portfolio";
import { FinancePage } from "./pages/Finance";
import { DailyPlannerPage } from "./pages/DailyPlanner";
import { WeeklyReviewPage } from "./pages/WeeklyReview";
import { AnalyticsPage } from "./pages/Analytics";
import { QuickNotesPage } from "./pages/QuickNotes";
import { GoalsPage } from "./pages/Goals";
import { SettingsPage } from "./pages/Settings";

function AppShell() {
  const [active, setActive] = useState("dashboard");
  useAccentColor();

  const page = (() => {
    switch (active) {
      case "dashboard":
        return <DashboardPage onNavigate={setActive} />;
      case "leads":
        return <LeadCRMPage />;
      case "clients":
        return <ClientCRMPage />;
      case "portfolio":
        return <PortfolioPage />;
      case "finance":
        return <FinancePage />;
      case "planner":
        return <DailyPlannerPage />;
      case "review":
        return <WeeklyReviewPage />;
      case "analytics":
        return <AnalyticsPage />;
      case "notes":
        return <QuickNotesPage />;
      case "goals":
        return <GoalsPage />;
      case "settings":
        return <SettingsPage />;
      default:
        return null;
    }
  })();

  return (
    <div
      className="min-h-screen flex font-sans relative"
      style={{ boxShadow: "inset 0 0 160px color-mix(in srgb, var(--accent) 12%, transparent)" }}
    >
      <PremiumBackground />
      <Sidebar active={active} onSelect={setActive} />
      <main className="flex-1 overflow-y-auto p-8">
        <PageTransition pageKey={active}>{page}</PageTransition>
      </main>
    </div>
  );
}

function Gate() {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050608] flex items-center justify-center">
        <div className="w-6 h-6 rounded-md bg-gradient-to-br from-indigo-400 to-violet-500 animate-pulse" />
      </div>
    );
  }

  return session ? <AppShell /> : <Login />;
}

export default function App() {
  return (
    <AuthProvider>
      <ProfileProvider>
        <Gate />
      </ProfileProvider>
    </AuthProvider>
  );
}
