import { useEffect, useMemo, useState } from "react";
import { Plus, Minus, Trash2, X, GripVertical, Undo2, Search } from "lucide-react";
import { useSpend } from "../../store/useSpend";
import type { SpendEntry } from "../../types";

const CATS = ["food", "transport", "health", "work", "fun", "other"] as const;
const CAT_COLOR: Record<string, string> = { food: "var(--amber)", transport: "var(--sky)", health: "var(--emerald)", work: "var(--violet)", fun: "var(--rose)", other: "var(--lime)" };
const BUDGET = 200;

export default function SpendPanel() {
  const { entries, loading, undo, load, refresh, adjust, add, update, remove, undoRemove, reorder } = useSpend();
  const [cur, setCur] = useState<"VND" | "USD">(() => (localStorage.getItem("cur") as any) || "VND");
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("all");
  const [sort, setSort] = useState<"order" | "amount" | "time">("order");
  const [sel, setSel] = useState<string[]>([]);
  const [drawer, setDrawer] = useState<SpendEntry | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [views, setViews] = useState<{ name: string; cat: string; sort: string }[]>(() => JSON.parse(localStorage.getItem("spendViews") || "[]"));
  const [form, setForm] = useState({ label: "", amount: 20, category: "food", kind: "expense" });

  useEffect(() => { load(); const id = setInterval(() => refresh(), 3000); return () => clearInterval(id); }, []);
  const fmt = (n: number) => cur === "VND" ? `${n}` : `${(n / 25).toFixed(1)}`;
  const unit = cur === "VND" ? "nghìn ₫" : "$";
  const toggleCur = () => { const c = cur === "VND" ? "USD" : "VND"; setCur(c); localStorage.setItem("cur", c); };

  const expense = entries.filter(e => e.kind !== "income").reduce((s, e) => s + e.amount, 0);
  const income = entries.filter(e => e.kind === "income").reduce((s, e) => s + e.amount, 0);
  const list = useMemo(() => entries
    .filter(e => cat === "all" || e.category === cat)
    .filter(e => !query || (e.label || "").toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => sort === "amount" ? b.amount - a.amount : sort === "time" ? (b.createdAt || "").localeCompare(a.createdAt || "") : a.order - b.order),
    [entries, cat, query, sort]);

  const saveView = () => { const name = prompt("Tên view?"); if (!name) return; const v = [...views, { name, cat, sort }]; setViews(v); localStorage.setItem("spendViews", JSON.stringify(v)); };
  const onDrop = (targetId: string) => { if (!dragId || dragId === targetId) return; const ids = list.map(e => e.id); const from = ids.indexOf(dragId), to = ids.indexOf(targetId); ids.splice(to, 0, ...ids.splice(from, 1)); reorder(ids); setDragId(null); };

  return (
    <div className="grad-money rounded-2xl p-4 space-y-3 min-w-0 max-w-full">
      <div className="flex justify-between items-center gap-2 min-w-0">
        <p className="text-sm font-semibold truncate">Chi tiêu hôm nay</p>
        <button onClick={toggleCur} className="text-[10px] px-2 py-1 rounded-full bg-black text-white shrink-0">{cur === "VND" ? "₫ → $" : "$ → ₫"}</button>
      </div>

      <div className="flex items-center gap-2 min-w-0">
        <button onClick={() => adjust(-1)} className="w-11 h-11 rounded-xl bg-white border border-rose-200 text-rose-600 grid place-items-center shadow-sm active:scale-95 shrink-0"><Minus size={18} /></button>
        <div className="flex-1 text-center min-w-0">
          <p className="text-3xl font-black truncate" style={{ color: expense > BUDGET ? "var(--rose)" : "var(--ink)" }}>
            {fmt(expense)}<span className="text-xs font-normal text-gray-400 ml-1">{unit}</span>
          </p>
          <p className="text-[10px] text-gray-500 truncate">/ {fmt(BUDGET)} {unit} ngân sách · thu {fmt(income)} {unit}</p>
        </div>
        <button onClick={() => adjust(1)} className="w-11 h-11 rounded-xl bg-white border border-emerald-200 text-emerald-600 grid place-items-center shadow-sm active:scale-95 shrink-0"><Plus size={18} /></button>
      </div>
      <div className="h-2 rounded-full bg-white overflow-hidden"><div className="h-full transition-all" style={{ width: `${Math.min(100, (expense / BUDGET) * 100)}%`, background: expense > BUDGET ? "var(--rose)" : "linear-gradient(90deg,var(--emerald),var(--lime))" }} /></div>

      <div className="flex flex-wrap gap-1.5 items-center min-w-0">
        <div className="flex items-center gap-1 bg-white rounded-lg px-2 py-1 flex-1 min-w-[120px]">
          <Search size={14} className="text-gray-400 shrink-0" />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="vd: cà phê, taxi..." className="bg-transparent text-xs flex-1 min-w-0 outline-none" />
        </div>
        <select value={cat} onChange={e => setCat(e.target.value)} className="text-xs bg-white rounded-lg px-2 py-1.5 border border-gray-200 min-w-0">
          <option value="all">Tất cả</option>{CATS.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={sort} onChange={e => setSort(e.target.value as any)} className="text-xs bg-white rounded-lg px-2 py-1.5 border border-gray-200 min-w-0">
          <option value="order">Thứ tự</option><option value="amount">Số tiền</option><option value="time">Mới nhất</option>
        </select>
      </div>

      <div className="flex gap-1.5 flex-wrap min-w-0">
        {views.map(v => <button key={v.name} onClick={() => { setCat(v.cat); setSort(v.sort as any); }} className="text-[10px] px-2 py-0.5 rounded-full bg-white border border-gray-200 text-gray-600">{v.name}</button>)}
        <button onClick={saveView} className="text-[10px] px-2 py-0.5 rounded-full bg-black text-white">+ lưu view</button>
        {sel.length > 0 && <button onClick={() => { remove(sel); setSel([]); }} className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500 text-white">Xóa {sel.length}</button>}
      </div>

      <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1 min-w-0">
        {loading && <p className="text-xs text-gray-400">Đang tải...</p>}
        {list.map(e => (
          <div key={e.id} draggable onDragStart={() => setDragId(e.id)} onDragOver={ev => ev.preventDefault()} onDrop={() => onDrop(e.id)} className="flex items-center gap-2 bg-white rounded-xl px-2 py-2 border border-gray-100 min-w-0">
            <GripVertical size={14} className="text-gray-300 cursor-grab shrink-0" />
            <input type="checkbox" checked={sel.includes(e.id)} onChange={ev => setSel(ev.target.checked ? [...sel, e.id] : sel.filter(x => x !== e.id))} className="shrink-0" />
            <button onClick={() => setDrawer(e)} className="flex-1 text-left min-w-0">
              <p className="text-xs font-medium truncate">{e.label}</p>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full text-white" style={{ background: CAT_COLOR[e.category] }}>{e.category}</span>
            </button>
            <span className={`text-xs font-bold shrink-0 ${e.kind === "income" ? "text-emerald-600" : "text-gray-700"}`}>{e.kind === "income" ? "+" : "−"}{fmt(e.amount)}<span className="text-[9px] font-normal text-gray-400 ml-0.5">{unit}</span></span>
            <button onClick={() => remove([e.id])} className="text-gray-300 hover:text-rose-500 shrink-0"><Trash2 size={14} /></button>
          </div>
        ))}
        {!list.length && !loading && <p className="text-xs text-gray-400">Chưa có khoản nào khớp.</p>}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-[1fr_70px_auto_auto] gap-1.5 min-w-0">
        <input value={form.label} onChange={e => setForm({ ...form, label: e.target.value })} placeholder="vd: Ăn trưa" className="col-span-2 sm:col-span-1 text-xs px-2 py-1.5 rounded-lg border border-gray-200 bg-white min-w-0" />
        <input type="number" value={form.amount} onChange={e => setForm({ ...form, amount: +e.target.value })} placeholder="0" className="text-xs px-2 py-1.5 rounded-lg border border-gray-200 bg-white min-w-0" />
        <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="text-xs px-1 py-1.5 rounded-lg border border-gray-200 bg-white min-w-0">{CATS.map(c => <option key={c}>{c}</option>)}</select>
        <button onClick={() => { if (form.label.trim()) { add(form as any); setForm({ ...form, label: "" }); } }} className="col-span-2 sm:col-span-1 px-3 py-1.5 rounded-lg bg-black text-white text-xs">Thêm</button>
      </div>

      {undo && <button onClick={undoRemove} className="w-full flex items-center justify-center gap-1 text-xs py-1.5 rounded-lg bg-black text-white"><Undo2 size={14} /> Hoàn tác xóa ({undo.length})</button>}

      {drawer && (
        <div className="fixed inset-0 z-50 flex justify-end" style={{ background: "var(--scrim)" }} onClick={() => setDrawer(null)}>
          <div className="w-full max-w-sm h-full bg-white p-4 overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-3"><p className="font-semibold text-sm">Chi tiết khoản</p><button onClick={() => setDrawer(null)}><X size={18} /></button></div>
            <label className="block text-xs text-gray-500 mb-2">Tên<input className="w-full mt-1 px-2 py-1.5 border border-gray-200 rounded-lg text-sm" value={drawer.label} placeholder="vd: Cà phê sáng" onChange={e => { setDrawer({ ...drawer, label: e.target.value }); update(drawer.id, { label: e.target.value }); }} /></label>
            <label className="block text-xs text-gray-500 mb-2">Số tiền ({unit})<input type="number" className="w-full mt-1 px-2 py-1.5 border border-gray-200 rounded-lg text-sm" value={drawer.amount} placeholder="0" onChange={e => { setDrawer({ ...drawer, amount: +e.target.value }); update(drawer.id, { amount: +e.target.value }); }} /></label>
            <label className="block text-xs text-gray-500 mb-2">Loại<select className="w-full mt-1 px-2 py-1.5 border border-gray-200 rounded-lg text-sm" value={drawer.kind} onChange={e => { setDrawer({ ...drawer, kind: e.target.value as any }); update(drawer.id, { kind: e.target.value as any }); }}><option value="expense">Chi</option><option value="income">Thu</option></select></label>
            <label className="block text-xs text-gray-500 mb-2">Nhóm<select className="w-full mt-1 px-2 py-1.5 border border-gray-200 rounded-lg text-sm" value={drawer.category} onChange={e => { setDrawer({ ...drawer, category: e.target.value as any }); update(drawer.id, { category: e.target.value as any }); }}>{CATS.map(c => <option key={c}>{c}</option>)}</select></label>
            <label className="block text-xs text-gray-500 mb-2">Ghi chú<textarea className="w-full mt-1 px-2 py-1.5 border border-gray-200 rounded-lg text-sm" rows={3} value={drawer.note || ""} placeholder="Ghi thêm thông tin..." onChange={e => { setDrawer({ ...drawer, note: e.target.value }); update(drawer.id, { note: e.target.value }); }} /></label>
            <p className="text-[10px] text-gray-400">Tạo: {new Date(drawer.createdAt).toLocaleString()}</p>
            <button onClick={() => { remove([drawer.id]); setDrawer(null); }} className="mt-3 w-full py-2 rounded-lg bg-rose-500 text-white text-xs">Xóa khoản này</button>
          </div>
        </div>
      )}
    </div>
  );
}
