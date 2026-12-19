import { LayoutDashboard, BarChart3, FileText, Settings, HeartPulse, Server, Shield, UserRound, Table2 } from "lucide-react";
import { useApp } from "../../store/useAppStore";
import { useUI } from "../../store/useUI";
import { useLang } from "../../store/useLang";
import { useWorkspace } from "../../store/useWorkspace";

export default function Sidebar({ currentPage, onNavigate }: { currentPage: string; onNavigate: (p: any) => void }) {
  const categories = useApp(s => s.categories);
  const { categoryId, setCategory } = useUI();
  const t = useLang(s => s.t);
  const nickname = useWorkspace(s => s.nickname);
  const isAdmin = useWorkspace(s => s.kind) === "owner";
  const label = nickname || "Guest";
  const initial = label.trim().charAt(0).toUpperCase() || "G";

  const items = [
    { icon: LayoutDashboard, k: "nav_dashboard", page: "dashboard", admin: false },
    { icon: HeartPulse, k: "nav_health", page: "checkup", admin: false },
    { icon: BarChart3, k: "nav_analytics", page: "analytics", admin: false },
    { icon: Table2, k: "nav_data", page: "data", admin: false },
    { icon: FileText, k: "nav_documents", page: "documents", admin: true },
    { icon: Settings, k: "nav_settings", page: "settings", admin: true },
    { icon: Server, k: "nav_system", page: "system", admin: true },
    { icon: Shield, k: "nav_admin", page: "admin", admin: true },
  ].filter(i => isAdmin || !i.admin);

  return (
    <aside className="hidden lg:flex flex-col gap-1 p-4 border-r border-gray-100 w-60 shrink-0">
      <div className="w-9 h-9 rounded-xl bg-black text-white grid place-items-center font-bold mb-6">t.</div>
      {items.map(({ icon: I, k, page }) => (
        <button key={page} onClick={() => onNavigate(page)}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors ${currentPage === page ? "bg-black text-white" : "text-gray-500 hover:bg-gray-50"}`}>
          <I size={18} /> {t(k)}
        </button>
      ))}

      {!isAdmin && (
        <button onClick={() => onNavigate("space")}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm mt-1 border transition-colors min-w-0 ${currentPage === "space" ? "bg-black text-white border-black" : "border-gray-100 text-gray-600 hover:bg-gray-50"}`}>
          <span className={`w-6 h-6 rounded-full grid place-items-center text-[11px] font-bold text-white shrink-0 ${currentPage === "space" ? "avatar-ring" : ""}`}
            style={{ background: "linear-gradient(135deg,var(--sky),var(--violet))" }}>{initial}</span>
          <span className="min-w-0 text-left">
            <span className="block truncate font-medium">{label}</span>
            <span className={`block text-[10px] truncate ${currentPage === "space" ? "text-white/60" : "text-gray-400"}`}>{t("space")}</span>
          </span>
        </button>
      )}

      {isAdmin && (
        <button onClick={() => onNavigate("space")}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors ${currentPage === "space" ? "bg-black text-white" : "text-gray-500 hover:bg-gray-50"}`}>
          <UserRound size={18} /> {t("space")}
        </button>
      )}

      <div className="mt-auto px-1">
        <p className="text-[10px] text-gray-400 mb-1">Workspace</p>
        <select value={categoryId} onChange={e => setCategory(e.target.value)} className="w-full text-xs border border-gray-200 rounded-xl px-2 py-2 bg-white">
          <option value="all">All categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
    </aside>
  );
}
