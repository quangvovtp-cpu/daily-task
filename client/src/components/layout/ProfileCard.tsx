import { Bell, BellOff, Mail } from "lucide-react";
import { useNotify } from "../../store/useNotify";
import { useWorkspace } from "../../store/useWorkspace";
import { useLang } from "../../store/useLang";
import NotificationInbox from "./NotificationInbox";

export default function ProfileCard() {
  const { enabled, toggle, setOpen, items } = useNotify();
  const nickname = useWorkspace(s => s.nickname);
  const kind = useWorkspace(s => s.kind);
  const t = useLang(s => s.t);
  const unread = items.filter(i => !i.read).length;
  const label = nickname || (kind === "owner" ? "Owner" : "Guest");
  const initial = label.trim().charAt(0).toUpperCase() || "G";
  return (
    <>
      <div className="flex items-center gap-2 min-w-0 max-w-full">
        <div className="w-10 h-10 rounded-full grid place-items-center text-white font-bold shrink-0"
          style={{ background: kind === "owner" ? "linear-gradient(135deg,var(--amber),var(--rose))" : "linear-gradient(135deg,var(--sky),var(--violet))" }}>
          {initial}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold truncate">{label}</p>
          <p className="text-xs text-gray-400 truncate">
            {kind === "owner" ? "Owner · Admin" : `${t("you")} · ${t("space")}`}
          </p>
        </div>
        <button onClick={toggle} className={`w-9 h-9 grid place-items-center rounded-xl shrink-0 ${enabled ? "bg-amber-100 text-amber-600" : "bg-gray-100 text-gray-400"}`}>
          {enabled ? <Bell size={16} /> : <BellOff size={16} />}
        </button>
        <button onClick={() => setOpen(true)} className="relative w-9 h-9 grid place-items-center rounded-xl bg-gray-100 text-gray-500 shrink-0">
          <Mail size={16} />
          {unread > 0 && <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] grid place-items-center font-bold">{unread > 9 ? "9+" : unread}</span>}
        </button>
      </div>
      <NotificationInbox />
    </>
  );
}
