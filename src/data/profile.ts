export const resumeUrl = "https://disk.yandex.ru/i/iVkUhZeUdo5VmA";

export const profile = {
  portrait: "IMG_4619",
  greeting: "Привет, я Даша!",
  name: "Дарья Кезик",
  role: "Графический и коммуникационный дизайнер · 3+ года опыта",
  intro:
    "Разрабатываю визуальные концепции и развиваю айдентику брендов — от digital-коммуникаций до упаковки, печатных материалов и оформления пространства.",
  jobs: [
    ["11.2025 — сейчас", "Антрекот и Noods"],
    ["10.2025 — 01.2026", "Abbi.digital"],
    ["12.2024 — 09.2026", "Проектная работа"],
    ["08.2024 — 09.2025", "Лампочка"],
    ["09.2022 — 02.2024", "Коммуникационные проекты ТГУ"],
  ],
  links: [
    ["Telegram", "https://t.me/maarziiik"],
    ["kezik.darya@yandex.ru", "mailto:kezik.darya@yandex.ru"],
    ["HH", "https://hh.ru/resume/5eb3fe51ff0dfcba060039ed1f713869736a36?hhtmFrom=main&print=true"],
    ["LinkedIn", "https://www.linkedin.com/in/darya-kezik-design/"],
    ["Сетка", "https://setka.ru/users/4cb40b3a-6169-473e-bfcb-99dba0708a84"],
    ["Резюме", resumeUrl],
  ],
};
export const photo = (name: string) =>
  import.meta.env.BASE_URL + "photos/" + name + (name === "мышка" ? ".png" : ".webp");
