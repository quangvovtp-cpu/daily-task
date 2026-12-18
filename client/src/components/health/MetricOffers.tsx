import { useEffect, useState } from "react";
import { Droplets, Moon, Footprints, HeartPulse, Brain, Gauge } from "lucide-react";
import * as api from "../../api/client";
import { dailyCapacity } from "../../lib/domain";

export default function MetricOffers() {
  const [log, setLog] = useState<any>(null);
  useEffect(() => { api.fetchHealthLog().then(({ log }) => setLog(log)).catch(() => {}); }, []);
  if (!log) return (
    <div className="grad-health rounded-2xl p-4 text-xs text-gray-500 min-w-0">
      Chưa có check-in hôm nay — mở ô Daily check-in để nhận số liệu & gợi ý.
    </div>
  );
  const hydration = Math.min(100, Math.round((log.waterMl / 2000) * 100));
  const activity = Math.min(100, Math.round(((log.steps / 8000) * 0.6 + (log.exerciseMin / 30) * 0.4) * 100));
  const recovery = Math.max(0, Math.min(100, Math.round((log.sleepHours / 8) * 70 + (5 - log.stress) * 6)));
  const balance = log.mood - log.stress;
  const cap = dailyCapacity(log);
  const offers: string[] = [];
  if (log.waterMl < 2000) offers.push(`Uống thêm ${2000 - log.waterMl} ml nước`);
  if (log.sleepHours < 7) offers.push(`Ngủ sớm hơn ${Math.round((7 - log.sleepHours) * 60)} phút tối nay`);
  if (log.stress >= 4) offers.push("Đi bộ 10 phút + hít thở 4-7-8 để hạ stress");
  if (log.steps < 6000) offers.push(`Đi bộ thêm ${6000 - log.steps} bước`);
  if (log.exerciseMin < 20) offers.push(`Vận động nhẹ ${20 - log.exerciseMin} phút`);
  if (!offers.length) offers.push("Giữ nhịp hiện tại — cơ thể đang ở vùng tốt 🎉");

  const Card = ({ icon: I, label, value, tint }: any) => (
    <div className="rounded-2xl p-3 bg-white/80 backdrop-blur border border-white shadow-sm min-w-0">
      <div className="flex items-center gap-1.5 mb-1 min-w-0"><I size={14} style={{ color: tint }} className="shrink-0" /><span className="text-[10px] text-gray-500 truncate">{label}</span></div>
      <p className="text-lg font-bold truncate" style={{ color: tint }}>{value}</p>
    </div>
  );
  return (
    <div className="grad-health rounded-2xl p-4 space-y-3 min-w-0 max-w-full">
      <p className="text-sm font-semibold">Số liệu từ Daily check-in</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 min-w-0">
        <Card icon={Moon} label="Phục hồi" value={`${recovery}%`} tint="var(--violet)" />
        <Card icon={Droplets} label="Nước" value={`${hydration}%`} tint="var(--sky)" />
        <Card icon={Footprints} label="Vận động" value={`${activity}%`} tint="var(--emerald)" />
        <Card icon={HeartPulse} label="Mood−Stress" value={balance > 0 ? `+${balance}` : balance} tint="var(--rose)" />
        <Card icon={Brain} label="Focus" value={cap} tint="var(--amber)" />
        <Card icon={Gauge} label="Ngủ" value={`${log.sleepHours}h`} tint="var(--violet)" />
      </div>
      <div className="flex flex-wrap gap-1.5 min-w-0">
        {offers.map((o, i) => (
          <span key={i} className="text-[11px] px-2.5 py-1 rounded-full bg-white border border-emerald-200 text-emerald-700">✦ {o}</span>
        ))}
      </div>
    </div>
  );
}
