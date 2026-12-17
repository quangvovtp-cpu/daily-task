import { useState } from "react";
import Sidebar from "./components/layout/Sidebar";
import Dashboard from "./pages/Dashboard";
import Analytics from "./pages/Analytics";
import Documents from "./pages/Documents";
import Settings from "./pages/Settings";

type Page = "dashboard" | "analytics" | "documents" | "settings";

export default function App() {
  const [page, setPage] = useState<Page>("dashboard");

  return (
    <div className="min-h-screen flex bg-white text-gray-900">
      <Sidebar currentPage={page} onNavigate={setPage} />
      <main className="flex-1 min-w-0">
        {page === "dashboard" && <Dashboard />}
        {page === "analytics" && <Analytics />}
        {page === "documents" && <Documents />}
        {page === "settings" && <Settings />}
      </main>
    </div>
  );
}
