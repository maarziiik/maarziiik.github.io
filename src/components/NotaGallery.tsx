import { useViewer } from "./Viewer";
import { useEffect, useRef } from "react";
import { img } from "../data/projects";

const logos = import.meta.glob<string>("../nota/*.svg", { eager: true, query: "?inline", import: "default" });
const palette = [
  ["Айвори", "#F2E5D3", "#682621"], ["Бургунди", "#682621", "#F2E5D3"], ["Горчичный", "#CD8639", "#231612"],
  ["Оливковый", "#666547", "#F2E5D3"], ["Серый", "#33312D", "#CD8639"], ["Эспрессо", "#231612", "#666547"],
];

function Wordmark() {
  return <div className="nota-ink" role="radiogroup" aria-label="Цвет логотипа">
    {palette.map(([name, hex, background], i) => (
      <label key={hex}>
        <input type="radio" name="nota-ink" defaultChecked={i === 0} style={{backgroundColor:hex}} />
        <span className="nota-mark" style={{backgroundColor: background}}>
          <img src={logos["../nota/l0" + i + ".svg"]} alt="Nota" />
        </span>
        <small>{name}</small><small>{hex}</small>
      </label>
    ))}
  </div>;
}

const references = ["Матовая керамика в тёплом боковом свете", "Тёмная посуда на деревянной столешнице"]
  .map((alt, i) => ({alt, key: "nota-r0" + i, title: "Референсы"}));
const shots = [
  "p02","p00","p03","p01","g00","g01","g02","g03","g04","g10","g11","g09","g17","g18",
  "g07","g08","g12","g13","g14","g15","g16","g05","g06","g19","g20",
].map((id, i) => ({
  key: "nota-" + id, title: "AI-фотосессия",
  alt: (i < 5 ? "Паппарделле с грибами" : i < 9 ? "Отдельное блюдо" : i < 18 ? "Сочетания блюд" : "Общий стол") + ", кадр " + (i + 1)
}));

import {series, slides} from "../data/projects";

function Metrics({ items }: { items: string[][] }) {
  return <dl className="nota-metrics">
    {items.map(([number, label]) => <div key={label}><dt>{label}</dt><dd>{number}</dd></div>)}
  </dl>;
}

export function NotaGallery() {
  const gallery = useRef<HTMLDivElement>(null);
  // Avoid assigning large embedded URLs until the image approaches the viewport.
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const photo = entry.target as HTMLImageElement;
        photo.src = img(photo.dataset.notaImage!);
        observer.unobserve(photo);
      }
    }, {rootMargin: "480px"});
    gallery.current!.querySelectorAll("[data-nota-image]").forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  const open = useViewer();
  const rail = useRef<HTMLDivElement>(null);
  function stepRail(direction: number) {
    const row = rail.current!;
    const step = (row.children[1] as HTMLElement).offsetLeft - (row.children[0] as HTMLElement).offsetLeft;
    const end = row.scrollWidth - row.clientWidth;
    const x = row.scrollLeft;
    row.scrollTo({left: direction > 0 && x >= end - 2 ? 0 : direction < 0 && x < 2 ? end :
      x + direction * step * Math.floor(row.clientWidth / step)});
  }
  return (
    <div ref={gallery} className="nota-gallery">
      <section className="nota-brand">
        <div>
          <h2><span className="nota-num">03</span>Логотип</h2>
          <p>Я выбрала узкий гротеск Akrobat Regular. Штрих над буквой «t» превращает её в музыкальную ноту и обыгрывает название бистро.</p>
        </div>
        <Wordmark />
        <div>
          <h2><span className="nota-num">04</span>Цветовая палитра</h2>
          <p>Оттенки я взяла из самих блюд, керамики и отделки бистро. Так логотип и графика продолжают цвета фотографии.</p>
          <small>Выбери оттенок, чтобы перекрасить логотип.</small>
        </div>
        <div>
          <h2><span className="nota-num">05</span>Типографика</h2>
          <p>Чтобы на карточке поста легко было найти название блюда, я набрала его Akrobat SemiBold. Для состава и цен выбрала Light, а для подписи бренда — Regular.</p>
        </div>
      </section>
      <section className="nota-refs">
        <div>
          <h2><span className="nota-num">06</span>Референсы и визуальный язык</h2>
          <p>В интерьерах бистро меня зацепило, как мягкий свет ложится на дерево и матовую керамику. Для съёмки я добавила холодные поверхности из стали и бетона, чтобы подчеркнуть тёплые оттенки блюд.</p>
        </div>
        <div className="nota-duo">{references.map((item, i) =>
          <button key={item.key} onClick={() => open(references,i)}><img decoding="async" data-nota-image={item.key} style={{aspectRatio:"1"}} alt={item.alt}/></button>
        )}</div>
      </section>
      <section>
        <div className="nota-process">
          <div>
            <h2><span className="nota-num">07</span>AI-фотосессия</h2>
            <p>Я придумала шесть блюд для сезонного меню и выстроила съёмку от макрокадров пасты до общего стола. Чтобы разные ракурсы складывались в одну серию, в каждой генерации я сохраняла направление света, посуду и материалы.</p>
          </div>
          <Metrics items={[["50+", "AI-генераций"], ["6", "Концепций блюд"], ["3", "Типа композиций"]]} />
        </div>
        <div className="nota-rail-head">
          <small>Пробы ракурсов · {shots.length} кадров</small>
          <button aria-label="Предыдущие кадры" onClick={() => stepRail(-1)}>←</button>
          <button aria-label="Следующие кадры" onClick={() => stepRail(1)}>→</button>
        </div>
        <div className="nota-rail" ref={rail}>
          {shots.map((item,i) => <button key={item.key} onClick={() => open(shots,i)}>
            <img decoding="async" data-nota-image={item.key} style={{aspectRatio: /g(05|08|10|13|14|18|19)$/.test(item.key) ? "1080/1341" : "871/1560"}} alt={item.alt}/>
          </button>)}
        </div>
      </section>
      {series.map((group, i) => group.captions.length && !group.hidden ? (
        <section key={group.title} data-nota={group.id}>
          <h2><span className="nota-num">{String(i+8).padStart(2,"0")}</span>{i < 2 ? "Пост «" + group.title + "»" : i === 2 ? "Анонс меню — Stories" : group.title}</h2>
          <p>{group.copy}</p>
          <div className={"nota-grid group-" + i}>
            {slides.map((slide) => slide.title !== group.title ? null : (
              <button type="button" key={slide.key} aria-label={"Увеличить — " + slide.alt}
                onClick={() => { const album=slides.filter(s=>s.title===group.title); open(album,album.indexOf(slide)); }}>
                <img decoding="async" data-nota-image={slide.key} style={{aspectRatio: ["4/5","4/5","9/16","1850/1206"][i]}} alt={slide.alt} />
              </button>
            ))}
          </div>
        </section>
      ) : null)}
      <section>
        <div className="nota-credits">
          <div><h3>Моя роль</h3><p>Разработка визуальной концепции, логотипа, цветовой и типографической системы, арт-дирекшн AI-фотосессии, дизайн и вёрстка коммуникаций.</p></div>
          <div><h3>Инструменты</h3><p>Figma, Adobe Illustrator, Google AI Studio (Nano Banana Pro), ChatGPT.</p></div>
        </div>
      </section>
    </div>
  );
}
