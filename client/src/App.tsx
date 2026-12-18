import { useEffect, useState } from "react";
import Sidebar from "./components/layout/Sidebar";
import BottomNav from "./components/layout/BottomNav";
import TopBar from "./components/layout/TopBar";
import Onboarding from "./components/layout/Onboarding";
import Dashboard from "./pages/Dashboard";
import Analytics from "./pages/Analytics";
import Documents from "./pages/Documents";
import Settings from "./pages/Settings";
import HealthCheck from "./pages/HealthCheck";
import System from "./pages/System";
import Admin from "./pages/Admin";
import { useWorkspace } from "./store/useWorkspace";

type Page = "dashboard"|"analytics"|"documents"|"settings"|"checkup"|"system"|"admin";
export default function App() {
  const [page, setPage] = useState<Page>("dashboard");
  const ready = useWorkspace(s => s.ready);
  useEffect(() => {
    setPage("dashboard");
    const h = (e: PageTransitionEvent) => { if (e.persisted) setPage("dashboard"); };
    window.addEventListener("pageshow", h);
    return () => window.removeEventListener("pageshow", h);
  }, []);
  if (!ready) return (<><TopBar /><Onboarding /></>);
  return (
    <div className="min-h-screen flex bg-white text-gray-900 max-w-full overflow-x-hidden pt-12">
      <TopBar />
      <Sidebar currentPage={page} onNavigate={setPage} />
      <main className="flex-1 min-w-0 max-w-full overflow-x-hidden">
        {page === "dashboard" && <Dashboard />}
        {page === "analytics" && <Analytics />}
        {page === "documents" && <Documents />}
        {page === "settings" && <Settings />}
        {page === "checkup" && <HealthCheck />}
        {page === "system" && <System />}
        {page === "admin" && <Admin />}
      </main>
      <BottomNav currentPage={page} onNavigate={setPage} />
    </div>
  );
}
