import { useEffect } from "react";
import Sidebar from "./components/layout/Sidebar";
import BottomNav from "./components/layout/BottomNav";
import TopBar from "./components/layout/TopBar";
import ConnectionBanner from "./components/layout/ConnectionBanner";
import Onboarding from "./components/layout/Onboarding";
import Dashboard from "./pages/Dashboard";
import Analytics from "./pages/Analytics";
import Documents from "./pages/Documents";
import Settings from "./pages/Settings";
import HealthCheck from "./pages/HealthCheck";
import System from "./pages/System";
import Admin from "./pages/Admin";
import { useWorkspace } from "./store/useWorkspace";
import { useRoute } from "./store/useRoute";
import * as api from "./api/client";

export default function App() {
  const { page, go, sync } = useRoute();
  const ready = useWorkspace(s => s.ready);

  useEffect(() => {
    if (!location.hash) history.replaceState(null, "", "#" + page);
    const onHash = () => sync();
    const onShow = () => sync();
    window.addEventListener("hashchange", onHash);
    window.addEventListener("pageshow", onShow);
    api.ping(true).catch(() => {});
    const id = setInterval(() => { api.ping().catch(() => {}); }, 60000);
    return () => { window.removeEventListener("hashchange", onHash); window.removeEventListener("pageshow", onShow); clearInterval(id); };
  }, []);

  if (!ready) return (<><TopBar /><Onboarding /></>);

  return (
    <div className="min-h-screen flex bg-white text-gray-900 max-w-full overflow-x-hidden pt-12">
      <TopBar />
      <Sidebar currentPage={page} onNavigate={go} />
      <main className="flex-1 min-w-0 max-w-full overflow-x-hidden">
        <ConnectionBanner />
        {page === "dashboard" && <Dashboard />}
        {page === "analytics" && <Analytics />}
        {page === "documents" && <Documents />}
        {page === "settings" && <Settings />}
        {page === "checkup" && <HealthCheck />}
        {page === "system" && <System />}
        {page === "admin" && <Admin />}
      </main>
      <BottomNav currentPage={page} onNavigate={go} />
    </div>
  );
}
