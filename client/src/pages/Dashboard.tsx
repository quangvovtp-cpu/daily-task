import { useEffect } from "react";
import { useApp } from "../store/useAppStore";
import { consequences } from "../lib/domain";
import TaskList from "../components/tasks/TaskList";
import TimeTracker from "../components/tracker/TimeTracker";
import CheckIn from "../components/health/CheckIn";
import WeekCalendar from "../components/tracker/WeekCalendar";
import Timeline from "../components/tracker/Timeline";
import StatusBadge from "../components/layout/StatusBadge";

export default function Dashboard() {
  const { tasks, settings, check } = useApp();
  useEffect(() => { check(); }, []);   // tự lên lịch backoff từ store

  const today = tasks.filter((t) => t.date === new Date().toISOString().slice(0, 10)).length;
  const cons = consequences(tasks, settings.dailyLimitMin);

  return (
    <div className="grid lg:grid-cols-[1fr_320px] gap-6 p-4 lg:p-6">
      <div>
        <div className="flex justify-between items-center mb-4"><StatusBadge /></div>
        <h1 className="text-2xl font-bold">Hello, Stevie!</h1>
        <p className="text-gray-500 mb-4">You've got <span className="font-semibold text-black">{today} tasks</span> today</p>
        <input placeholder="Search something..." className="w-full bg-gray-100 rounded-xl px-4 py-2.5 text-sm mb-6 outline-none" />
        {cons.length > 0 && (
          <div className="mb-4 space-y-1">
            {cons.map((c, i) => (
              <p key={i} className="text-xs text-red-600 bg-red-50 rounded-lg px-3 py-1.5">
                {c.type === "overdue" ? `⏰ Quá hạn: -${c.lateMin} phút`
                  : c.type === "dependency" ? "🔗 Task phụ thuộc bị ảnh hưởng"
                  : `⚠️ Quá tải: ${c.plannedMin}/${c.limitMin} phút`}
              </p>
            ))}
          </div>
        )}
        <TaskList />
      </div>
      <div className="space-y-4">
        <CheckIn />
        <TimeTracker />
        <WeekCalendar />
        <Timeline />
      </div>
    </div>
  );
}
