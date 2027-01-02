import { labSections } from "../data/lab";
import { profile, resumeUrl } from "../data/profile";
import { useEffect, useRef, useState } from "react";
import { projects, nota } from "../data/projects";
// Add future BBE cases here when their pages are ready.
const studies = nota.hidden?[]:[{ id: "nota", name: "NOTA" }];
export function Navigation({ detail }: { detail: boolean }) {
  const home = detail ? location.pathname : "";

  const up = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    let frame = 0;
    const hero = document.querySelector<HTMLElement>(".hero");
    const update = () => {
      frame = 0;
      const y = Math.max(0, window.scrollY);
      const contacts = document.getElementById("contacts");
      const show = y >= (hero?.offsetHeight ?? innerHeight) - 1 &&
        (!contacts || contacts.getBoundingClientRect().top >= innerHeight);
      up.current?.classList.toggle("shown", show);
      if (up.current) up.current.tabIndex = show ? 0 : -1;
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);
  const [labOpen, showLab] = useState(false);
  const labMenu = useRef<HTMLDivElement>(null);
  const [contacts, toggleContacts] = useState(false);
  const contactMenu = useRef<HTMLDivElement>(null);
  const [expanded, expand] = useState(false);
  const [open, set] = useState(false),
    menu = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!open) expand(false); }, [open]);
  const [date, tick] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => tick(new Date()), 1000);
    function close(e: Event) {
      if (!labMenu.current?.contains(e.target as Node)) showLab(false);
      if (!contactMenu.current?.contains(e.target as Node)) toggleContacts(false);
      if (!menu.current?.contains(e.target as Node)) set(false);
    }
    document.addEventListener("pointerdown", close);
    document.addEventListener("focusin", close);
    return () => {
      clearInterval(id);
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("focusin", close);
    };
  }, []);
  return (
    <>
      <header>
        <a
          className="brand"
          href={home + "#top"}
          aria-label="Дарья Кезик, начало"
        >
          ДК
          <sup>
            <svg
              viewBox="0 0 20 20"
              width="1em"
              stroke="currentColor"
              strokeWidth="2.4"
            >
              <path d="M10 0v20M0 10h20M3 3l14 14M3 17 17 3" />
            </svg>
          </sup>
        </a>
        <nav>
          <div
            ref={menu}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                set(false);
                menu.current?.querySelector("button")?.focus();
              }
            }}
          >
            <button onClick={() => set(!open)} aria-expanded={open}>
              Проекты <span>{open ? "−" : "+"}</span>
            </button>
            {open && (
              <div className="menu" onClick={e => {
                if ((e.target as Element).closest("a")) set(false);
              }}>
                {projects.map(p => (
                  <a key={p.id} href={"?project="+p.id}>{p.name}<i className="out"/></a>
                ))}
                {!nota.hidden && <div className="study-menu"
                  onPointerEnter={e => { if (e.pointerType === "mouse") expand(true); }}
                  onPointerLeave={e => { if (e.pointerType === "mouse" && !e.currentTarget.matches(":focus-within")) expand(false); }}>
                  <a href={home + "#frame-projects"} onFocus={() => expand(true)}>Интересное ↓</a>
                  <button type="button" aria-expanded={expanded} aria-label="Интересное — список проектов"
                    onClick={() => expand(!expanded)}>{expanded ? "−" : "+"}</button>
                  {expanded && <div className="study-links">
                    {studies.map(item => <a key={item.id} href={"?project=" + item.id}>{item.name}<i className="out" /></a>)}
                  </div>}
                </div>}
              </div>
            )}
          </div>
          <div className="lab-menu" ref={labMenu} onKeyDown={e=>{
            if(e.key==="Escape") {
              showLab(false);
              labMenu.current?.querySelector("button")?.focus();
            }
          }}>
            <button type="button" aria-label="Дизайн-лаборатория" aria-expanded={labOpen}
              aria-controls={labOpen?"lab-links":undefined} onClick={()=>showLab(!labOpen)}>
              <span>Дизайн-лаборатория</span><i aria-hidden="true"/>
            </button>
            {labOpen && <div className="menu" id="lab-links">
              {labSections.map(({label,id})=>id ?
                <a key={id} href={home+"#"+id} onClick={()=>showLab(false)}>{label}</a> :
                <span key={label} aria-disabled="true">{label}<small>Скоро</small></span>)}
            </div>}
          </div>
          <a href={home + "#about"}>Обо мне</a>
          <a className="ym-disable-tracklink" href={resumeUrl} target="_blank" rel="noopener noreferrer" data-resume="">
            Резюме<i className="out" />
          </a>
          <div className="contact-menu" ref={contactMenu} onKeyDown={e=>{
            if(e.key==="Escape") {
              toggleContacts(false);
              contactMenu.current?.querySelector("button")?.focus();
            }
          }}>
            <button type="button" aria-expanded={contacts} aria-controls={contacts?"contact-links":undefined}
              onClick={()=>toggleContacts(!contacts)}>Контакты <span>{contacts?"−":"+"}</span></button>
            {contacts && <div className="menu" id="contact-links" onClick={()=>toggleContacts(false)}>
              {profile.links.map(([name,url])=>url && (
                <a className="ym-disable-tracklink" key={name} href={url} data-resume={url===resumeUrl?"":undefined}
                  target={url.startsWith("http")?"_blank":undefined} rel="noopener noreferrer">
                  {name}<i className="out"/>
                </a>
              ))}
              <a href={home+"#contacts"}>Все контакты ↓</a>
              <button type="button" className="privacy-open" onClick={()=>{
                const panel = document.querySelector<HTMLDialogElement>("#analytics");
                if (panel?.open) panel.close();
                panel?.showModal();
              }}>Аналитика сайта</button>
            </div>}
          </div>
        </nav>
        <time>
          <i />
          Москва, {date.toLocaleTimeString("ru", { timeZone: "Europe/Moscow" })}
        </time>
      </header>
      <a
        ref={up}
        href={home + "#top"}
        aria-label="На первый экран"
        className="backtop"
        tabIndex={-1}
      >
        <svg
          viewBox="0 0 40 40"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          aria-hidden="true"
        >
          <path d="M20 37V4M6 18L20 4l14 14" />
        </svg>
      </a>
    </>
  );
}
