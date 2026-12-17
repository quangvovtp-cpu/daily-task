import { LayoutDashboard, HeartPulse, BarChart3, Settings } from "lucide-react";
const items = [
  { icon: LayoutDashboard, page: "dashboard", label: "Home" },
  { icon: HeartPulse, page: "checkup", label: "Health" },
  { icon: BarChart3, page: "analytics", label: "Stats" },
  { icon: Settings, page: "settings", label: "Set" },
];
export default function BottomNav({ currentPage, onNavigate }: { currentPage: string; onNavigate: (p: any) => void }) {
  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t border-gray-100 flex justify-around py-2 z-40">
      {items.map(({ icon: I, page, label }) => (
        <button key={page} onClick={() => onNavigate(page)}
          className={`flex flex-col items-center text-[10px] gap-0.5 ${currentPage === page ? "text-black font-semibold" : "text-gray-400"}`}>
          <I size={20} /> {label}
        </button>
      ))}
    </nav>
  );
}
