import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { useApp } from "../store/useAppStore";
import { useUI } from "../store/useUI";
import { consequences, healthConsequences, dailyCapacity, energyLoad } from "../lib/domain";
import * as api from "../api/client";
import TaskList from "../components/tasks/TaskList";
import TaskForm from "../components/tasks/TaskForm";
import TimeTracker from "../components/tracker/TimeTracker";
import WeekCalendar from "../components/tracker/WeekCalendar";
import Timeline from "../components/tracker/Timeline";
import CheckIn from "../components/health/CheckIn";
import ProfileCard from "../components/layout/ProfileCard";
import StatusBadge from "../components/layout/StatusBadge";

export default function Dashboard() {
  const { tasks, settings, check } = useApp();
  const { query, setQuery, date, showForm } = useUI();
  const [log, setLog] = useState<any>(null);
  useEffect(() => { check(); api.fetchHealthLog().then(({ log }) => setLog(log)).catch(() => {}); }, []);
  const count = tasks.filter(t => t.date === date).length;
  const cons = consequences(tasks, settings.dailyLimitMin);
  const hcons = healthConsequences(tasks, log, settings.dailyLimitMin);
  const cap = dailyCapacity(log);
  const load = energyLoad(tasks, date);

  return (
    <div className="grid lg:grid-cols-[1fr_320px] gap-6 p-4 lg:p-6 pb-20 lg:pb-6">
      <div>
        <div className="flex justify-between items-center mb-4"><StatusBadge /></div>
        <p className="text-sm text-gray-400">Hello, Stevie!</p>
        <h1 className="text-2xl font-bold mb-4">You've got<br />{count} tasks today</h1>
        <div className="flex items-center gap-2 bg-gray-100 rounded-xl px-4 py-2.5 mb-6">
          <Search size={16} className="text-gray-400" />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search something..." className="bg-transparent flex-1 text-sm outline-none" />
        </div>
        {(cons.length > 0 || hcons.length > 0) && (
          <div className="mb-4 space-y-1">
            {cons.map((c, i) => <p key={i} className="text-xs text-red-600 bg-red-50 rounded-lg px-3 py-1.5">{c.type === "overdue" ? `⏰ Quá hạn -${c.lateMin} phút` : c.type === "dependency" ? "🔗 Task phụ thuộc bị ảnh hưởng" : `⚠️ Quá tải ${c.plannedMin}/${c.limitMin} phút`}</p>)}
            {hcons.map((c, i) => <p key={"h"+i} className="text-xs text-orange-700 bg-orange-50 rounded-lg px-3 py-1.5">{c.type === "energy_overload" ? `🔋 Vượt năng lượng ${c.plannedEnergy}/${c.capacity}` : `😴 Nợ ngủ ${c.sleepDeficitH}h`}</p>)}
          </div>
        )}
        <div className="mb-4 rounded-2xl border border-gray-100 p-3">
          <div className="flex justify-between text-xs mb-1"><span>Energy budget</span><span>{load}/{cap}</span></div>
          <div className="h-2 rounded-full bg-gray-100 overflow-hidden"><div className={`h-full ${load > cap ? "bg-red-500" : "bg-green-500"}`} style={{ width: `${Math.min(100, (load/cap)*100)}%` }} /></div>
        </div>
        <TaskList />
      </div>
      <div className="space-y-4">
        <ProfileCard />
        <TimeTracker />
        <WeekCalendar />
        <Timeline />
        <CheckIn />
      </div>
      {showForm && <TaskForm />}
    </div>
  );
}
