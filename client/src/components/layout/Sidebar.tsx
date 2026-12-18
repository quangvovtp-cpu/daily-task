import { LayoutDashboard, BarChart3, FileText, Settings, HeartPulse, Server, Shield } from "lucide-react";
import { useApp } from "../../store/useAppStore";
import { useUI } from "../../store/useUI";
const items = [
  { icon: LayoutDashboard, label: "Dashboard", page: "dashboard" },
  { icon: HeartPulse, label: "Health Check", page: "checkup" },
  { icon: BarChart3, label: "Analytics", page: "analytics" },
  { icon: FileText, label: "Documents", page: "documents" },
  { icon: Settings, label: "Settings", page: "settings" },
  { icon: Server, label: "System", page: "system" },
  { icon: Shield, label: "Admin", page: "admin" },
];
export default function Sidebar({ currentPage, onNavigate }: { currentPage: string; onNavigate: (p: any) => void }) {
  const categories = useApp(s => s.categories);
  const { categoryId, setCategory } = useUI();
  return (
    <aside className="hidden lg:flex flex-col gap-1 p-4 border-r border-gray-100 w-60 shrink-0">
      <div className="w-9 h-9 rounded-xl bg-black text-white grid place-items-center font-bold mb-6">t.</div>
      {items.map(({ icon: I, label, page }) => (
        <button key={label} onClick={() => onNavigate(page)}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm ${currentPage === page ? "bg-black text-white" : "text-gray-500 hover:bg-gray-50"}`}>
          <I size={18} /> {label}
        </button>
      ))}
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
