import { useEffect, useState } from "react";
import * as api from "../../api/client";

export default function CheckIn() {
  const [f, setF] = useState({ sleepHours: 7, sleepQuality: 3, steps: 0, exerciseMin: 0, waterMl: 0, mealsQuality: 3, mood: 3, stress: 3 });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.fetchHealthLog().then(({ log }) => { if (log) { setF(log); setSaved(true); } }).catch(() => {});
  }, []);

  const num = (k: keyof typeof f) => (e: any) => setF({ ...f, [k]: Number(e.target.value) });
  const save = async () => { await api.saveHealthLog(f); setSaved(true); };

  const Row = ({ label, k, max, placeholder }: { label: string; k: keyof typeof f; max?: number; placeholder: string }) => (
    <label className="flex items-center justify-between gap-2 text-xs">
      <span className="text-gray-500">{label}</span>
      <input type="number" value={f[k] as number} min={0} max={max} onChange={num(k)} placeholder={placeholder}
        className="w-20 px-2 py-1 border border-gray-200 rounded-lg text-right" />
    </label>
  );

  return (
    <div className="rounded-2xl border border-gray-100 p-4 space-y-2">
      <div className="flex justify-between items-center">
        <p className="text-sm font-semibold">Daily check-in</p>
        {saved && <span className="text-[10px] text-green-600">✓ đã lưu</span>}
      </div>
      <Row label="Ngủ (giờ)" k="sleepHours" max={14} placeholder="vd: 7.5" />
      <Row label="Chất lượng ngủ 1-5" k="sleepQuality" max={5} placeholder="1-5" />
      <Row label="Bước chân" k="steps" placeholder="vd: 6000" />
      <Row label="Vận động (phút)" k="exerciseMin" placeholder="vd: 30" />
      <Row label="Nước (ml)" k="waterMl" placeholder="vd: 2000" />
      <Row label="Ăn uống 1-5" k="mealsQuality" max={5} placeholder="1-5" />
      <Row label="Tâm trạng 1-5" k="mood" max={5} placeholder="1-5" />
      <Row label="Căng thẳng 1-5" k="stress" max={5} placeholder="1-5" />
      <button onClick={save} className="w-full bg-black text-white text-xs py-2 rounded-lg mt-1">Lưu check-in</button>
    </div>
  );
}
