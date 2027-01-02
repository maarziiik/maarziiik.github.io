import { profile, resumeUrl } from "./data/profile";

const id = 116854645;
const origin = "https://maarziiik.github.io";
const source = "https://mc.yandex.ru/metrika/tag.js?id=" + id;
const key = "portfolio.analytics.v1";
const telegram = profile.links.find(([label]) => label === "Telegram")?.[1];
type Queue = ((...args: unknown[]) => void) & { a?: IArguments[]; l?: number };
declare global { interface Window { ym?: Queue } }

export function choice() {
  try { return localStorage.getItem(key); } catch { return null; }
}

let enabled = choice() === "yes";
let initialized = false;
let previous = "";

function send(method: string, ...args: unknown[]) {
  if (!enabled || location.origin !== origin) return;
  try { window.ym?.(id, method, ...args); } catch { /* Analytics must never interrupt routing. */ }
}

// Click maps read location.href independently of hit(). Ignore untrusted parameters.
function safeAddress(url: string) {
  return location.href === url || (url === origin + "/" &&
    !location.search && /^#(?:top|contacts|about|lab-retouch|lab-concepts|frame-[a-z]+)$/.test(location.hash));
}

function start(url: string) {
  if (initialized) return;
  initialized = true;
  // Yandex tag bootstrap, delayed until opt-in. No unconditional noscript beacon.
  if (!window.ym) {
    const queue: Queue = function () { (queue.a ||= []).push(arguments); };
    queue.l = Date.now();
    window.ym = queue;
  }
  if (![...document.scripts].some(s => s.src === source)) {
    const tag = document.createElement("script");
    tag.async = true;
    tag.src = source;
    tag.referrerPolicy = "no-referrer";
    document.head.appendChild(tag);
  }
  send("init", { ssr:true, clickmap:safeAddress(url), accurateTrackBounce:true, trackLinks:true,
    webvisor:false, ecommerce:false, defer:true, url, referrer: referral() });
}

function referral() {
  try {
    const ref = new URL(document.referrer);
    return /^https?:$/.test(ref.protocol) ? ref.origin + "/" : "";
  } catch { return ""; }
}

// Only the project ID resolved by the router is used, never free-form URL data.
export function view(project: string | null) {
  if (!enabled || location.origin !== origin) return;
  const url = origin + "/" + (project ? "?project=" + encodeURIComponent(project) : "");
  document.body.classList.toggle("ym-disable-clickmap", !safeAddress(url));
  if (previous === url) return;
  start(url);
  send("hit", url, { title: document.title, referer: previous || referral() });
  previous = url;
  if (project) send("reachGoal", "case_open", { project_id: project });
}

export function contact(event: MouseEvent) {
  if (event.button !== (event.type === "auxclick" ? 1 : 0)) return;
  const link = event.target instanceof Element && event.target.closest("a");
  if (!link) return;
  if (link.href === resumeUrl) send("reachGoal", "resume_click");
  else if (link.href === telegram) send("reachGoal", "telegram_click");
}

export function consent(allow: boolean, project: string | null, save = true) {
  if (save) {
    try { localStorage.setItem(key, allow ? "yes" : "no"); } catch { /* In-memory only */ }
  }
  if (!allow && initialized) {
    send("destruct");
    enabled = false;
    location.reload(); // unload all third-party listeners, including pending tag loads
    return;
  }
  enabled = allow;
  if (allow) view(project);
}

export function syncConsent(project: string | null) {
  const update = (e: StorageEvent) => {
    if (e.key === key || e.key === null) consent(choice() === "yes", project, false);
  };
  window.addEventListener("storage", update);
  return () => window.removeEventListener("storage", update);
}
