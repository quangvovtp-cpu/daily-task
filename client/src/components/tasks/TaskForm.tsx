import { useState } from "react";
import { useApp } from "../../store/useAppStore";
import { useUI } from "../../store/useUI";
export default function TaskForm() {
  const { add, tasks, categories } = useApp();
  const { date, setShowForm } = useUI();
  const [f, setF] = useState({ title:"", categoryId: categories[0]?.id || "", date, startTime:"09:00", estimateMin:60, energyCost:3, dependsOn:"", nextAction:"", habitStack:"", subtasks:"" });
  const set = (k: string, v: any) => setF({ ...f, [k]: v });
  const submit = async () => {
    if (!f.title.trim()) return;
    await add({ ...f, estimateMin:+f.estimateMin, energyCost:+f.energyCost as any,
      dependsOn: f.dependsOn ? [f.dependsOn] : [],
      subtasks: f.subtasks.split("\n").filter(Boolean).map((t,i) => ({ id:"s"+Date.now()+i, title:t, done:false })) });
    setShowForm(false);
  };
  const Field = ({ label, children }: any) => <label className="block text-xs text-gray-500 mb-2">{label}{children}</label>;
  const inp = "w-full mt-1 px-2 py-1.5 border border-gray-200 rounded-lg text-sm text-gray-800";
  return (
    <div className="fixed inset-0 bg-black/40 grid place-items-center z-50 p-4" onClick={() => setShowForm(false)}>
      <div className="bg-white rounded-2xl p-4 w-full max-w-md max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <h3 className="font-semibold mb-3">+ Add task</h3>
        <Field label="Title"><input className={inp} value={f.title} placeholder="vd: Viết báo cáo tuần" onChange={e => set("title", e.target.value)} /></Field>
        <Field label="Category"><select className={inp} value={f.categoryId} onChange={e => set("categoryId", e.target.value)}>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label="Date"><input type="date" className={inp} value={f.date} onChange={e => set("date", e.target.value)} /></Field>
          <Field label="Start time"><input type="time" className={inp} value={f.startTime} onChange={e => set("startTime", e.target.value)} /></Field>
          <Field label="Estimate (phút)"><input type="number" className={inp} value={f.estimateMin} placeholder="60" onChange={e => set("estimateMin", e.target.value)} /></Field>
          <Field label="Energy 1-5"><input type="number" min={1} max={5} className={inp} value={f.energyCost} placeholder="3" onChange={e => set("energyCost", e.target.value)} /></Field>
        </div>
        <Field label="Depends on"><select className={inp} value={f.dependsOn} onChange={e => set("dependsOn", e.target.value)}><option value="">— none —</option>{tasks.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}</select></Field>
        <Field label="Next action"><input className={inp} value={f.nextAction} placeholder="vd: Mở laptop, tạo file doc" onChange={e => set("nextAction", e.target.value)} /></Field>
        <Field label="Habit stack"><input className={inp} value={f.habitStack} placeholder="vd: Sau khi đánh răng thì..." onChange={e => set("habitStack", e.target.value)} /></Field>
        <Field label="Subtasks (mỗi dòng 1 việc)"><textarea className={inp} rows={3} value={f.subtasks} placeholder="Thu thập số liệu&#10;Viết bản nháp&#10;Gửi cho quản lý" onChange={e => set("subtasks", e.target.value)} /></Field>
        <div className="flex gap-2 mt-2">
          <button onClick={() => setShowForm(false)} className="flex-1 py-2 rounded-lg border border-gray-200 text-sm">Hủy</button>
          <button onClick={submit} className="flex-1 py-2 rounded-lg bg-black text-white text-sm">Tạo task</button>
        </div>
      </div>
    </div>
  );
}
