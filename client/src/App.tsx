import { useState } from "react";
import Sidebar from "./components/layout/Sidebar";
import BottomNav from "./components/layout/BottomNav";
import Dashboard from "./pages/Dashboard";
import Analytics from "./pages/Analytics";
import Documents from "./pages/Documents";
import Settings from "./pages/Settings";
import HealthCheck from "./pages/HealthCheck";
import System from "./pages/System";

type Page = "dashboard"|"analytics"|"documents"|"settings"|"checkup"|"system";
export default function App() {
  const [page, setPage] = useState<Page>("dashboard");
  return (
    <div className="min-h-screen flex bg-white text-gray-900 max-w-full overflow-x-hidden">
      <Sidebar currentPage={page} onNavigate={setPage} />
      <main className="flex-1 min-w-0 max-w-full overflow-x-hidden">
        {page === "dashboard" && <Dashboard />}
        {page === "analytics" && <Analytics />}
        {page === "documents" && <Documents />}
        {page === "settings" && <Settings />}
        {page === "checkup" && <HealthCheck />}
        {page === "system" && <System />}
      </main>
      <BottomNav currentPage={page} onNavigate={setPage} />
    </div>
  );
}
