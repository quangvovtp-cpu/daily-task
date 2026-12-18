import type { Lang } from "./i18n";

const HEALTH: Record<Lang, Record<string, string>> = {
  en: { f_sleep: "Sleep", f_sleepq: "Sleep quality", f_steps: "Steps", f_exercise: "Exercise / run", f_water: "Water", f_meals: "Meals", f_calories: "Calories", f_mealsq: "Meal quality", f_mood: "Mood", f_stress: "Stress", u_h: "h", u_steps: "steps", u_min: "min", u_ml: "ml", u_meals: "meals", u_kcal: "kcal", u_score: "/5" },
  vi: { f_sleep: "Ngủ", f_sleepq: "Chất lượng ngủ", f_steps: "Bước chân", f_exercise: "Vận động / chạy", f_water: "Nước", f_meals: "Số bữa ăn", f_calories: "Calo nạp", f_mealsq: "Chất lượng ăn", f_mood: "Tâm trạng", f_stress: "Căng thẳng", u_h: "giờ", u_steps: "bước", u_min: "phút", u_ml: "ml", u_meals: "bữa", u_kcal: "kcal", u_score: "/5" },
  es: { f_sleep: "Sueño", f_sleepq: "Calidad del sueño", f_steps: "Pasos", f_exercise: "Ejercicio / carrera", f_water: "Agua", f_meals: "Comidas", f_calories: "Calorías", f_mealsq: "Calidad de comida", f_mood: "Ánimo", f_stress: "Estrés", u_h: "h", u_steps: "pasos", u_min: "min", u_ml: "ml", u_meals: "comidas", u_kcal: "kcal", u_score: "/5" },
  de: { f_sleep: "Schlaf", f_sleepq: "Schlafqualität", f_steps: "Schritte", f_exercise: "Sport / Lauf", f_water: "Wasser", f_meals: "Mahlzeiten", f_calories: "Kalorien", f_mealsq: "Essensqualität", f_mood: "Stimmung", f_stress: "Stress", u_h: "h", u_steps: "Schritte", u_min: "min", u_ml: "ml", u_meals: "Mahlzeiten", u_kcal: "kcal", u_score: "/5" },
  it: { f_sleep: "Sonno", f_sleepq: "Qualità sonno", f_steps: "Passi", f_exercise: "Esercizio / corsa", f_water: "Acqua", f_meals: "Pasti", f_calories: "Calorie", f_mealsq: "Qualità pasti", f_mood: "Umore", f_stress: "Stress", u_h: "h", u_steps: "passi", u_min: "min", u_ml: "ml", u_meals: "pasti", u_kcal: "kcal", u_score: "/5" },
  fr: { f_sleep: "Sommeil", f_sleepq: "Qualité du sommeil", f_steps: "Pas", f_exercise: "Exercice / course", f_water: "Eau", f_meals: "Repas", f_calories: "Calories", f_mealsq: "Qualité des repas", f_mood: "Humeur", f_stress: "Stress", u_h: "h", u_steps: "pas", u_min: "min", u_ml: "ml", u_meals: "repas", u_kcal: "kcal", u_score: "/5" },
};

const BASE: Record<Lang, Record<string, string>> = {
  en: { space: "My space", space_title: "{name}'s space", space_sub: "Private workspace created when you first entered your name.", rename: "Rename", save_name: "Save name", copy_id: "Copy ID", copy_key: "Copy key", reveal: "Reveal", hide: "Hide", leave: "Leave space", leave_confirm: "Leave this space? Your data stays on the server under this ID.", leave_yes: "Yes, leave", cancel: "Cancel", created: "Created", id_label: "Space ID", key_label: "Secret key", copied: "Copied ✓", renamed: "Name updated ✓", records: "records", you: "You", lastSeen: "Last seen" },
  vi: { space: "Không gian", space_title: "Không gian của {name}", space_sub: "Không gian riêng được tạo từ lúc bạn nhập tên.", rename: "Đổi tên", save_name: "Lưu tên", copy_id: "Chép ID", copy_key: "Chép key", reveal: "Hiện", hide: "Ẩn", leave: "Rời không gian", leave_confirm: "Rời không gian này? Dữ liệu vẫn nằm trên server theo ID này.", leave_yes: "Đồng ý rời", cancel: "Hủy", created: "Tạo lúc", id_label: "Mã không gian", key_label: "Khóa bí mật", copied: "Đã chép ✓", renamed: "Đã cập nhật tên ✓", records: "bản ghi", you: "Bạn", lastSeen: "Hoạt động cuối" },
  es: { space: "Mi espacio", space_title: "Espacio de {name}", rename: "Renombrar", save_name: "Guardar", leave: "Salir del espacio", cancel: "Cancelar", created: "Creado", copied: "Copiado ✓", renamed: "Nombre actualizado ✓", you: "Tú", lastSeen: "Visto" },
  de: { space: "Mein Bereich", space_title: "Bereich von {name}", rename: "Umbenennen", save_name: "Speichern", leave: "Bereich verlassen", cancel: "Abbrechen", created: "Erstellt", copied: "Kopiert ✓", renamed: "Name aktualisiert ✓", you: "Du", lastSeen: "Gesehen" },
  it: { space: "Mio spazio", space_title: "Spazio di {name}", rename: "Rinomina", save_name: "Salva", leave: "Lascia spazio", cancel: "Annulla", created: "Creato", copied: "Copiato ✓", renamed: "Nome aggiornato ✓", you: "Tu", lastSeen: "Visto" },
  fr: { space: "Mon espace", space_title: "Espace de {name}", rename: "Renommer", save_name: "Enregistrer", leave: "Quitter l'espace", cancel: "Annuler", created: "Créé", copied: "Copié ✓", renamed: "Nom mis à jour ✓", you: "Vous", lastSeen: "Vu" },
};

const UI: Record<Lang, Record<string, string>> = {
  en: {}, vi: {},
  es: { ui_st_todo: "por hacer", ui_st_doing: "en curso", ui_st_done: "hecho", ui_cat_food: "Comida", ui_cat_transport: "Transporte", ui_cat_health: "Salud", ui_cat_work: "Trabajo", ui_cat_fun: "Ocio", ui_cat_other: "Otro", ui_tracker: "Seguimiento de tiempo", ui_stop: "Parar", ui_notif: "Avisos", ui_read: "Leído", ui_clear: "Limpiar", wc_today: "Hoy", wc_add: "+ Añadir tareas", tc_start: "Iniciar", tc_done: "Hecho", tc_progress: "Progreso" },
  de: { ui_st_todo: "offen", ui_st_doing: "laufend", ui_st_done: "fertig", ui_cat_food: "Essen", ui_cat_transport: "Verkehr", ui_cat_health: "Gesundheit", ui_cat_work: "Arbeit", ui_cat_fun: "Freizeit", ui_cat_other: "Sonstiges", ui_tracker: "Zeiterfassung", ui_stop: "Stopp", ui_notif: "Hinweise", ui_read: "Gelesen", ui_clear: "Leeren", wc_today: "Heute", wc_add: "+ Aufgaben", tc_start: "Start", tc_done: "Fertig", tc_progress: "Fortschritt" },
  it: { ui_st_todo: "da fare", ui_st_doing: "in corso", ui_st_done: "fatto", ui_cat_food: "Cibo", ui_cat_transport: "Trasporti", ui_cat_health: "Salute", ui_cat_work: "Lavoro", ui_cat_fun: "Svago", ui_cat_other: "Altro", ui_tracker: "Monitoraggio tempo", ui_stop: "Stop", ui_notif: "Avvisi", ui_read: "Letto", ui_clear: "Svuota", wc_today: "Oggi", wc_add: "+ Attività", tc_start: "Inizia", tc_done: "Fatto", tc_progress: "Progresso" },
  fr: { ui_st_todo: "à faire", ui_st_doing: "en cours", ui_st_done: "fait", ui_cat_food: "Repas", ui_cat_transport: "Transport", ui_cat_health: "Santé", ui_cat_work: "Travail", ui_cat_fun: "Loisirs", ui_cat_other: "Autre", ui_tracker: "Suivi du temps", ui_stop: "Arrêter", ui_notif: "Notifications", ui_read: "Lu", ui_clear: "Vider", wc_today: "Aujourd'hui", wc_add: "+ Tâches", tc_start: "Démarrer", tc_done: "Fait", tc_progress: "Progression" },
};

export const EXTRA: Record<Lang, Record<string, string>> = {
  en: { ...BASE.en, ...HEALTH.en, ...UI.en },
  vi: { ...BASE.vi, ...HEALTH.vi, ...UI.vi },
  es: { ...BASE.es, ...HEALTH.es, ...UI.es },
  de: { ...BASE.de, ...HEALTH.de, ...UI.de },
  it: { ...BASE.it, ...HEALTH.it, ...UI.it },
  fr: { ...BASE.fr, ...HEALTH.fr, ...UI.fr },
};
