import type { Lang } from "./i18n";

const HEALTH: Record<Lang, Record<string, string>> = {
  en: { f_sleep: "Sleep", f_sleepq: "Sleep quality", f_steps: "Steps", f_exercise: "Exercise / run", f_water: "Water", f_meals: "Meals", f_calories: "Calories", f_mealsq: "Meal quality", f_mood: "Mood", f_stress: "Stress", u_h: "h", u_steps: "steps", u_min: "min", u_ml: "ml", u_meals: "meals", u_kcal: "kcal", u_score: "/5" },
  vi: { f_sleep: "Ngủ", f_sleepq: "Chất lượng ngủ", f_steps: "Bước chân", f_exercise: "Vận động / chạy", f_water: "Nước", f_meals: "Số bữa ăn", f_calories: "Calo nạp", f_mealsq: "Chất lượng ăn", f_mood: "Tâm trạng", f_stress: "Căng thẳng", u_h: "giờ", u_steps: "bước", u_min: "phút", u_ml: "ml", u_meals: "bữa", u_kcal: "kcal", u_score: "/5" },
  es: { f_sleep: "Sueño", f_sleepq: "Calidad del sueño", f_steps: "Pasos", f_exercise: "Ejercicio", f_water: "Agua", f_meals: "Comidas", f_calories: "Calorías", f_mealsq: "Calidad comida", f_mood: "Ánimo", f_stress: "Estrés", u_h: "h", u_steps: "pasos", u_min: "min", u_ml: "ml", u_meals: "comidas", u_kcal: "kcal", u_score: "/5" },
  de: { f_sleep: "Schlaf", f_sleepq: "Schlafqualität", f_steps: "Schritte", f_exercise: "Sport", f_water: "Wasser", f_meals: "Mahlzeiten", f_calories: "Kalorien", f_mealsq: "Essensqualität", f_mood: "Stimmung", f_stress: "Stress", u_h: "h", u_steps: "Schritte", u_min: "min", u_ml: "ml", u_meals: "Mahlzeiten", u_kcal: "kcal", u_score: "/5" },
  it: { f_sleep: "Sonno", f_sleepq: "Qualità sonno", f_steps: "Passi", f_exercise: "Esercizio", f_water: "Acqua", f_meals: "Pasti", f_calories: "Calorie", f_mealsq: "Qualità pasti", f_mood: "Umore", f_stress: "Stress", u_h: "h", u_steps: "passi", u_min: "min", u_ml: "ml", u_meals: "pasti", u_kcal: "kcal", u_score: "/5" },
  fr: { f_sleep: "Sommeil", f_sleepq: "Qualité sommeil", f_steps: "Pas", f_exercise: "Exercice", f_water: "Eau", f_meals: "Repas", f_calories: "Calories", f_mealsq: "Qualité repas", f_mood: "Humeur", f_stress: "Stress", u_h: "h", u_steps: "pas", u_min: "min", u_ml: "ml", u_meals: "repas", u_kcal: "kcal", u_score: "/5" },
};

const BASE: Record<Lang, Record<string, string>> = {
  en: { space: "My space", space_title: "{name}'s space", space_sub: "Private workspace created when you first entered your name.", rename: "Rename", save_name: "Save name", copy_id: "Copy ID", copy_key: "Copy key", reveal: "Reveal", hide: "Hide", leave: "Leave space", leave_confirm: "Leave this space? Your data stays on the server under this ID.", leave_yes: "Yes, leave", cancel: "Cancel", created: "Created", id_label: "Space ID", key_label: "Secret key", copied: "Copied ✓", renamed: "Name updated ✓", records: "records", you: "You", lastSeen: "Last seen" },
  vi: { space: "Không gian", space_title: "Không gian của {name}", space_sub: "Không gian riêng được tạo từ lúc bạn nhập tên.", rename: "Đổi tên", save_name: "Lưu tên", copy_id: "Chép ID", copy_key: "Chép key", reveal: "Hiện", hide: "Ẩn", leave: "Rời không gian", leave_confirm: "Rời không gian này? Dữ liệu vẫn nằm trên server theo ID này.", leave_yes: "Đồng ý rời", cancel: "Hủy", created: "Tạo lúc", id_label: "Mã không gian", key_label: "Khóa bí mật", copied: "Đã chép ✓", renamed: "Đã cập nhật tên ✓", records: "bản ghi", you: "Bạn", lastSeen: "Hoạt động cuối" },
  es: { space: "Mi espacio", space_title: "Espacio de {name}", rename: "Renombrar", save_name: "Guardar", leave: "Salir", cancel: "Cancelar", created: "Creado", copied: "Copiado ✓", renamed: "Nombre actualizado ✓", you: "Tú", lastSeen: "Visto" },
  de: { space: "Mein Bereich", space_title: "Bereich von {name}", rename: "Umbenennen", save_name: "Speichern", leave: "Verlassen", cancel: "Abbrechen", created: "Erstellt", copied: "Kopiert ✓", renamed: "Name aktualisiert ✓", you: "Du", lastSeen: "Gesehen" },
  it: { space: "Mio spazio", space_title: "Spazio di {name}", rename: "Rinomina", save_name: "Salva", leave: "Lascia", cancel: "Annulla", created: "Creato", copied: "Copiato ✓", renamed: "Nome aggiornato ✓", you: "Tu", lastSeen: "Visto" },
  fr: { space: "Mon espace", space_title: "Espace de {name}", rename: "Renommer", save_name: "Enregistrer", leave: "Quitter", cancel: "Annuler", created: "Créé", copied: "Copié ✓", renamed: "Nom mis à jour ✓", you: "Vous", lastSeen: "Vu" },
};

const UI: Record<Lang, Record<string, string>> = {
  en: { ui_st_todo: "todo", ui_st_doing: "doing", ui_st_done: "done", ui_cat_food: "Food", ui_cat_transport: "Transport", ui_cat_health: "Health", ui_cat_work: "Work", ui_cat_fun: "Fun", ui_cat_other: "Other", ui_tracker: "Project time tracker", ui_tracker_hint: "You can start tracking", ui_start_track: "Track", ui_stop: "Stop", ui_timeline: "Day timeline", ui_no_timeline: "No time entries for this day.", ui_notif: "Notifications", ui_notif_new: "new", ui_read: "Read", ui_clear: "Clear", ui_notif_empty: "Inbox empty.", wc_today: "Today", wc_add: "+ Add tasks", tc_start: "Start", tc_done: "Done", tc_progress: "Progress" },
  vi: { ui_st_todo: "chờ làm", ui_st_doing: "đang làm", ui_st_done: "xong", ui_cat_food: "Ăn uống", ui_cat_transport: "Di chuyển", ui_cat_health: "Sức khỏe", ui_cat_work: "Công việc", ui_cat_fun: "Giải trí", ui_cat_other: "Khác", ui_tracker: "Theo dõi thời gian", ui_tracker_hint: "Bạn có thể bắt đầu bấm giờ", ui_start_track: "Bấm giờ", ui_stop: "Dừng", ui_timeline: "Dòng thời gian ngày", ui_no_timeline: "Chưa có mốc giờ cho ngày này.", ui_notif: "Thông báo", ui_notif_new: "mới", ui_read: "Đã đọc", ui_clear: "Xóa hết", ui_notif_empty: "Hộp thư trống.", wc_today: "Hôm nay", wc_add: "+ Thêm nhiệm vụ", tc_start: "Bắt đầu", tc_done: "Xong", tc_progress: "Tiến độ" },
  es: { ui_st_todo: "por hacer", ui_st_doing: "en curso", ui_st_done: "hecho", ui_cat_food: "Comida", ui_cat_transport: "Transporte", ui_cat_health: "Salud", ui_cat_work: "Trabajo", ui_cat_fun: "Ocio", ui_cat_other: "Otro", ui_tracker: "Seguimiento de tiempo", ui_stop: "Parar", ui_notif: "Avisos", ui_read: "Leído", ui_clear: "Limpiar", wc_today: "Hoy", wc_add: "+ Añadir", tc_start: "Iniciar", tc_done: "Hecho", tc_progress: "Progreso" },
  de: { ui_st_todo: "offen", ui_st_doing: "laufend", ui_st_done: "fertig", ui_cat_food: "Essen", ui_cat_transport: "Verkehr", ui_cat_health: "Gesundheit", ui_cat_work: "Arbeit", ui_cat_fun: "Freizeit", ui_cat_other: "Sonstiges", ui_tracker: "Zeiterfassung", ui_stop: "Stopp", ui_notif: "Hinweise", ui_read: "Gelesen", ui_clear: "Leeren", wc_today: "Heute", wc_add: "+ Aufgaben", tc_start: "Start", tc_done: "Fertig", tc_progress: "Fortschritt" },
  it: { ui_st_todo: "da fare", ui_st_doing: "in corso", ui_st_done: "fatto", ui_cat_food: "Cibo", ui_cat_transport: "Trasporti", ui_cat_health: "Salute", ui_cat_work: "Lavoro", ui_cat_fun: "Svago", ui_cat_other: "Altro", ui_tracker: "Monitoraggio tempo", ui_stop: "Stop", ui_notif: "Avvisi", ui_read: "Letto", ui_clear: "Svuota", wc_today: "Oggi", wc_add: "+ Attività", tc_start: "Inizia", tc_done: "Fatto", tc_progress: "Progresso" },
  fr: { ui_st_todo: "à faire", ui_st_doing: "en cours", ui_st_done: "fait", ui_cat_food: "Repas", ui_cat_transport: "Transport", ui_cat_health: "Santé", ui_cat_work: "Travail", ui_cat_fun: "Loisirs", ui_cat_other: "Autre", ui_tracker: "Suivi du temps", ui_stop: "Arrêter", ui_notif: "Notifications", ui_read: "Lu", ui_clear: "Vider", wc_today: "Aujourd'hui", wc_add: "+ Tâches", tc_start: "Démarrer", tc_done: "Fait", tc_progress: "Progression" },
};

const NEW: Record<Lang, Record<string, string>> = {
  en: {
    nav_admin: "Admin", nav_system: "System", nav_settings: "Settings", nav_documents: "Documents",
    nav_data: "Data", dt_title: "Data", dt_tab_admin: "Admin ({name})", dt_tab_user: "My data",
    dt_pick_user: "Choose a user", dt_empty: "No rows yet.", dt_loading: "Loading…", dt_rows: "{n} rows",
    dt_col_when: "When", dt_col_type: "Type", dt_col_title: "Title / note", dt_col_status: "Status", dt_col_amount: "Amount", dt_col_category: "Category",
    dt_sec_tasks: "Tasks", dt_sec_health: "Health check-ins", dt_sec_spend: "Spend",
    sp_title: "My space", sp_reload: "Reload", sp_export: "Export my data", sp_today: "Your today", sp_tasks_status: "Task status",
    sp_add_task_ph: "Add a new task...", sp_new_spend_ph: "New expense...", sp_health_cta: "Enter / update today's check-in",
    sp_reset: "Delete all my data", sp_reset_q: "Delete all your data (tasks, check-ins, spends, results)? This cannot be undone.", sp_reset_yes: "Delete everything, start over",
    sp_empty_title: "Everything is empty — start entering your data", sp_step1: "1 · Add a task", sp_step1_sub: "Your first job of the day", sp_step2: "2 · Health check-in", sp_step2_sub: "Sleep · water · steps · calories", sp_step3: "3 · Log a spend", sp_step3_sub: "Against daily budget",
    sp_done: "Completed", sp_doing: "In progress", sp_todo: "Waiting",
    ad_conn: "Connection milestones · debug pipeline", ad_probe: "Probe", ad_live: "live", ad_paused: "paused", ad_retry: "Retry", ad_waking: "Waking server (free tier sleeps after 15 min)…", ad_offline: "API connection lost", ad_apply: "Apply", ad_default: "Default", ad_copy: "Copy report", ad_reconnected: "Reconnected", ad_init: "Init milestones",
    ad_inspect: "Inspect per-user data", ad_audit: "Input log · who entered what", ad_filter_ph: "Filter in table...", ad_search_ph: "Search path / content...", ad_all_users: "All users", ad_all_ops: "All operations", ad_clear_filter: "Clear filters", ad_empty_audit: "No input records match.", ad_empty_rows: "No records.", ad_loading: "Loading…",
    sy_frontend: "Frontend", sy_backend: "Backend", sy_database: "Database", sy_status: "Status", sy_latency: "Latency", sy_uptime: "Uptime", sy_engine: "Engine", sy_reach: "User reach", sy_requests: "requests", sy_today: "today", sy_visitors: "users", sy_hot: "Hot endpoints", sy_recent: "Recent requests", sy_links: "Link purposes", sy_online: "online", sy_offline: "offline",
    do_title: "Documents", an_title: "Analytics", an_empty: "No data yet.", do_empty: "No documents yet.",
  },
  vi: {
    nav_admin: "Quản trị", nav_system: "Hệ thống", nav_settings: "Cài đặt", nav_documents: "Tài liệu",
    nav_data: "Dữ liệu", dt_title: "Dữ liệu", dt_tab_admin: "Admin ({name})", dt_tab_user: "Của tôi",
    dt_pick_user: "Chọn người dùng", dt_empty: "Chưa có dữ liệu.", dt_loading: "Đang tải…", dt_rows: "{n} dòng",
    dt_col_when: "Thời điểm", dt_col_type: "Loại", dt_col_title: "Tiêu đề / ghi chú", dt_col_status: "Trạng thái", dt_col_amount: "Số tiền", dt_col_category: "Danh mục",
    dt_sec_tasks: "Nhiệm vụ", dt_sec_health: "Check-in sức khỏe", dt_sec_spend: "Chi tiêu",
    sp_title: "Không gian của tôi", sp_reload: "Tải lại", sp_export: "Tải dữ liệu của tôi", sp_today: "Hôm nay của bạn", sp_tasks_status: "Trạng thái nhiệm vụ",
    sp_add_task_ph: "Thêm nhiệm vụ mới...", sp_new_spend_ph: "Khoản chi mới...", sp_health_cta: "Nhập / cập nhật check-in hôm nay",
    sp_reset: "Xóa toàn bộ dữ liệu của tôi", sp_reset_q: "Xóa toàn bộ dữ liệu của bạn (nhiệm vụ, check-in, chi tiêu, kết quả)? Không hoàn tác được.", sp_reset_yes: "Xóa hết, làm lại từ đầu",
    sp_empty_title: "Mọi thứ đang trống — bắt đầu nhập dữ liệu của bạn", sp_step1: "1 · Thêm nhiệm vụ", sp_step1_sub: "Việc đầu tiên trong ngày", sp_step2: "2 · Check-in sức khỏe", sp_step2_sub: "Ngủ · nước · bước · calo", sp_step3: "3 · Ghi khoản chi", sp_step3_sub: "Theo ngân sách ngày",
    sp_done: "Hoàn thành", sp_doing: "Đang làm", sp_todo: "Chờ làm",
    ad_conn: "Mốc kết nối · debug pipeline", ad_probe: "Probe", ad_live: "live", ad_paused: "paused", ad_retry: "Thử lại", ad_waking: "Đang đánh thức server (free tier ngủ sau 15 phút)…", ad_offline: "Mất kết nối API", ad_apply: "Áp dụng", ad_default: "Mặc định", ad_copy: "Chép báo cáo", ad_reconnected: "Đã kết nối lại", ad_init: "Mốc khởi tạo",
    ad_inspect: "Soi dữ liệu từng người dùng", ad_audit: "Nhật ký nhập liệu · ai nhập gì", ad_filter_ph: "Lọc trong bảng...", ad_search_ph: "Tìm path / nội dung...", ad_all_users: "Mọi người dùng", ad_all_ops: "Mọi thao tác", ad_clear_filter: "Bỏ lọc", ad_empty_audit: "Chưa có lượt nhập liệu nào khớp.", ad_empty_rows: "Không có bản ghi nào.", ad_loading: "Đang tải…",
    sy_frontend: "Giao diện", sy_backend: "Máy chủ", sy_database: "Cơ sở dữ liệu", sy_status: "Trạng thái", sy_latency: "Độ trễ", sy_uptime: "Thời gian sống", sy_engine: "Engine", sy_reach: "Người dùng tiếp cận", sy_requests: "request", sy_today: "hôm nay", sy_visitors: "người", sy_hot: "Endpoint nóng", sy_recent: "Request gần nhất", sy_links: "Mục đích link", sy_online: "trực tuyến", sy_offline: "ngoại tuyến",
    do_title: "Tài liệu", an_title: "Phân tích", an_empty: "Chưa có dữ liệu.", do_empty: "Chưa có tài liệu.",
  },
  es: { nav_admin: "Administración", nav_system: "Sistema", nav_settings: "Ajustes", nav_documents: "Documentos", sp_title: "Mi espacio", sp_reload: "Recargar", sp_reset: "Borrar mis datos", ad_retry: "Reintentar", ad_probe: "Probar", sy_status: "Estado", sp_done: "Hechas", sp_doing: "En curso", sp_todo: "Pendientes" },
  de: { nav_admin: "Verwaltung", nav_system: "System", nav_settings: "Einstellungen", nav_documents: "Dokumente", sp_title: "Mein Bereich", sp_reload: "Neu laden", sp_reset: "Meine Daten löschen", ad_retry: "Erneut", ad_probe: "Prüfen", sy_status: "Status", sp_done: "Fertig", sp_doing: "Laufend", sp_todo: "Offen" },
  it: { nav_admin: "Amministrazione", nav_system: "Sistema", nav_settings: "Impostazioni", nav_documents: "Documenti", sp_title: "Mio spazio", sp_reload: "Ricarica", sp_reset: "Elimina i miei dati", ad_retry: "Riprova", ad_probe: "Prova", sy_status: "Stato", sp_done: "Fatte", sp_doing: "In corso", sp_todo: "In attesa" },
  fr: { nav_admin: "Administration", nav_system: "Système", nav_settings: "Réglages", nav_documents: "Documents", sp_title: "Mon espace", sp_reload: "Recharger", sp_reset: "Supprimer mes données", ad_retry: "Réessayer", ad_probe: "Tester", sy_status: "Statut", sp_done: "Terminées", sp_doing: "En cours", sp_todo: "En attente" },
};

export const EXTRA: Record<Lang, Record<string, string>> = {
  en: { ...BASE.en, ...HEALTH.en, ...UI.en, ...NEW.en },
  vi: { ...BASE.vi, ...HEALTH.vi, ...UI.vi, ...NEW.vi },
  es: { ...BASE.es, ...HEALTH.es, ...UI.es, ...NEW.es },
  de: { ...BASE.de, ...HEALTH.de, ...UI.de, ...NEW.de },
  it: { ...BASE.it, ...HEALTH.it, ...UI.it, ...NEW.it },
  fr: { ...BASE.fr, ...HEALTH.fr, ...UI.fr, ...NEW.fr },
};
