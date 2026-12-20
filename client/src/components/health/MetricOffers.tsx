import { useEffect, useState } from "react";
import { Droplets, Moon, Footprints, HeartPulse, Brain, Flame } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import * as api from "../../api/client";
import { dailyCapacity } from "../../lib/domain";
import { useLang } from "../../store/useLang";


type MetricCardProps = {
  icon: LucideIcon;
  label: string;
  value: string | number;
  unit: string;
  tint: string;
};

function MetricCard({ icon: Icon, label, value, unit, tint }: MetricCardProps) {
  return (
    <div className="rounded-2xl p-3 bg-white/80 backdrop-blur border border-white shadow-sm min-w-0">
      <div className="flex items-center gap-1.5 mb-1 min-w-0">
        <Icon size={14} style={{ color: tint }} className="shrink-0" />
        <span className="text-[10px] text-gray-500 truncate">{label}</span>
      </div>
      <p className="text-lg font-bold truncate" style={{ color: tint }}>
        {value}
        <span className="text-[10px] font-normal text-gray-400 ml-0.5">{unit}</span>
      </p>
    </div>
  );
}

export default function MetricOffers() {
  const t = useLang(s => s.t);
  const [log, setLog] = useState<any>(null);
  useEffect(() => {
    const pull = () => api.fetchHealthLog().then(({ log }) => setLog(log)).catch(() => {});
    pull();
    const id = setInterval(pull, 3000);
    return () => clearInterval(id);
  }, []);
  if (!log) return (
    <div className="grad-health rounded-2xl p-4 text-xs text-gray-500 min-w-0">
      Chưa có check-in hôm nay — mở ô Daily check-in để nhận số liệu & gợi ý.
    </div>
  );
  const recovery = Math.max(0, Math.min(100, Math.round((log.sleepHours / 8) * 70 + (5 - log.stress) * 6)));
  const balance = log.mood - log.stress;
  const cap = dailyCapacity(log);
  const offers: string[] = [];
  if (log.waterMl < 2000) offers.push(`Uống thêm ${2000 - log.waterMl} ml nước`);
  if (log.sleepHours < 7) offers.push(`Ngủ sớm hơn ${Math.round((7 - log.sleepHours) * 60)} phút tối nay`);
  if (log.stress >= 4) offers.push(t("o_stress"));
  if (log.steps < 6000) offers.push(`Đi bộ thêm ${6000 - log.steps} bước`);
  if (log.exerciseMin < 20) offers.push(`Vận động nhẹ ${20 - log.exerciseMin} phút`);
  if ((log.caloriesKcal || 0) > 2500) offers.push(t("o_cal"));
  if (!offers.length) offers.push(t("o_good"));


  return (
    <div className="grad-health rounded-2xl p-4 space-y-3 min-w-0 max-w-full">
      <p className="text-sm font-semibold">Số liệu từ Daily check-in</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 min-w-0">
        <MetricCard icon={Moon} label={t("m_recovery")} value={recovery} unit="%" tint="var(--violet)" />
        <MetricCard icon={Droplets} label={t("m_water")} value={log.waterMl} unit="ml" tint="var(--sky)" />
        <MetricCard icon={Footprints} label={t("m_steps")} value={log.steps} unit="bước" tint="var(--emerald)" />
        <MetricCard icon={Flame} label={t("m_cal")} value={log.caloriesKcal || 0} unit="kcal" tint="var(--rose)" />
        <MetricCard icon={HeartPulse} label={t("m_balance")} value={balance > 0 ? `+${balance}` : balance} unit="/5" tint="var(--rose)" />
        <MetricCard icon={Brain} label={t("m_focus")} value={cap} unit="đv" tint="var(--amber)" />
      </div>
      <div className="flex flex-wrap gap-1.5 min-w-0">
        {offers.map((o, i) => (
          <span key={i} className="text-[11px] px-2.5 py-1 rounded-full bg-white border border-emerald-200 text-emerald-700">✦ {o}</span>
        ))}
      </div>
    </div>
  );
}
