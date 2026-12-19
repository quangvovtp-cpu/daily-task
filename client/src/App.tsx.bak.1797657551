import { useEffect } from "react";
import Sidebar from "./components/layout/Sidebar";
import BottomNav from "./components/layout/BottomNav";
import TopBar from "./components/layout/TopBar";
import { ConnectionBanner } from "./components/layout/ConnectionBanner";
import Onboarding from "./components/layout/Onboarding";
import Dashboard from "./pages/Dashboard";
import Analytics from "./pages/Analytics";
import Documents from "./pages/Documents";
import Settings from "./pages/Settings";
import HealthCheck from "./pages/HealthCheck";
import { System } from "./pages/System";
import Admin from "./pages/Admin";
import UserSpace from "./pages/UserSpace";
import { useWorkspace } from "./store/useWorkspace";
import { useRoute } from "./store/useRoute";
import * as api from "./api/client";
import { useAuth } from './hooks/useAuth';
import { AuthFlow } from './components/AuthFlow';

function App() {
  return (
    <BrowserRouter>
      {/* ... */}
    </BrowserRouter>
  );
}
export default function App() {
  const { page, go, sync } = useRoute();
  const ready = useWorkspace(s => s.ready);
  const isAdmin = useWorkspace(s => s.kind) === "owner";

  useEffect(() => {
    if (!location.hash) history.replaceState(null, "", "#" + page);
    const onHash = () => sync();
    const onShow = () => sync();
    window.addEventListener("hashchange", onHash);
    window.addEventListener("pageshow", onShow);
    api.ping(true).catch(() => {});
    const id = setInterval(() => { api.ping().catch(() => {}); }, 60000);
    return () => {
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("pageshow", onShow);
      clearInterval(id);
    };
  }, []);

  useEffect(() => {
    if (ready && !isAdmin && (page === "admin" || page === "system" || page === "settings" || page === "documents")) {
      go("space");
    }
  }, [ready, isAdmin, page]);

  if (!ready) return (<><TopBar /><Onboarding /></>);

  return (
    <div className="min-h-screen flex bg-white text-gray-900 max-w-full overflow-x-hidden pt-12">
      <TopBar />
      <Sidebar currentPage={page} onNavigate={go} />
      <main className="flex-1 min-w-0 max-w-full overflow-x-hidden">
        {isAdmin && <ConnectionBanner />}
        {page === "dashboard" && <Dashboard />}
        {page === "analytics" && <Analytics />}
        {page === "documents" && isAdmin && <Documents />}
        {page === "settings" && isAdmin && <Settings />}
        {page === "checkup" && <HealthCheck />}
        {page === "system" && isAdmin && <System />}
        {page === "admin" && isAdmin && <Admin />}
        {page === "space" && <UserSpace />}
      </main>
      <BottomNav currentPage={page} onNavigate={go} />
    </div>
  );
}

function AppInner() {
  return (
    <BrowserRouter>
      {/* giữ nguyên nội dung cũ */}
    </BrowserRouter>
  );
}

export default function App() {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>Đang tải...</div>;
  if (!user) return <AuthFlow />;
  return <AppInner />;
}
