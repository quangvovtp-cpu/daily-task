import { format, startOfWeek, addDays } from "date-fns";
import { useUI } from "../../store/useUI";
import { useLang } from "../../store/useLang";
export default function WeekCalendar() {
  const { date, setDate, setShowForm } = useUI();
  const t = useLang(s => s.t);
  const start = startOfWeek(new Date(), { weekStartsOn: 0 });
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const todayStr = format(new Date(), "yyyy-MM-dd");
  return (
    <div className="min-w-0 max-w-full">
      <div className="flex justify-between items-center gap-2 mb-2 min-w-0">
        <p className="text-xs text-gray-400 truncate">{format(new Date(), "MMMM d, yyyy")}</p>
        <button onClick={() => setShowForm(true)} className="text-xs bg-black text-white px-3 py-1.5 rounded-lg shrink-0">{t("wc_add")}</button>
      </div>
      <p className="text-xl font-bold mb-2">{t("wc_today")}</p>
      <div className="grid grid-cols-7 gap-0.5 text-center min-w-0">
        {days.map(d => {
          const ds = format(d, "yyyy-MM-dd");
          const sel = ds === date;
          return (
            <button key={ds} onClick={() => setDate(ds)}
              className={`min-w-0 py-1.5 rounded-lg ${sel ? "bg-yellow-400 text-black font-bold" : ds === todayStr ? "text-yellow-500 font-semibold" : "text-gray-500 hover:bg-gray-50"}`}>
              <div className="text-[9px] opacity-60 truncate">{format(d, "EEE")}</div>
              <div className="text-xs">{format(d, "d")}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
