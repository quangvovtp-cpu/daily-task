import { format, startOfWeek, addDays } from "date-fns";
import { useUI } from "../../store/useUI";
export default function WeekCalendar() {
  const { date, setDate, setShowForm } = useUI();
  const start = startOfWeek(new Date(), { weekStartsOn: 0 });
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const todayStr = format(new Date(), "yyyy-MM-dd");
  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <p className="text-xs text-gray-400">{format(new Date(), "MMMM d, yyyy")}</p>
        <button onClick={() => setShowForm(true)} className="text-xs bg-black text-white px-3 py-1.5 rounded-lg">+ Add tasks</button>
      </div>
      <p className="text-xl font-bold mb-2">Today</p>
      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {days.map(d => {
          const ds = format(d, "yyyy-MM-dd");
          const sel = ds === date;
          return (
            <button key={ds} onClick={() => setDate(ds)}
              className={`py-2 rounded-lg ${sel ? "bg-yellow-400 text-black font-bold" : ds === todayStr ? "text-yellow-500 font-semibold" : "text-gray-500 hover:bg-gray-50"}`}>
              <div className="text-[10px] opacity-60">{format(d, "EEE")}</div>
              {format(d, "d")}
            </button>
          );
        })}
      </div>
    </div>
  );
}
