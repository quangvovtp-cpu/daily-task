import { useState } from "react";
import { ArrowUpDown } from "lucide-react";
import { useApp } from "../../store/useAppStore";
import { useUI } from "../../store/useUI";
import { progress } from "../../lib/domain";
import TaskCard from "./TaskCard";

const TABS = ["Recently", "Today", "Upcoming", "Later"] as const;
type SortKey = "updated" | "priority" | "progress" | "title" | "due";
const PRI: Record<string, number> = { high: 3, medium: 2, low: 1 };

export default function TaskList() {
  const tasks = useApp(s => s.tasks);
  const categories = useApp(s => s.categories);
  const { query, tab, date, categoryId, setTab, setCategory } = useUI();
  const [sort, setSort] = useState<SortKey>("updated");
  const [desc, setDesc] = useState(true);
  const today = new Date().toISOString().slice(0, 10);

  const filtered = tasks
    .filter(t => categoryId === "all" || t.categoryId === categoryId)
    .filter(t => !query || (t.title || "").toLowerCase().includes(query.toLowerCase()))
    .filter(t => tab === "Today" ? t.date === date : tab === "Upcoming" ? (t.date || "") > today : tab === "Later" ? !t.date : true);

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
        <h2 className="text-lg font-semibold shrink-0">My tasks</h2>
        <span className="text-[10px] text-gray-400 truncate">{sorted.length} task</span>
      </div>
      <div className="flex flex-wrap gap-1.5 mb-3 min-w-0">
        <select value={categoryId} onChange={e => setCategory(e.target.value)} className="text-xs bg-gray-100 rounded-lg px-2 py-1.5 min-w-0 flex-1 sm:flex-none">
          <option value="all">Mọi category</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={sort} onChange={e => setSort(e.target.value as SortKey)} className="text-xs bg-gray-100 rounded-lg px-2 py-1.5 min-w-0 flex-1 sm:flex-none">
          <option value="updated">Mới cập nhật</option>
          <option value="priority">Ưu tiên</option>
          <option value="progress">Tiến độ</option>
          <option value="title">Tên A-Z</option>
          <option value="due">Hạn chót</option>
        </select>
        <button onClick={() => setDesc(!desc)} className="text-xs bg-gray-100 rounded-lg px-2 py-1.5 flex items-center gap-1 shrink-0">
          <ArrowUpDown size={12} /> {desc ? "Giảm" : "Tăng"}
        </button>
      </div>
      <div className="flex gap-4 text-sm mb-4 border-b border-gray-100 pb-2 overflow-x-auto min-w-0">
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)} className={`whitespace-nowrap ${tab === t ? "text-yellow-500 font-medium" : "text-gray-400"}`}>{t}</button>
        ))}
      </div>
      <div className="space-y-3 min-w-0">
        {sorted.map(t => <TaskCard key={t.id} task={t} />)}
        {!sorted.length && <p className="text-sm text-gray-400">Chưa có task khớp bộ lọc.</p>}
      </div>
    </div>
  );
}
