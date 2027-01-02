import { useEffect, useLayoutEffect, useRef } from "react";
import { choice, consent, syncConsent, view } from "../analytics";
import "./Privacy.css";

export function Privacy({project}:{project:string|null}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    if (!["yes","no"].includes(choice() || "")) dialog.current?.showModal();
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
    onCancel={e=>{ e.preventDefault(); dialog.current?.close(); }}>
    <h2 id="analytics-title" tabIndex={-1} autoFocus>Аналитика сайта</h2>
    <p>С вашего согласия Яндекс Метрика использует cookie и получает данные об устройстве, просмотрах и кликах. Выбор можно изменить в меню «Контакты».</p>
    <details>
      <summary>Как это работает</summary>
      <p>Яндекс получает IP-адрес, сведения о браузере и действиях на сайте. Я вижу статистику просмотров проектов, переходов в Telegram и к резюме. Вебвизор и электронная коммерция отключены.</p>
      <p>Сайт работает и без аналитики. Выбор сохраняется в этом браузере. При отключении страница обновится.</p>
      <a href="https://yandex.ru/legal/confidential/" target="_blank" rel="noopener noreferrer">Политика Яндекса ↗</a>
    </details>
    <div><button onClick={()=>decide(false)}>Отказаться</button>
    <button onClick={()=>decide(true)}>Разрешить</button></div>
  </dialog>;
}
