import { LayoutDashboard, HeartPulse, BarChart3, Shield, Table2 } from "lucide-react";
import { useLang } from "../../store/useLang";
import { useWorkspace } from "../../store/useWorkspace";

const base = [
  { icon: LayoutDashboard, page: "dashboard", k: "nav_home" },
  { icon: HeartPulse, page: "checkup", k: "nav_health" },
  { icon: BarChart3, page: "analytics", k: "nav_stats" },
  { icon: Table2, page: "data", k: "nav_data" },
];

export default function BottomNav({ currentPage, onNavigate }: { currentPage: string; onNavigate: (p: any) => void }) {
  const t = useLang(s => s.t);
  const nickname = useWorkspace(s => s.nickname);
  const isAdmin = useWorkspace(s => s.kind) === "owner";
  const label = nickname || "Guest";
  const initial = label.trim().charAt(0).toUpperCase() || "G";
  const target = isAdmin ? "admin" : "space";
  const active = currentPage === target;

  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t border-gray-100 flex justify-around items-stretch py-1.5 z-40">
      {base.map(({ icon: I, page, k }) => (
        <button key={page} onClick={() => onNavigate(page)}
          className={`flex flex-col items-center justify-center text-[10px] gap-0.5 px-2 py-0.5 rounded-xl transition-colors ${currentPage === page ? "text-black font-semibold" : "text-gray-400"}`}>
          <I size={20} /> {t(k)}
        </button>
      ))}
      {isAdmin ? (
        <button onClick={() => onNavigate("admin")}
          className={`flex flex-col items-center justify-center text-[10px] gap-0.5 px-2 py-0.5 rounded-xl ${active ? "text-black font-semibold" : "text-gray-400"}`}>
          <Shield size={20} /> {t("nav_admin")}
        </button>
      ) : (
        <button onClick={() => onNavigate("space")} title={t("space_title", { name: label })}
          className={`flex flex-col items-center justify-center gap-0.5 px-2 py-0.5 rounded-xl min-w-0 max-w-[86px] transition-transform active:scale-95 ${active ? "text-black font-semibold" : "text-gray-400"}`}>
          <span className={`w-5 h-5 rounded-full grid place-items-center text-[10px] font-bold text-white shrink-0 ${active ? "avatar-ring" : ""}`}
            style={{ background: "linear-gradient(135deg,var(--sky),var(--violet))" }}>{initial}</span>
          <span className="text-[10px] leading-tight truncate w-full text-center">{label}</span>
        </button>
      )}
    </nav>
  );
}
