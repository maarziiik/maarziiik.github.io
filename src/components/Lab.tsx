import { lab, type Study } from "../data/lab";
import { useLayoutEffect, useRef, useState } from "react";
import { useViewer } from "./Viewer";
import { NotaPreview } from "./Nota";
import { img } from "../data/projects";
declare const offlineFiles: Record<string,string>;
function media(path:string) {
  return typeof offlineFiles==="undefined"?import.meta.env.BASE_URL + path.replace(/^\//,""):offlineFiles[path.replace(/^\//,"")]||path;
}
export function Studies() {
  return (
    <section id="projects">
      <h2>Проекты</h2>
      <NotaPreview />
    </section>
  );
}

function Experiment({item}:{item:Study}) {
  const open=useViewer();
  const [split,setSplit]=useState(50);
  return <figure>
    {item.kind==="retouch" ? <div className="compare">
      <img src={img(item.before)} alt="До ретуши"/>
      <img src={img(item.after)} alt="После ретуши" style={{clipPath:"inset(0 0 0 "+split+"%)"}}/>
      <input type="range" aria-label="Сравнить до и после" value={split} onChange={e=>setSplit(+e.target.value)}/>
    </div> : item.kind==="motion" ? <video muted playsInline controls preload="metadata"
      src={media(item.file)}
      onPointerEnter={e=>{if(e.pointerType==="mouse"&&!matchMedia("(prefers-reduced-motion:reduce)").matches){
        e.currentTarget.muted=true;void e.currentTarget.play().catch(()=>{});
      }}}
      onPointerLeave={e=>{if(e.pointerType==="mouse")e.currentTarget.pause()}}/>
    : <button aria-label="Увеличить работу" onClick={()=>open([{key:item.key,title:"Дизайн-лаборатория",alt:item.title}],0)}>
      <img src={img(item.key)} alt={item.title}/>
    </button>}
    <figcaption>{item.title}</figcaption>
  </figure>
}
export function Lab() {
  const panel = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const node = panel.current!;
    const size = new ResizeObserver(() =>
      node.style.setProperty("--lab-height", node.offsetHeight + "px"));
    size.observe(node);
    return () => size.disconnect();
  }, []);
  return (
    <section id="lab" ref={panel}>
      <h2>Дизайн-лаборатория</h2>
      <div className="lab-copy"><p><strong>Творческие эксперименты за пределами коммерческих проектов</strong></p><p>Исследую визуальные приёмы, экспериментирую с нейросетями, ретушью, анимацией и графикой. Осваиваю новые инструменты и форматы, которые затем применяю в коммерческих задачах</p></div>
      <div className="experiments">
        {lab.filter(item=>item.approved).map(item=><Experiment key={item.title} item={item}/>)}
      </div>
      {["Ретушь и цветокоррекция","AI-фотография","Motion Design","Типографические эксперименты","Самостоятельные концепты"].map(x=>
        <div className="row" key={x}>{x}</div>)}
    </section>
  );
}
