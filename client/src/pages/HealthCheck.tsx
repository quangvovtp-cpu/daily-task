import { useState } from "react";
import * as api from "../api/client";
import StatusBadge from "../components/layout/StatusBadge";

export default function HealthCheck() {
  const [name, setName] = useState("");
  const [consent, setConsent] = useState(false);
  const [f, setF] = useState({ sleepHours: 7, sleepQuality: 3, steps: 0, exerciseMin: 0, waterMl: 0, mealsQuality: 3, mood: 3, stress: 3 });
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");
  const [sum, setSum] = useState<any>(null);

  const num = (k: keyof typeof f) => (e: any) => setF({ ...f, [k]: Number(e.target.value) });
  const submit = async () => {
    setErr("");
    try {
      await api.saveHealthCheck({ ...f, respondentName: name, consent });
      setDone(true); setSum(await api.fetchHealthSummary());
    } catch (e: any) {
      setErr(e?.data?.error === "consent_required" ? "Bạn cần tích đồng ý."
        : e?.data?.error === "name_required" ? "Nhập nickname." : String(e?.message || e));
    }
  };
  const Row = ({ label, k, max, placeholder }: { label: string; k: keyof typeof f; max?: number; placeholder: string }) => (
    <label className="flex justify-between items-center gap-2 text-sm">
      <span className="text-gray-600">{label}</span>
      <input type="number" min={0} max={max} value={f[k] as number} onChange={num(k)} placeholder={placeholder} className="w-24 px-2 py-1 border border-gray-200 rounded-lg text-right" />
    </label>
  );

  return (
    <div className="p-4 lg:p-6 max-w-xl mx-auto pb-20 lg:pb-6">
      <div className="flex justify-between items-center mb-4"><h1 className="text-2xl font-bold">Health Check</h1><StatusBadge /></div>
      {done ? (
        <div className="bg-green-50 border border-green-100 rounded-2xl p-6 text-center">
          <p className="text-lg font-semibold text-green-700">Cảm ơn {name}! 🎉</p>
          <p className="text-sm text-green-600 mt-1">Đã lưu vào MongoDB.</p>
          {sum && <p className="text-xs text-gray-500 mt-3">{sum.responses} người tham gia · ngủ TB {sum.avgSleep}h · mood TB {sum.avgMood}</p>}
        </div>
      ) : (
        <div className="bg-white border border-gray-100 rounded-2xl p-4 space-y-3">
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Tên hoặc biệt danh của bạn (vd: Lan, Minh)" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
          <Row label="Ngủ (giờ)" k="sleepHours" max={14} placeholder="vd: 7" />
          <Row label="Chất lượng ngủ 1-5" k="sleepQuality" max={5} placeholder="1-5" />
          <Row label="Bước chân" k="steps" placeholder="vd: 8000" />
          <Row label="Vận động (phút)" k="exerciseMin" placeholder="vd: 30" />
          <Row label="Nước (ml)" k="waterMl" placeholder="vd: 2000" />
          <Row label="Ăn uống 1-5" k="mealsQuality" max={5} placeholder="1-5" />
          <Row label="Tâm trạng 1-5" k="mood" max={5} placeholder="1-5" />
          <Row label="Căng thẳng 1-5" k="stress" max={5} placeholder="1-5" />
          <label className="flex items-start gap-2 text-xs text-gray-500">
            <input type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} className="mt-0.5" />
            Tôi đồng ý cho lưu câu trả lời (nickname) vào cơ sở dữ liệu để tổng hợp thống kê sức khỏe.
          </label>
          {err && <p className="text-xs text-red-600">{err}</p>}
          <button onClick={submit} className="w-full bg-black text-white py-2.5 rounded-xl text-sm font-medium">Gửi kết quả</button>
        </div>
      )}
    </div>
  );
}
