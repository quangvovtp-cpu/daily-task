import { useEffect, useState } from "react";
import * as api from "../../api/client";
import { useLang } from "../../store/useLang";
const FIELDS = [
  { k: "sleepHours", label: "f_sleep", unit: "u_h", max: 14, def: "7" },
  { k: "sleepQuality", label: "f_sleepq", unit: "u_score", max: 5, def: "3" },
  { k: "steps", label: "f_steps", unit: "u_steps", def: "0" },
  { k: "exerciseMin", label: "f_exercise", unit: "u_min", def: "0" },
  { k: "waterMl", label: "f_water", unit: "u_ml", def: "0" },
  { k: "mealsCount", label: "f_meals", unit: "u_meals", def: "3" },
  { k: "caloriesKcal", label: "f_calories", unit: "u_kcal", def: "0" },
  { k: "mealsQuality", label: "f_mealsq", unit: "u_score", max: 5, def: "3" },
  { k: "mood", label: "f_mood", unit: "u_score", max: 5, def: "3" },
  { k: "stress", label: "f_stress", unit: "u_score", max: 5, def: "3" },
] as { k: string; label: string; unit: string; max?: number; def: string }[];
export default function CheckIn() {
  const t = useLang(s => s.t);
  const [f, setF] = useState<Record<string, string>>(() => Object.fromEntries(FIELDS.map(x => [x.k, x.def])));
  const [saved, setSaved] = useState(false);
  useEffect(() => { api.fetchHealthLog().then(({ log }) => { if (log) { setF(Object.fromEntries(FIELDS.map(x => [x.k, String(log[x.k] ?? x.def)]))); setSaved(true); } }).catch(() => {}); }, []);
  const onFocus = (k: string, def: string) => { if (f[k] === def || f[k] === "0") setF({ ...f, [k]: "" }); };
  const onBlur = (k: string) => { if ((f[k] || "").trim() === "") setF({ ...f, [k]: "0" }); };
  const save = async () => { await api.saveHealthLog(Object.fromEntries(FIELDS.map(x => [x.k, Number(f[x.k]) || 0]))); setSaved(true); };
  return (
    <div className="rounded-2xl border border-gray-100 p-4 space-y-2 min-w-0">
      <div className="flex justify-between items-center"><p className="text-sm font-semibold">{t("checkin")}</p>{saved && <span className="text-[10px] text-green-600">✓ {t("saved")}</span>}</div>
      {FIELDS.map(x => (
        <label key={x.k} className="flex items-center justify-between gap-2 text-xs min-w-0">
          <span className="text-gray-500 truncate">{t(x.label)}</span>
          <span className="flex items-center gap-1 shrink-0">
            <input type="number" inputMode="decimal" value={f[x.k]} min={0} max={x.max}
              onFocus={() => onFocus(x.k, x.def)} onBlur={() => onBlur(x.k)}
              onChange={e => { setF({ ...f, [x.k]: e.target.value }); setSaved(false); }}
              className="w-20 px-2 py-1 border border-gray-200 rounded-lg text-right bg-white" />
            <span className="text-[10px] text-gray-400 w-10">{t(x.unit)}</span>
          </span>
        </label>
      ))}
      <button onClick={save} className="w-full bg-black text-white text-xs py-2 rounded-lg mt-1">{t("save")}</button>
    </div>
  );
}
