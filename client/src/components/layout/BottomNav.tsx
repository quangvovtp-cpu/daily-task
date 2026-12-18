import { LayoutDashboard, HeartPulse, BarChart3, Shield } from "lucide-react";
import { useLang } from "../../store/useLang";
const items = [
  { icon: LayoutDashboard, page: "dashboard", k: "nav_home" },
  { icon: HeartPulse, page: "checkup", k: "nav_health" },
  { icon: BarChart3, page: "analytics", k: "nav_stats" },
  { icon: Shield, page: "admin", k: "nav_admin" },
];
export default function BottomNav({ currentPage, onNavigate }: { currentPage: string; onNavigate: (p: any) => void }) {
  const t = useLang(s => s.t);
  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t border-gray-100 flex justify-around py-2 z-40">
      {items.map(({ icon: I, page, k }) => (
        <button key={page} onClick={() => onNavigate(page)}
          className={`flex flex-col items-center text-[10px] gap-0.5 ${currentPage === page ? "text-black font-semibold" : "text-gray-400"}`}>
          <I size={20} /> {t(k)}
        </button>
      ))}
    </nav>
  );
}
