import { BiographyBackground } from "./BiographyBackground";
import { profile, photo, resumeUrl } from "../data/profile";
export function About() {
  return (
    <>
      <section id="about">
        <BiographyBackground area="about" />
        <div>
          <h2>Обо мне</h2>
          <p>Я — Дарья Кезик, графический и коммуникационный дизайнер из Москвы</p>
          <p>Более двух лет работаю с ресторанными брендами. Разрабатываю визуальные концепции, рекламные коммуникации, упаковку и печатные материалы. Сопровождаю проекты от идеи до реализации</p>
          <p>Изучаю коммуникационный дизайн в Bang Bang Education, экспериментирую с нейросетями и расширяю свой инструментарий</p>
          <h3>Опыт</h3>
          {profile.jobs.map(([when, where]) => (
            <div className="row" key={when}>
              <span>
                {where}
                <small>Графический дизайнер</small>
              </span>
              <small>{when}</small>
            </div>
          ))}
          <h3>Компетенции</h3>Айдентика, упаковка, вёрстка меню, ретушь, афиши и
          предпечатная подготовка.
          <h3>Инструменты</h3>Figma, Photoshop, Illustrator, InDesign, CapCut,
          Nano Banana Pro.
          <h3>Образование</h3><ul className="education">
            <li>Факультет психологии, ТГУ, диплом с отличием (2026)</li>
            <li>Цифровой дизайн, ТГУ (2024)</li>
            <li>Bang Bang Education, обучение до 2027 года</li>
          </ul>
          <a className="under ym-disable-tracklink" href={resumeUrl} target="_blank" rel="noopener noreferrer" data-resume="">
            Открыть резюме (PDF)<i className="out" />
          </a>
        </div>
        <img
          loading="eager"
          src={photo("IMG_3661")}
          alt="Дарья на набережной"
        />
      </section>
      <footer id="contacts">
        <h2>Контакты</h2>
        <div>
          {profile.links.map(([label, url]) =>
            url ? (
              <a className="ym-disable-tracklink" key={label} href={url}
                target={url.startsWith("https:") ? "_blank" : undefined}
                rel={url.startsWith("https:") ? "noopener noreferrer" : undefined}
                data-resume={url === resumeUrl ? "" : undefined}
              >
                {label}
                {url.startsWith("http") ?<i className="out" /> : ""}
              </a>
            ) : (
              <span key={label} title="Ссылка пока не добавлена">
                {label}
              </span>
            ),
          )}
        </div>
        <a href="#top">Наверх ↑</a>
      </footer>
    </>
  );
}
