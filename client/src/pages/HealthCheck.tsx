import { useEffect, useState } from "react";
import * as api from "../api/client";
import StatusBadge from "../components/layout/StatusBadge";
import { RingGauge, DonutChart } from "../components/health/Donut";
import { useWorkspace } from "../store/useWorkspace";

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

export default function HealthCheck() {
  const nickname = useWorkspace(s => s.nickname);
  const [log, setLog] = useState<any>(null);
  const [name, setName] = useState("");
  const [consent, setConsent] = useState(false);
  const [f, setF] = useState<Record<string, string>>(() => Object.fromEntries(FIELDS.map(x => [x.k, x.def])));
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");
  const [sum, setSum] = useState<any>(null);

  useEffect(() => {
    const pull = () => api.fetchHealthLog().then(({ log }) => { if (log) { setLog(log); setF(Object.fromEntries(FIELDS.map(x => [x.k, String(log[x.k] ?? x.def)]))); } }).catch(() => {});
    pull(); const id = setInterval(pull, 3000); return () => clearInterval(id);
  }, []);
  useEffect(() => { if (!done) return; const id = setInterval(() => api.fetchHealthSummary().then(setSum).catch(() => {}), 3000); return () => clearInterval(id); }, [done]);

  const onFocus = (k: string, def: string) => { if (f[k] === def || f[k] === "0") setF({ ...f, [k]: "" }); };
  const onBlur = (k: string) => { if ((f[k] || "").trim() === "") setF({ ...f, [k]: "0" }); };
  const save = async () => { const payload = Object.fromEntries(FIELDS.map(x => [x.k, Number(f[x.k]) || 0])); await api.saveHealthLog(payload); setLog(payload); };
  const submit = async () => {
    setErr("");
    try { const payload = Object.fromEntries(FIELDS.map(x => [x.k, Number(f[x.k]) || 0]));
      await api.saveHealthCheck({ ...payload, respondentName: name || nickname, consent }); setDone(true); setSum(await api.fetchHealthSummary());
    } catch (e: any) { setErr(e?.data?.error === "consent_required" ? "Bạn cần tích đồng ý." : e?.data?.error === "name_required" ? "Nhập nickname." : String(e?.message || e)); }
  };

  const L = log || {};
  return (
    <div className="p-4 lg:p-6 max-w-2xl mx-auto pb-20 lg:pb-6 min-w-0 space-y-4">
      <div className="flex justify-between items-center"><h1 className="text-2xl font-bold">Health · {nickname}</h1><StatusBadge /></div>

      <div className="grad-health rounded-2xl p-4 space-y-4 min-w-0">
        <p className="text-sm font-semibold">Dashboard hình tròn</p>
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 min-w-0">
          <RingGauge value={L.sleepHours || 0} max={8} label="Ngủ" unit="giờ" color="var(--violet)" />
          <RingGauge value={L.waterMl || 0} max={2000} label="Nước" unit="ml" color="var(--sky)" />
          <RingGauge value={L.steps || 0} max={8000} label="Bước" unit="bước" color="var(--emerald)" />
          <RingGauge value={L.exerciseMin || 0} max={30} label="Vận động" unit="phút" color="var(--amber)" />
          <RingGauge value={L.caloriesKcal || 0} max={2500} label="Calo" unit="kcal" color="var(--rose)" />
        </div>
        <DonutChart title="Cân bằng tinh thần" center={`${(L.mood || 0) + (L.stress || 0)}`}
          segments={[
            { label: "Tâm trạng", value: L.mood || 0, color: "var(--emerald)" },
            { label: "Căng thẳng", value: L.stress || 0, color: "var(--rose)" },
            { label: "Chất lượng ngủ", value: L.sleepQuality || 0, color: "var(--violet)" },
            { label: "Chất lượng ăn", value: L.mealsQuality || 0, color: "var(--amber)" },
          ]} />
      </div>

      {done ? (
        <div className="bg-green-50 border border-green-100 rounded-2xl p-6 text-center">
          <p className="text-lg font-semibold text-green-700">Cảm ơn {name || nickname}! 🎉</p>
          <p className="text-sm text-green-600 mt-1">Đã lưu vào không gian riêng của bạn.</p>
          {sum && <p className="text-xs text-gray-500 mt-3">{sum.responses} lượt gửi · ngủ TB {sum.avgSleep} giờ · calo TB {sum.avgCalories} kcal</p>}
        </div>
      ) : (
        <div className="bg-white border border-gray-100 rounded-2xl p-4 space-y-3 min-w-0">
          <input value={name} onChange={e => setName(e.target.value)} placeholder={`Nickname (mặc định: ${nickname})`} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
          {FIELDS.map(x => (
            <label key={x.k} className="flex justify-between items-center gap-2 text-sm min-w-0">
              <span className="text-gray-600 truncate">{x.label}</span>
              <span className="flex items-center gap-1 shrink-0">
                <input type="number" inputMode="decimal" min={0} max={x.max} value={f[x.k]}
                  onFocus={() => onFocus(x.k, x.def)} onBlur={() => onBlur(x.k)}
                  onChange={e => setF({ ...f, [x.k]: e.target.value })}
                  className="w-24 px-2 py-1 border border-gray-200 rounded-lg text-right bg-white" />
                <span className="text-[10px] text-gray-400 w-8">{x.unit}</span>
              </span>
            </label>
          ))}
          <label className="flex items-start gap-2 text-xs text-gray-500">
            <input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} className="mt-0.5" />
            Tôi đồng ý lưu câu trả lời vào không gian riêng để tổng hợp thống kê.
          </label>
          {err && <p className="text-xs text-red-600">{err}</p>}
          <div className="flex gap-2">
            <button onClick={save} className="flex-1 bg-gray-100 text-gray-700 py-2.5 rounded-xl text-sm font-medium">Lưu check-in</button>
            <button onClick={submit} className="flex-1 bg-black text-white py-2.5 rounded-xl text-sm font-medium">Gửi kết quả</button>
          </div>
        </div>
      )}
    </div>
  );
}
