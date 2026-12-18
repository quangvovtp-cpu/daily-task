import { X, Bell, CheckCheck, Trash2, AlertTriangle, Battery, Moon, Droplets, Wallet, CheckCircle2, Info } from "lucide-react";
import { useNotify } from "../../store/useNotify";
import { useLang } from "../../store/useLang";

const ICON: Record<string, any> = { overdue: AlertTriangle, energy: Battery, recovery: Moon, checkin: Droplets, spend: Wallet, done: CheckCircle2, info: Info };
const COLOR: Record<string, string> = {
  overdue: "text-rose-500 bg-rose-50", energy: "text-amber-500 bg-amber-50", recovery: "text-violet-500 bg-violet-50",
  checkin: "text-sky-500 bg-sky-50", spend: "text-rose-500 bg-rose-50", done: "text-emerald-500 bg-emerald-50", info: "text-gray-500 bg-gray-50",
};

export default function NotificationInbox() {
  const { items, open, setOpen, markAll, clear, remove } = useNotify();
  const t = useLang(s => s.t);
  if (!open) return null;
  const unread = items.filter(i => !i.read).length;
  return (
    <div className="fixed inset-0 z-[70] bg-white flex flex-col">
      <header className="flex items-center gap-1.5 px-4 py-3 border-b border-gray-100 min-w-0">
        <Bell size={18} className="text-amber-500 shrink-0" />
        <p className="font-semibold text-sm flex-1 min-w-0 truncate">{t("ui_notif")}
          {unread > 0 && <span className="ml-1 text-[10px] px-1.5 py-0.5 rounded-full bg-rose-500 text-white">{unread} {t("ui_notif_new")}</span>}
        </p>
        <button onClick={markAll} className="text-xs px-2 py-1 rounded-lg bg-gray-100 flex items-center gap-1 shrink-0"><CheckCheck size={14} />{t("ui_read")}</button>
        <button onClick={clear} className="text-xs px-2 py-1 rounded-lg bg-gray-100 flex items-center gap-1 shrink-0"><Trash2 size={14} />{t("ui_clear")}</button>
        <button onClick={() => setOpen(false)} className="w-8 h-8 grid place-items-center rounded-lg bg-black text-white shrink-0"><X size={16} /></button>
      </header>
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {items.length === 0 && (
          <div className="h-full grid place-items-center text-center text-gray-400 text-sm">
            <div><Bell size={32} className="mx-auto mb-2 opacity-40" />{t("ui_notif_empty")}<br />Cảnh báo quá hạn / năng lượng / chi tiêu sẽ hiện ở đây.</div>
          </div>
        )}
        {items.map(n => { const I = ICON[n.kind] || Info; return (
          <div key={n.id} className={`flex gap-3 p-3 rounded-2xl border min-w-0 ${n.read ? "border-gray-100 bg-white" : "border-amber-200 bg-amber-50/40"}`}>
            <div className={`w-9 h-9 rounded-xl grid place-items-center shrink-0 ${COLOR[n.kind] || COLOR.info}`}><I size={16} /></div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate">{n.title}</p>
              <p className="text-xs text-gray-500 break-words">{n.body}</p>
              <p className="text-[10px] text-gray-400 mt-1">{new Date(n.ts).toLocaleString()}</p>
            </div>
            <button onClick={() => remove(n.id)} className="text-gray-300 hover:text-rose-500 shrink-0"><Trash2 size={14} /></button>
          </div> ); })}
      </div>
    </div>
  );
}
