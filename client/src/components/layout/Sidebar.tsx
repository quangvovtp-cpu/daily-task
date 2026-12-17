import { LayoutDashboard, BarChart3, FileText, Settings } from "lucide-react";

interface SidebarProps {
  currentPage: string;
  onNavigate: (page: any) => void;
}

const items = [
  { icon: LayoutDashboard, label: "Dashboard", page: "dashboard" },
  { icon: BarChart3, label: "Analytics", page: "analytics" },
  { icon: FileText, label: "Documents", page: "documents" },
  { icon: Settings, label: "Settings", page: "settings" },
];

export default function Sidebar({ currentPage, onNavigate }: SidebarProps) {
  return (
    <aside className="hidden lg:flex flex-col gap-1 p-4 border-r border-gray-100">
      <div className="w-9 h-9 rounded-xl bg-black text-white grid place-items-center font-bold mb-6">t.</div>
      {items.map(({ icon: I, label, page }) => (
        <button
          key={label}
          onClick={() => onNavigate(page)}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition ${
            currentPage === page ? "bg-black text-white" : "text-gray-500 hover:bg-gray-50"
          }`}
        >
          <I size={18} /> {label}
        </button>
      ))}
      <div className="mt-auto text-xs text-gray-400 px-3">
        Workspace<br />
        <span className="text-gray-700 font-medium">Stevie Personal</span>
      </div>
    </aside>
  );
}
