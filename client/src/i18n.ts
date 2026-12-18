export type Lang = "en" | "vi" | "es" | "de" | "it" | "fr";

export const LANGS: { code: Lang; label: string; flag: string }[] = [
  { code: "vi", label: "Tiếng Việt", flag: "🇻🇳" },
  { code: "en", label: "English", flag: "🇬🇧" },
  { code: "es", label: "Español", flag: "🇪🇸" },
  { code: "de", label: "Deutsch", flag: "🇩🇪" },
  { code: "it", label: "Italiano", flag: "🇮🇹" },
  { code: "fr", label: "Français", flag: "🇫🇷" },
];

const en: Record<string, string> = {
  app: "Daily Task", nav_dashboard: "Dashboard", nav_health: "Health", nav_analytics: "Analytics", nav_documents: "Documents", nav_settings: "Settings", nav_system: "System", nav_admin: "Admin", nav_home: "Home", nav_stats: "Stats",
  greet: "Hello, {name}!", tasksToday: "You've got {n} tasks today", heroDesc: "This dashboard runs your day on energy: tasks (Todo → Doing → Done) wired to progress & dependency gates; Daily check-in feeds recovery / water / movement / mood to compute focus budget; spend +1/−1 tracks cash vs budget. Every action persists to MongoDB.",
  search: "Search tasks...", mytasks: "My tasks", tab_recent: "Recently", tab_today: "Today", tab_upcoming: "Upcoming", tab_later: "Later", energy: "Energy budget", noTasks: "No tasks match the filter.",
  checkin: "Daily check-in", save: "Save", saved: "saved", submit: "Submit", thanks: "Thank you", ring: "Ring dashboard",
  spend: "Today's spending", budget: "budget", income: "income", add: "Add", searchSpend: "e.g. coffee, taxi...", all: "All", order: "Order", amount: "Amount", newest: "Newest", saveView: "+ save view", undo: "Undo delete",
  admin: "Admin", workspaces: "Workspaces", requests: "User request intake", nickname: "Nickname", type: "Type", tasks: "Tasks", health: "Health", spendCol: "Spend", results: "Results", lastSeen: "Last seen", time: "Time", user: "User", feature: "Feature", category: "Category", method: "Method", path: "Path", status: "Status", refresh: "Refresh", key: "Key", noRequests: "No requests match.", noWorkspaces: "No workspaces yet.", everyFeature: "All features", everyCategory: "All categories", searchReq: "Search path / workspace...",
  onb_title: "Your private space", onb_desc: "One workspace per person. Your data persists when you return — never mixed with others.", onb_nick: "Your nickname (e.g. Lan, Minh)", onb_guest: "Create new space", onb_owner: "I am the admin", theme: "Theme", lang: "Language", ui_onb_help: "No password? Tap “Create new space” to use as a guest. Admin password is needed once per device.",
  tf_title: "Title", tf_category: "Category", tf_date: "Date", tf_start: "Start time", tf_estimate: "Estimate (min)", tf_energy: "Energy 1-5", tf_depends: "Depends on", tf_next: "Next action", tf_habit: "Habit stack", tf_subtasks: "Subtasks (one per line)", tf_cancel: "Cancel", tf_create: "Create task", tf_none: "— none —",
  tc_start: "Start", tc_done: "Done", tc_reopen: "Reopen", tc_progress: "Progress", tc_overdue: "Overdue {n}d", tc_dep: "Waiting on dependency",
  tl_updated: "Last updated", tl_priority: "Priority", tl_progress: "Progress", tl_title: "Name A-Z", tl_due: "Due date",
  ui_st_todo: "todo", ui_st_doing: "doing", ui_st_done: "done",
  ui_cat_food: "Food", ui_cat_transport: "Transport", ui_cat_health: "Health", ui_cat_work: "Work", ui_cat_fun: "Fun", ui_cat_other: "Other",
  ui_tracker: "Project time tracker", ui_tracker_hint: "You can start tracking", ui_start_track: "Track", ui_stop: "Stop",
  ui_timeline: "Day timeline", ui_no_timeline: "No time entries for this day.",
  ui_notif: "Notifications", ui_notif_new: "new", ui_read: "Read", ui_clear: "Clear", ui_notif_empty: "Inbox empty. Alerts for overdue / energy / spend will appear here.",
  m_recovery: "Recovery", m_water: "Water", m_steps: "Steps", m_cal: "Calories", m_balance: "Mood−Stress", m_focus: "Focus", m_sleep: "Sleep",
  o_water: "Drink {n} ml more water", o_sleep: "Sleep {n} min earlier tonight", o_stress: "Take a 10-min walk + 4-7-8 breathing", o_steps: "Walk {n} more steps", o_move: "Light exercise {n} min", o_cal: "High calorie intake — consider a lighter dinner", o_good: "Keep it up — body is in a good zone 🎉",
  st_title: "Settings", st_limit: "Daily Task Limit", st_limit_desc: "Max minutes per day; exceeding triggers overload warning.", st_repo: "GitHub Repository", st_save: "Save Settings", st_saved: "Saved to server (MongoDB).", st_fail: "Save failed",
  wc_add: "+ Add tasks", wc_today: "Today",
};

const vi: Record<string, string> = {
  app: "Daily Task", nav_dashboard: "Bảng điều khiển", nav_health: "Sức khỏe", nav_analytics: "Phân tích", nav_documents: "Tài liệu", nav_settings: "Cài đặt", nav_system: "Hệ thống", nav_admin: "Quản trị", nav_home: "Trang chủ", nav_stats: "Thống kê",
  greet: "Chào, {name}!", tasksToday: "Hôm nay bạn có {n} nhiệm vụ", heroDesc: "Dashboard điều phối một ngày theo năng lượng: nhiệm vụ (Todo → Doing → Done) nối thanh tiến độ & cổng phụ thuộc; Daily check-in bơm số liệu phục hồi / nước / vận động / mood để tính ngân sách focus; chi tiêu +1/−1 ghi dòng tiền so với ngân sách. Mọi thao tác lưu về MongoDB.",
  search: "Tìm nhiệm vụ...", mytasks: "Nhiệm vụ của tôi", tab_recent: "Gần đây", tab_today: "Hôm nay", tab_upcoming: "Sắp tới", tab_later: "Để sau", energy: "Ngân sách năng lượng", noTasks: "Chưa có nhiệm vụ khớp bộ lọc.",
  checkin: "Check-in hằng ngày", save: "Lưu", saved: "đã lưu", submit: "Gửi kết quả", thanks: "Cảm ơn", ring: "Dashboard hình tròn",
  spend: "Chi tiêu hôm nay", budget: "ngân sách", income: "thu", add: "Thêm", searchSpend: "vd: cà phê, taxi...", all: "Tất cả", order: "Thứ tự", amount: "Số tiền", newest: "Mới nhất", saveView: "+ lưu view", undo: "Hoàn tác xóa",
  admin: "Quản trị", workspaces: "Không gian người dùng", requests: "Bảng nhận request người dùng", nickname: "Nickname", type: "Loại", tasks: "Tasks", health: "Health", spendCol: "Spend", results: "Results", lastSeen: "Hoạt động cuối", time: "Thời gian", user: "Người dùng", feature: "Feature", category: "Category", method: "Method", path: "Path", status: "Status", refresh: "Làm mới", key: "Key", noRequests: "Chưa có request khớp.", noWorkspaces: "Chưa có không gian.", everyFeature: "Mọi feature", everyCategory: "Mọi category", searchReq: "Tìm path / workspace...",
  onb_title: "Không gian riêng của bạn", onb_desc: "Mỗi người một workspace độc lập. Dữ liệu giữ lại khi quay lại — không trộn với người khác.", onb_nick: "Nickname của bạn (vd: Lan, Minh)", onb_guest: "Tạo không gian mới", onb_owner: "Tôi là admin", theme: "Giao diện", lang: "Ngôn ngữ", ui_onb_help: "Không có mật khẩu? Bấm “Tạo không gian mới” để dùng vai trò khách. Mật khẩu admin chỉ cần nhập một lần mỗi thiết bị.",
  tf_title: "Tên nhiệm vụ", tf_category: "Danh mục", tf_date: "Ngày", tf_start: "Giờ bắt đầu", tf_estimate: "Ước lượng (phút)", tf_energy: "Năng lượng 1-5", tf_depends: "Phụ thuộc", tf_next: "Hành động kế tiếp", tf_habit: "Ghép thói quen", tf_subtasks: "Việc con (mỗi dòng một việc)", tf_cancel: "Hủy", tf_create: "Tạo nhiệm vụ", tf_none: "— không —",
  tc_start: "Bắt đầu", tc_done: "Xong", tc_reopen: "Mở lại", tc_progress: "Tiến độ", tc_overdue: "Quá hạn {n} ngày", tc_dep: "Chờ nhiệm vụ phụ thuộc",
  tl_updated: "Mới cập nhật", tl_priority: "Ưu tiên", tl_progress: "Tiến độ", tl_title: "Tên A-Z", tl_due: "Hạn chót",
  ui_st_todo: "chờ làm", ui_st_doing: "đang làm", ui_st_done: "xong",
  ui_cat_food: "Ăn uống", ui_cat_transport: "Di chuyển", ui_cat_health: "Sức khỏe", ui_cat_work: "Công việc", ui_cat_fun: "Giải trí", ui_cat_other: "Khác",
  ui_tracker: "Theo dõi thời gian", ui_tracker_hint: "Bạn có thể bắt đầu bấm giờ", ui_start_track: "Bấm giờ", ui_stop: "Dừng",
  ui_timeline: "Dòng thời gian ngày", ui_no_timeline: "Chưa có mốc giờ cho ngày này.",
  ui_notif: "Thông báo", ui_notif_new: "mới", ui_read: "Đã đọc", ui_clear: "Xóa hết", ui_notif_empty: "Hộp thư trống. Cảnh báo quá hạn / năng lượng / chi tiêu sẽ hiện ở đây.",
  m_recovery: "Phục hồi", m_water: "Nước", m_steps: "Bước chân", m_cal: "Calo", m_balance: "Mood−Stress", m_focus: "Focus", m_sleep: "Ngủ",
  o_water: "Uống thêm {n} ml nước", o_sleep: "Ngủ sớm hơn {n} phút tối nay", o_stress: "Đi bộ 10 phút + hít thở 4-7-8", o_steps: "Đi thêm {n} bước", o_move: "Vận động nhẹ {n} phút", o_cal: "Calo nạp cao — cân nhắc bữa tối nhẹ", o_good: "Giữ nhịp hiện tại — cơ thể đang ở vùng tốt 🎉",
  st_title: "Cài đặt", st_limit: "Giới hạn nhiệm vụ ngày", st_limit_desc: "Số phút tối đa mỗi ngày; vượt sẽ cảnh báo quá tải.", st_repo: "Kho GitHub", st_save: "Lưu cài đặt", st_saved: "Đã lưu vào server (MongoDB).", st_fail: "Lưu thất bại",
  wc_add: "+ Thêm nhiệm vụ", wc_today: "Hôm nay",
};

const es: Record<string, string> = { nav_dashboard: "Panel", nav_health: "Salud", nav_analytics: "Analítica", nav_documents: "Documentos", nav_settings: "Ajustes", nav_system: "Sistema", nav_admin: "Admin", nav_home: "Inicio", nav_stats: "Stats", greet: "¡Hola, {name}!", tasksToday: "Tienes {n} tareas hoy", search: "Buscar tareas...", mytasks: "Mis tareas", checkin: "Check-in diario", save: "Guardar", submit: "Enviar", add: "Añadir", refresh: "Actualizar", ring: "Panel circular", spend: "Gasto de hoy", onb_title: "Tu espacio privado", onb_guest: "Crear espacio", onb_owner: "Soy el admin", theme: "Tema", lang: "Idioma" };
const de: Record<string, string> = { nav_dashboard: "Übersicht", nav_health: "Gesundheit", nav_analytics: "Analyse", nav_documents: "Dokumente", nav_settings: "Einstellungen", nav_system: "System", nav_admin: "Admin", nav_home: "Start", nav_stats: "Statistik", greet: "Hallo, {name}!", tasksToday: "Du hast heute {n} Aufgaben", search: "Aufgaben suchen...", mytasks: "Meine Aufgaben", checkin: "Täglicher Check-in", save: "Speichern", submit: "Senden", add: "Hinzufügen", refresh: "Aktualisieren", ring: "Ring-Dashboard", spend: "Heutige Ausgaben", onb_title: "Dein privater Bereich", onb_guest: "Bereich erstellen", onb_owner: "Ich bin Admin", theme: "Thema", lang: "Sprache" };
const it: Record<string, string> = { nav_dashboard: "Pannello", nav_health: "Salute", nav_analytics: "Analisi", nav_documents: "Documenti", nav_settings: "Impostazioni", nav_system: "Sistema", nav_admin: "Admin", nav_home: "Home", nav_stats: "Stats", greet: "Ciao, {name}!", tasksToday: "Hai {n} attività oggi", search: "Cerca attività...", mytasks: "Le mie attività", checkin: "Check-in giornaliero", save: "Salva", submit: "Invia", add: "Aggiungi", refresh: "Aggiorna", ring: "Dashboard circolare", spend: "Spesa di oggi", onb_title: "Il tuo spazio privato", onb_guest: "Crea spazio", onb_owner: "Sono admin", theme: "Tema", lang: "Lingua" };
const fr: Record<string, string> = { nav_dashboard: "Tableau", nav_health: "Santé", nav_analytics: "Analyse", nav_documents: "Documents", nav_settings: "Réglages", nav_system: "Système", nav_admin: "Admin", nav_home: "Accueil", nav_stats: "Stats", greet: "Bonjour, {name} !", tasksToday: "Vous avez {n} tâches aujourd'hui", search: "Rechercher...", mytasks: "Mes tâches", checkin: "Check-in quotidien", save: "Enregistrer", submit: "Envoyer", add: "Ajouter", refresh: "Actualiser", ring: "Tableau circulaire", spend: "Dépenses du jour", onb_title: "Votre espace privé", onb_guest: "Créer un espace", onb_owner: "Je suis admin", theme: "Thème", lang: "Langue" };

export const DICT: Record<Lang, Record<string, string>> = { en, vi, es, de, it, fr };
