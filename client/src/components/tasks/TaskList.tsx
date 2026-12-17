import { useApp } from "../../store/useAppStore";
import { useUI } from "../../store/useUI";
import TaskCard from "./TaskCard";
const TABS = ["Recently","Today","Upcoming","Later"] as const;
export default function TaskList() {
  const tasks = useApp(s => s.tasks);
  const { query, tab, date, categoryId, setTab } = useUI();
  const today = new Date().toISOString().slice(0,10);
  const filtered = tasks
    .filter(t => categoryId === "all" || t.categoryId === categoryId)
    .filter(t => !query || t.title.toLowerCase().includes(query.toLowerCase()))
    .filter(t => tab === "Today" ? t.date === date : tab === "Upcoming" ? (t.date||"") > today : tab === "Later" ? !t.date : true)
    .sort((a,b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));
  return (
    <div>
      <h2 className="text-lg font-semibold mb-3">My tasks</h2>
      <div className="flex gap-4 text-sm mb-4 border-b border-gray-100 pb-2 overflow-x-auto">
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)} className={`whitespace-nowrap ${tab === t ? "text-yellow-500 font-medium" : "text-gray-400"}`}>{t}</button>
        ))}
      </div>
      <div className="space-y-3">
        {filtered.map(t => <TaskCard key={t.id} task={t} />)}
        {!filtered.length && <p className="text-sm text-gray-400">Chưa có task khớp bộ lọc.</p>}
      </div>
    </div>
  );
}
