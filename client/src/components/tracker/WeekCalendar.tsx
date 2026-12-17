import { format, startOfWeek, addDays } from "date-fns";
import { useApp } from "../../store/useAppStore";
export default function WeekCalendar() {
  const add = useApp(s => s.add);
  const start = startOfWeek(new Date(), { weekStartsOn: 0 });
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  return (
    <div className="rounded-2xl border border-gray-100 p-4">
      <div className="flex justify-between items-center mb-3">
        <p className="text-sm font-medium">{format(new Date(), "MMMM d, yyyy")}</p>
        <button onClick={() => add({ title: prompt("Tên task?") || "New task" })} className="text-xs bg-black text-white px-3 py-1.5 rounded-lg">+ Add tasks</button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {days.map(d => (
          <div key={d.getTime()} className={`py-2 rounded-lg ${format(d, "yyyy-MM-dd") === format(new Date(), "yyyy-MM-dd") ? "bg-yellow-400 text-black font-bold" : "text-gray-500"}`}>
            <div className="text-[10px] opacity-60">{format(d, "EEE").slice(0, 3)}</div>
            {format(d, "d")}
          </div>
        ))}
      </div>
    </div>
  );
}
