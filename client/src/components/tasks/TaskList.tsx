import { useState } from "react";
import { ArrowUpDown } from "lucide-react";
import { useApp } from "../../store/useAppStore";
import { useUI } from "../../store/useUI";
import { useLang } from "../../store/useLang";
import { progress } from "../../lib/domain";
import TaskCard from "./TaskCard";
const TABS = [{ k: "tab_recent", v: "Recently" }, { k: "tab_today", v: "Today" }, { k: "tab_upcoming", v: "Upcoming" }, { k: "tab_later", v: "Later" }] as const;
type SortKey = "updated" | "priority" | "progress" | "title" | "due";
const PRI: Record<string, number> = { high: 3, medium: 2, low: 1 };
export default function TaskList() {
  const tasks = useApp(s => s.tasks);
  const categories = useApp(s => s.categories);
  const { query, tab, date, categoryId, setTab, setCategory } = useUI();
  const t = useLang(s => s.t);
  const [sort, setSort] = useState<SortKey>("updated");
  const [desc, setDesc] = useState(true);
  const today = new Date().toISOString().slice(0, 10);
  const filtered = tasks
    .filter(x => categoryId === "all" || x.categoryId === categoryId)
    .filter(x => !query || (x.title || "").toLowerCase().includes(query.toLowerCase()))
    .filter(x => tab === "Today" ? x.date === date : tab === "Upcoming" ? (x.date || "") > today : tab === "Later" ? !x.date : true);
  const sorted = [...filtered].sort((a, b) => {
    let v = 0;
    if (sort === "updated") v = (b.updatedAt || "").localeCompare(a.updatedAt || "");
    else if (sort === "priority") v = (PRI[b.priority] || 0) - (PRI[a.priority] || 0);
    else if (sort === "progress") v = progress(b) - progress(a);
    else if (sort === "title") v = (a.title || "").localeCompare(b.title || "");
    else v = (a.dueAt || "9999").localeCompare(b.dueAt || "9999");
    return desc ? v : -v;
  });
  return (
    <div className="min-w-0 max-w-full">
      <div className="flex items-center justify-between gap-2 mb-3 min-w-0">
        <h2 className="text-lg font-semibold shrink-0">{t("mytasks")}</h2>
        <span className="text-[10px] text-gray-400 truncate">{sorted.length}</span>
      </div>
      <div className="flex flex-wrap gap-1.5 mb-3 min-w-0">
        <select value={categoryId} onChange={e => setCategory(e.target.value)} className="text-xs bg-gray-100 rounded-lg px-2 py-1.5 min-w-0 flex-1 sm:flex-none">
          <option value="all">{t("all")}</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={sort} onChange={e => setSort(e.target.value as SortKey)} className="text-xs bg-gray-100 rounded-lg px-2 py-1.5 min-w-0 flex-1 sm:flex-none">
          <option value="updated">{t("tl_updated")}</option><option value="priority">{t("tl_priority")}</option><option value="progress">{t("tl_progress")}</option><option value="title">{t("tl_title")}</option><option value="due">{t("tl_due")}</option>
        </select>
        <button onClick={() => setDesc(!desc)} className="text-xs bg-gray-100 rounded-lg px-2 py-1.5 flex items-center gap-1 shrink-0"><ArrowUpDown size={12} /> {desc ? "↓" : "↑"}</button>
      </div>
      <div className="flex gap-4 text-sm mb-4 border-b border-gray-100 pb-2 overflow-x-auto min-w-0">
        {TABS.map(x => <button key={x.v} onClick={() => setTab(x.v)} className={`whitespace-nowrap ${tab === x.v ? "text-yellow-500 font-medium" : "text-gray-400"}`}>{t(x.k)}</button>)}
      </div>
      <div className="space-y-3 min-w-0">
        {sorted.map(x => <TaskCard key={x.id} task={x} />)}
        {!sorted.length && <p className="text-sm text-gray-400">{t("noTasks")}</p>}
      </div>
    </div>
  );
}
