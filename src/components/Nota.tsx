import { useViewer } from "./Viewer";
import { useLayoutEffect, useState } from "react";
import { NotaGallery } from "./NotaGallery";
import { img, nota, labels, slides, linkFor } from "../data/projects";
import "./Nota.css";

const credit = "2026 · Тестовое задание для lowkey";
const cover = nota.art[0] || "nota-41";
const album=slides.filter(s=>s.title===slides.find(t=>t.key===cover)?.title);
const description = "NOTA — шесть блюд сезонного меню";

export function NotaPreview() {
  return (
    <figure id="nota">
      <div className="nota-preview">
        {nota.art.map((key,i)=><a key={key} className={i===2||i===4?"wide-shot":""} data-nota={key==="nota-40"?"pasta":"menu"} href={linkFor(nota)}>
          <img src={img(key)} alt={labels[key]}/>
        </a>)}
      </div>
      <figcaption>
        <strong><a href="?project=nota">NOTA</a></strong>
        <small>{credit}</small>
        <span>{nota.preview}</span>
        <a className="under" href="?project=nota">О проекте<i className="out" /></a>
      </figcaption>
    </figure>
  );
}

export function Nota() {
  const open = useViewer();
  // Paint the cover first. History restoration needs the full page immediately.
  const [ready, setReady] = useState(() => history.state?.y != null);
  useLayoutEffect(() => {
    if (ready) return;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setReady(true));
    });
    return () => cancelAnimationFrame(frame);
  }, [ready]);
  return (
    <article className="nota-page detail">
      <div className="nota-overview">
      <div className="nota-heading">
        <a data-return="" href="#frame-projects">← Проекты</a>
        <h1>NOTA — визуальная концепция городского бистро</h1>
        <small>{nota.type} · {nota.period}</small>
      </div>

      <div className="nota-copy">
        <div>
          <h2><span className="nota-num">01</span>О проекте</h2>
          {nota.about.map((text,i)=><p key={text}>{i===1?<strong>{text}</strong>:text}</p>)}
        </div>
        <div className="nota-result">
          <h2><span className="nota-num">02</span>Результат</h2>
          <dl className="results">
            {nota.metrics.map(([value,caption])=><div key={caption}><dt>{caption}</dt><dd>{value}</dd></div>)}
          </dl>
        </div>
      </div>
      <button className="nota-cover" aria-label="Увеличить обложку NOTA" onClick={()=>open(album,album.findIndex(s=>s.key===cover))}>
        <img width="1080" height="1350" src={img(cover)} alt={description}/>
      </button>
      </div>
      {ready && <NotaGallery />}
      <a className="under" data-return="" href="#frame-projects">← Проекты</a>
    </article>
  );
}
