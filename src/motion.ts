export const motion = {
  travel: 246,
  slope: 0.62,
  attraction: 0.19,
  followMs: 370,
  ease: 0.085,
  turn: 0.66,
  cycle: 21,
  returnMs: 480,
  scrollMs: 68,
  resizeMs: 95,
  marquee: 27,
};
export const reduced = matchMedia("(prefers-reduced-motion: reduce)");

// Экранные координаты пчёлки после сглаживания.
export const beePoint = { active: false, x: 0, y: 0 };
