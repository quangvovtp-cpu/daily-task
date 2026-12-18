import { useEffect, useState } from "react";
import * as api from "../../api/client";

const FIELDS = [
  { k: "sleepHours", label: "Ngủ", unit: "giờ", max: 14, def: "7" },
  { k: "sleepQuality", label: "Chất lượng ngủ", unit: "/5", max: 5, def: "3" },
  { k: "steps", label: "Bước chân", unit: "bước", def: "0" },
  { k: "exerciseMin", label: "Vận động / chạy", unit: "phút", def: "0" },
  { k: "waterMl", label: "Nước", unit: "ml", def: "0" },
  { k: "mealsCount", label: "Số bữa ăn", unit: "bữa", def: "3" },
  { k: "caloriesKcal", label: "Calo nạp", unit: "kcal", def: "0" },
  { k: "mealsQuality", label: "Chất lượng ăn", unit: "/5", max: 5, def: "3" },
  { k: "mood", label: "Tâm trạng", unit: "/5", max: 5, def: "3" },
  { k: "stress", label: "Căng thẳng", unit: "/5", max: 5, def: "3" },
] as { k: string; label: string; unit: string; max?: number; def: string }[];

export default function CheckIn() {
  const [f, setF] = useState<Record<string, string>>(() => Object.fromEntries(FIELDS.map(x => [x.k, x.def])));
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.fetchHealthLog().then(({ log }) => {
      if (log) { setF(Object.fromEntries(FIELDS.map(x => [x.k, String(log[x.k] ?? x.def)]))); setSaved(true); }
    }).catch(() => {});
  }, []);

  const onFocus = (k: string, def: string) => { if (f[k] === def || f[k] === "0") setF({ ...f, [k]: "" }); };
  const onBlur = (k: string) => { if ((f[k] || "").trim() === "") setF({ ...f, [k]: "0" }); };
  const save = async () => {
    const payload = Object.fromEntries(FIELDS.map(x => [x.k, Number(f[x.k]) || 0]));
    await api.saveHealthLog(payload); setSaved(true);
  };

  return (
    <div className="rounded-2xl border border-gray-100 p-4 space-y-2 min-w-0">
      <div className="flex justify-between items-center">
        <p className="text-sm font-semibold">Daily check-in</p>
        {saved && <span className="text-[10px] text-green-600">✓ đã lưu</span>}
      </div>
      {FIELDS.map(x => (
        <label key={x.k} className="flex items-center justify-between gap-2 text-xs min-w-0">
          <span className="text-gray-500 truncate">{x.label}</span>
          <span className="flex items-center gap-1 shrink-0">
            <input type="number" inputMode="decimal" value={f[x.k]} min={0} max={x.max}
              onFocus={() => onFocus(x.k, x.def)} onBlur={() => onBlur(x.k)}
              onChange={e => { setF({ ...f, [x.k]: e.target.value }); setSaved(false); }}
              className="w-20 px-2 py-1 border border-gray-200 rounded-lg text-right bg-white" />
            <span className="text-[10px] text-gray-400 w-8">{x.unit}</span>
          </span>
        </label>
      ))}
      <button onClick={save} className="w-full bg-black text-white text-xs py-2 rounded-lg mt-1">Lưu check-in</button>
    </div>
  );
}
