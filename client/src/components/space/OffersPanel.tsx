import { useEffect, useState } from "react";
import { Sparkles, ArrowRight } from "lucide-react";
import * as api from "../../api/client";
import { useLang } from "../../store/useLang";
import { useRoute } from "../../store/useRoute";
const CTA: Record<string, { page: any; key: string }> = {
  o_sleep_low: { page: "checkup", key: "of_cta_health" }, o_water_low: { page: "checkup", key: "of_cta_health" },
  o_steps_low: { page: "checkup", key: "of_cta_health" }, o_stress_high: { page: "checkup", key: "of_cta_health" },
  o_cal_high: { page: "checkup", key: "of_cta_health" }, o_spend_over: { page: "space", key: "of_cta_spend" },
  o_spend_cat: { page: "space", key: "of_cta_spend" }, o_tasks_overdue: { page: "dashboard", key: "of_cta_tasks" },
  o_tasks_stalled: { page: "dashboard", key: "of_cta_tasks" },
};
const PRIO: Record<number, string> = { 1: "var(--rose)", 2: "var(--amber)", 3: "var(--sky)", 4: "var(--emerald)" };
export default function OffersPanel() {
  const t = useLang(s => s.t);
  const go = useRoute(s => s.go);
  const [offers, setOffers] = useState<any[]>([]);
  useEffect(() => { api.meOffers().then(r => setOffers(r.offers || [])).catch(() => setOffers([])); }, []);
  return (
    <div className="grad-money rounded-2xl p-4 min-w-0 space-y-2">
      <p className="text-sm font-semibold flex items-center gap-2"><Sparkles size={16} style={{ color: "var(--amber)" }} /> {t("of_title")}</p>
      {offers.map(o => {
        const cta = CTA[o.kind];
        return (
          <div key={o.id} className="flex items-center gap-2 bg-white/85 border border-white rounded-xl px-3 py-2 min-w-0">
            <span className="w-1.5 h-8 rounded-full shrink-0" style={{ background: PRIO[o.priority] || "var(--violet)" }} />
            <p className="text-xs flex-1 min-w-0 break-words">{t(o.kind, o.params)}</p>
            {cta && (
              <button onClick={() => go(cta.page)} className="flex items-center gap-1 text-[10px] px-2 py-1 rounded-lg bg-black text-white shrink-0 active:scale-95">
                {t(cta.key)} <ArrowRight size={11} />
              </button>
            )}
          </div>
        );
      })}
      {!offers.length && <p className="text-xs text-gray-500">{t("of_empty")}</p>}
    </div>
  );
}
