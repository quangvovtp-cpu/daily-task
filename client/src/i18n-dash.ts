import type { Lang } from "./i18n";
const en: Record<string, string> = {
  src_title: "Data sources", src_mode: "mode", src_ws: "workspaces", src_req: "requests", src_hint: "If numbers look empty: run sync-local-to-mongo on the device holding db.json, then reload. Live CRUD already writes to MongoDB when the server runs with MONGODB_URI.",
  an_per_user: "Per-user analytics", an_self: "Your analytics", an_users: "users",
};
const vi: Record<string, string> = {
  src_title: "Nguồn dữ liệu", src_mode: "chế độ", src_ws: "không gian", src_req: "requests", src_hint: "Nếu số liệu trống: chạy sync-local-to-mongo trên thiết bị giữ db.json rồi tải lại. Mọi thao tác CRUD đã ghi thẳng vào MongoDB khi server chạy với MONGODB_URI.",
  an_per_user: "Phân tích từng người dùng", an_self: "Phân tích của bạn", an_users: "người dùng",
};
const sub: Record<string, string> = { src_title: "Fuentes de datos", an_per_user: "Analítica por usuario", an_self: "Tu analítica", an_users: "usuarios" };
const subDe: Record<string, string> = { src_title: "Datenquellen", an_per_user: "Analyse pro Nutzer", an_self: "Deine Analyse", an_users: "Nutzer" };
const subIt: Record<string, string> = { src_title: "Fonti dati", an_per_user: "Analisi per utente", an_self: "La tua analisi", an_users: "utenti" };
const subFr: Record<string, string> = { src_title: "Sources de données", an_per_user: "Analyse par utilisateur", an_self: "Votre analyse", an_users: "utilisateurs" };
export const DASH: Record<Lang, Record<string, string>> = { en, vi, es: sub, de: subDe, it: subIt, fr: subFr };
