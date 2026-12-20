import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { useApp } from "../store/useAppStore";
import { useUI } from "../store/useUI";
import { useSpend } from "../store/useSpend";
import { useNotify } from "../store/useNotify";
import { useLang } from "../store/useLang";
import { useWorkspace } from "../store/useWorkspace";
import { consequences, healthConsequences, dailyCapacity, energyLoad } from "../lib/domain";
import * as api from "../api/client";
import TaskList from "../components/tasks/TaskList";
import TaskForm from "../components/tasks/TaskForm";
import TimeTracker from "../components/tracker/TimeTracker";
import WeekCalendar from "../components/tracker/WeekCalendar";
import Timeline from "../components/tracker/Timeline";
import CheckIn from "../components/health/CheckIn";
import MetricOffers from "../components/health/MetricOffers";
import SpendPanel from "../components/spend/SpendPanel";
import ProfileCard from "../components/layout/ProfileCard";
import AnalyticsBoard from "../components/layout/AnalyticsBoard";
import IdentityChip from "../components/layout/IdentityChip";

const BUDGET = 200;

export default function Dashboard() {
  const { tasks, settings, check } = useApp();
  const { query, setQuery, date, showForm } = useUI();
  const spendEntries = useSpend(s => s.entries);
  const scan = useNotify(s => s.scan);
  const t = useLang(s => s.t);
  const nickname = useWorkspace(s => s.nickname);
  const [log, setLog] = useState<any>(null);

  useEffect(() => { check(); api.fetchHealthLog().then(({ log }) => setLog(log)).catch(() => {}); }, [check]);
  const spendTotal = spendEntries.filter(e => e.kind !== "income").reduce((s, e) => s + e.amount, 0);
  useEffect(() => { scan(tasks, log, settings, spendTotal, BUDGET); }, [scan, tasks, log, settings, spendTotal]);

  const count = tasks.filter(x => x.date === date).length;
  const cons = consequences(tasks, settings.dailyLimitMin);
  const hcons = healthConsequences(tasks, log, settings.dailyLimitMin);
  const cap = dailyCapacity(log);
  const load = energyLoad(tasks, date);

  return (
    <div className="grid lg:grid-cols-[minmax(0,1fr)_340px] gap-6 px-4 sm:px-6 py-4 lg:py-6 pb-24 lg:pb-6 min-w-0 max-w-full">
      <div className="min-w-0 max-w-full">
        <div className="flex justify-between items-center mb-4 min-w-0"><IdentityChip /></div>

        <div className="grad-hero rounded-2xl p-4 mb-4 min-w-0">
          <p className="text-sm text-gray-500">{t("greet", { name: nickname || "Guest" })}</p>
          <h1 className="text-2xl font-bold mb-2 break-words">{t("tasksToday", { n: count })}</h1>
          <p className="text-xs text-gray-600 leading-relaxed">{t("heroDesc")}</p>
        </div>

        <div className="flex items-center gap-2 bg-gray-100 rounded-full px-3 h-9 mb-4 min-w-0 max-w-full">
          <Search size={14} className="text-gray-400 shrink-0" />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder={t("search")} className="bg-transparent flex-1 min-w-0 text-xs outline-none h-full" />
          {query && <button onClick={() => setQuery("")} className="text-[10px] text-gray-400 shrink-0">✕</button>}
        </div>

        {(cons.length > 0 || hcons.length > 0) && (
          <div className="mb-4 space-y-1 min-w-0">
            {cons.map((c, i) => (
              <p key={i} className="text-xs text-red-600 bg-red-50 rounded-lg px-3 py-1.5 break-words">
                {c.type === "overdue" ? `⏰ ${c.lateMin} min` : c.type === "dependency" ? "🔗 dependency" : `⚠️ ${c.plannedMin}/${c.limitMin}`}
              </p>
            ))}
            {hcons.map((c, i) => (
              <p key={"h" + i} className="text-xs text-orange-700 bg-orange-50 rounded-lg px-3 py-1.5 break-words">
                {c.type === "energy_overload" ? `🔋 ${c.plannedEnergy}/${c.capacity}` : `😴 ${c.sleepDeficitH}h`}
              </p>
            ))}
          </div>
        )}

        <div className="mb-4 rounded-2xl border border-gray-100 p-3 min-w-0">
          <div className="flex justify-between text-xs mb-1 gap-2 min-w-0">
            <span className="truncate">{t("energy")}</span><span className="shrink-0">{load}/{cap}</span>
          </div>
          <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
            <div className={`h-full ${load > cap ? "bg-red-500" : "bg-green-500"}`} style={{ width: `${Math.min(100, (load / cap) * 100)}%` }} />
          </div>
        </div>

        <div className="mb-4 min-w-0"><MetricOffers /></div>
        <TaskList />
        <AnalyticsBoard />
      </div>

      <div className="space-y-4 min-w-0 max-w-full">
        <ProfileCard />
        <TimeTracker />
        <WeekCalendar />
        <Timeline />
        <SpendPanel />
        <CheckIn />
      </div>

      {showForm && <TaskForm />}
    </div>
  );
}
