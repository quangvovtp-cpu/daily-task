import type { Lang } from "./i18n";
const en: Record<string, string> = {
  hi_title: "Activity history", hi_day: "Day", hi_week: "Week", hi_month: "Month", hi_year: "Year",
  hi_tasks: "Tasks", hi_done: "Done", hi_ontime: "On time", hi_checkins: "Check-ins", hi_sleep: "Avg sleep", hi_spend: "Spend", hi_req: "Requests",
  of_title: "Offers for you", of_empty: "No offers right now — keep going!", of_cta_health: "Open check-in", of_cta_spend: "Open spend", of_cta_tasks: "Open tasks",
  o_sleep_low: "Average sleep {n}h — aim 7-8h tonight", o_water_low: "Drink {n} ml more water today", o_steps_low: "Walk {n} more steps today",
  o_stress_high: "Stress {n}/5 — take a 10-min walk + 4-7-8 breathing", o_cal_high: "{n} kcal today — consider a lighter dinner",
  o_spend_over: "Spent {n} over budget today", o_spend_cat: "{cat} is {pct}% of spend — consider a cap",
  o_tasks_overdue: "{n} tasks overdue — reschedule or break down", o_tasks_stalled: "\"{t}\" stalled {n} days — what's the next action?",
  o_streak_good: "{n}-day check-in streak — keep it!",
  ad_history: "Unified history (all users)", ad_offers: "Offers dispatched",
};
const vi: Record<string, string> = {
  hi_title: "Lịch sử hoạt động", hi_day: "Ngày", hi_week: "Tuần", hi_month: "Tháng", hi_year: "Năm",
  hi_tasks: "Nhiệm vụ", hi_done: "Hoàn thành", hi_ontime: "Đúng hạn", hi_checkins: "Check-in", hi_sleep: "Ngủ TB", hi_spend: "Chi tiêu", hi_req: "Requests",
  of_title: "Gợi ý dành cho bạn", of_empty: "Chưa có gợi ý — giữ nhịp tốt lắm!", of_cta_health: "Mở check-in", of_cta_spend: "Mở chi tiêu", of_cta_tasks: "Mở nhiệm vụ",
  o_sleep_low: "Ngủ TB {n}h — tối nay nhắm 7-8h", o_water_low: "Uống thêm {n} ml nước hôm nay", o_steps_low: "Đi thêm {n} bước hôm nay",
  o_stress_high: "Căng thẳng {n}/5 — đi bộ 10 phút + hít thở 4-7-8", o_cal_high: "{n} kcal hôm nay — cân nhắc bữa tối nhẹ",
  o_spend_over: "Vượt ngân sách {n} hôm nay", o_spend_cat: "{cat} chiếm {pct}% chi tiêu — cân nhắc đặt hạn mức",
  o_tasks_overdue: "{n} nhiệm vụ quá hạn — xếp lại hoặc chia nhỏ", o_tasks_stalled: "\"{t}\" đứng {n} ngày — hành động kế tiếp là gì?",
  o_streak_good: "Chuỗi check-in {n} ngày — giữ vững!",
  ad_history: "Lịch sử hợp nhất (mọi người dùng)", ad_offers: "Gợi ý đã phát",
};
const sub: Record<string, string> = { hi_title: "Historial", hi_day: "Día", hi_week: "Semana", hi_month: "Mes", hi_year: "Año", of_title: "Ofertas para ti", of_empty: "Sin ofertas ahora", ad_history: "Historial unificado", ad_offers: "Ofertas enviadas" };
const subDe: Record<string, string> = { hi_title: "Verlauf", hi_day: "Tag", hi_week: "Woche", hi_month: "Monat", hi_year: "Jahr", of_title: "Angebote für dich", of_empty: "Keine Angebote", ad_history: "Einheitlicher Verlauf", ad_offers: "Gesendete Angebote" };
const subIt: Record<string, string> = { hi_title: "Cronologia", hi_day: "Giorno", hi_week: "Settimana", hi_month: "Mese", hi_year: "Anno", of_title: "Offerte per te", of_empty: "Nessuna offerta", ad_history: "Cronologia unificata", ad_offers: "Offerte inviate" };
const subFr: Record<string, string> = { hi_title: "Historique", hi_day: "Jour", hi_week: "Semaine", hi_month: "Mois", hi_year: "Année", of_title: "Offres pour vous", of_empty: "Aucune offre", ad_history: "Historique unifié", ad_offers: "Offres envoyées" };
export const OFFERS: Record<Lang, Record<string, string>> = { en, vi, es: sub, de: subDe, it: subIt, fr: subFr };
