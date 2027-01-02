import { useEffect, useLayoutEffect, useRef } from "react";
import { choice, consent, syncConsent, view } from "../analytics";
import "./Privacy.css";

export function Privacy({project}:{project:string|null}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const panel = dialog.current!;
    if (["yes","no"].includes(choice() || "")) return;
    // The first invitation is non-modal. Browsing without answering never opts in.
    panel.open = true;
    const root = document.documentElement;
    const reserve = () => {
      if (panel.open && !panel.matches(":modal") && !panel.querySelector("details[open]"))
        root.style.setProperty("--invite-height", panel.offsetHeight + "px");
    };
    reserve();
    const observer = new ResizeObserver(reserve);
    observer.observe(panel);
    const startY = window.scrollY;
    function dismiss() {
      if (panel.open && !panel.matches(":modal")) panel.close();
    }
    function scroll() {
      if (Math.abs(window.scrollY - startY) > 60 && !panel.querySelector("details[open]")) dismiss();
    }
    function outside(e:Event) {
      if (!panel.contains(e.target as Node)) dismiss();
    }
    function escape(e:KeyboardEvent) {
      if (e.key === "Escape") dismiss();
    }
    window.addEventListener("scroll",scroll,{passive:true});
    document.addEventListener("pointerdown",outside,true);
    document.addEventListener("focusin",outside);
    document.addEventListener("keydown",escape);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--invite-height");
      window.removeEventListener("scroll",scroll);
      document.removeEventListener("pointerdown",outside,true);
      document.removeEventListener("focusin",outside);
      document.removeEventListener("keydown",escape);
    };
  }, []);
  useEffect(() => {
    view(project);
    return syncConsent(project);
  }, [project]);
  function decide(allow:boolean) {
    dialog.current?.close();
    consent(allow,project);
  }
  return <dialog className="ym-disable-clickmap" id="analytics" ref={dialog} aria-labelledby="analytics-title"
    onClose={e=>{ e.currentTarget.querySelector("details")?.removeAttribute("open"); }}>
    <div className="invitation">
      <h2 id="analytics-title" tabIndex={-1}>Люблю смотреть на циферки</h2>
      <p>Мне интересно, какие работы вы открываете чаще. Можно включить Яндекс Метрику с cookie?</p>
      <details>
        <summary>Что я увижу?</summary>
        <p>Я увижу, сколько раз открывали проекты, переходили в Telegram и к резюме. Так я смогу понять, что меняется после обновлений сайта.</p>
        <p>Яндекс получает IP-адрес, сведения о браузере, устройстве, просмотрах и кликах. Вебвизор и электронная коммерция отключены.</p>
        <p>Сайт работает и без аналитики. Выбор сохраняется в этом браузере. Изменить его можно в меню «Контакты» → «Аналитика сайта». При отключении страница обновится.</p>
        <a href="https://yandex.ru/legal/confidential/" target="_blank" rel="noopener noreferrer">Политика Яндекса ↗</a>
      </details>
    </div>
    <div className="decisions"><button onClick={()=>decide(false)}>Нет, спасибо</button>
    <button onClick={()=>decide(true)}>Разрешить</button></div>
  </dialog>;
}
