import { useState } from "react";
import type { ReactNode } from "react";
import { useApp } from "../../store/useAppStore";
import { useUI } from "../../store/useUI";
import { useLang } from "../../store/useLang";
type FieldProps = {
  label: string;
  children: ReactNode;
};

function Field({ label, children }: FieldProps) {
  return (
    <label className="block text-xs text-gray-500 mb-2">
      {label}
      {children}
    </label>
  );
}

export default function TaskForm() {
  const { add, tasks, categories } = useApp();
  const { date, setShowForm } = useUI();
  const t = useLang(s => s.t);
  const [f, setF] = useState({ title: "", categoryId: categories[0]?.id || "", date, startTime: "09:00", estimateMin: 60, energyCost: 3, dependsOn: "", nextAction: "", habitStack: "", subtasks: "" });
  const set = (k: string, v: any) => setF({ ...f, [k]: v });
  const submit = async () => {
    if (!f.title.trim()) return;
    await add({ ...f, estimateMin: +f.estimateMin, energyCost: +f.energyCost as any,
      dependsOn: f.dependsOn ? [f.dependsOn] : [],
      subtasks: f.subtasks.split("\n").filter(Boolean).map((x, i) => ({ id: "s" + Date.now() + i, title: x, done: false })) });
    setShowForm(false);
  };
  const inp = "w-full mt-1 px-2 py-1.5 border border-gray-200 rounded-lg text-sm text-gray-800";
  return (
    <div className="fixed inset-0 bg-black/40 grid place-items-center z-50 p-4" onClick={() => setShowForm(false)}>
      <div className="bg-white rounded-2xl p-4 w-full max-w-md max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <h3 className="font-semibold mb-3">+ {t("tf_create")}</h3>
        <Field label={t("tf_title")}><input className={inp} value={f.title} placeholder={t("tf_title")} onChange={e => set("title", e.target.value)} /></Field>
        <Field label={t("tf_category")}><select className={inp} value={f.categoryId} onChange={e => set("categoryId", e.target.value)}>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label={t("tf_date")}><input type="date" className={inp} value={f.date} onChange={e => set("date", e.target.value)} /></Field>
          <Field label={t("tf_start")}><input type="time" className={inp} value={f.startTime} onChange={e => set("startTime", e.target.value)} /></Field>
          <Field label={t("tf_estimate")}><input type="number" className={inp} value={f.estimateMin} placeholder="60" onChange={e => set("estimateMin", e.target.value)} /></Field>
          <Field label={t("tf_energy")}><input type="number" min={1} max={5} className={inp} value={f.energyCost} placeholder="3" onChange={e => set("energyCost", e.target.value)} /></Field>
        </div>
        <Field label={t("tf_depends")}><select className={inp} value={f.dependsOn} onChange={e => set("dependsOn", e.target.value)}><option value="">{t("tf_none")}</option>{tasks.map(x => <option key={x.id} value={x.id}>{x.title}</option>)}</select></Field>
        <Field label={t("tf_next")}><input className={inp} value={f.nextAction} onChange={e => set("nextAction", e.target.value)} /></Field>
        <Field label={t("tf_habit")}><input className={inp} value={f.habitStack} onChange={e => set("habitStack", e.target.value)} /></Field>
        <Field label={t("tf_subtasks")}><textarea className={inp} rows={3} value={f.subtasks} onChange={e => set("subtasks", e.target.value)} /></Field>
        <div className="flex gap-2 mt-2">
          <button onClick={() => setShowForm(false)} className="flex-1 py-2 rounded-lg border border-gray-200 text-sm">{t("tf_cancel")}</button>
          <button onClick={submit} className="flex-1 py-2 rounded-lg bg-black text-white text-sm">{t("tf_create")}</button>
        </div>
      </div>
    </div>
  );
}
