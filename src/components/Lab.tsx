import { lab, labSections, type Study } from "../data/lab";
import { type CSSProperties, type PointerEvent, useLayoutEffect, useRef, useState } from "react";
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

type Pair = Extract<Study,{kind:"retouch"}>;
const pairs = lab.filter((item):item is Pair => item.approved && item.kind==="retouch");
const brands = [...new Set(pairs.map(item=>item.brand))];
const others = lab.filter((item):item is Exclude<Study,Pair>=>item.approved && item.kind!=="retouch");
const initialSplit = 50;

function Retouch() {
  const [brand, setBrand] = useState(brands[0]);
  const series = pairs.filter(pair=>pair.brand===brand);
  const [index, select] = useState(0);
  const rail = useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{
    const list=rail.current!;
    const active=list.children[index] as HTMLElement;
    const x=active.offsetLeft;
    if(index===0) list.scrollLeft=0;
    else if(x<list.scrollLeft || x+active.offsetWidth>list.scrollLeft+list.clientWidth)
      list.scrollLeft=x-(list.clientWidth-active.offsetWidth)/2;
  },[brand,index]);
  const [split, setSplit] = useState(initialSplit);
  const [paired,setPaired] = useState(false);
  const [lens,setLens] = useState(false);
  const item = series[index];
  function inspect(e:PointerEvent<HTMLButtonElement>) {
    if (!lens || !e.isPrimary) return;
    const frame = e.currentTarget;
    const rect = frame.getBoundingClientRect();
    const percent = (n:number)=>Math.max(0,Math.min(100,n*100))+"%";
    frame.parentElement!.style.setProperty("--x",percent((e.clientX-rect.left)/rect.width));
    frame.parentElement!.style.setProperty("--y",percent((e.clientY-rect.top)/rect.height));
  }
  useLayoutEffect(()=>{
    setLens(false);
    setPaired(false);
    setSplit(initialSplit);
  },[item.before,item.after]);
  const open = useViewer();
  const zoom = (side:number) => open([item.before,item.after].map((key,i)=>({
        key,alt:item.title,title:item.brand+" · "+(i?"После":"До")})),side);
  function show(next:number) {
    select((next+series.length)%series.length);
  }
  useLayoutEffect(()=>{
    function navigate(event:KeyboardEvent) {
      if(event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if(event.key!=="ArrowLeft" && event.key!=="ArrowRight") return;
      const figure=rail.current?.closest("figure");
      if(!figure || document.querySelector(".viewer,header [aria-expanded=true]")) return;
      const target=event.target;
      if(target instanceof HTMLElement && (target.isContentEditable ||
        (target.matches("input,textarea,select,video,button,a") && !figure.contains(target) && target.matches(":focus-visible")))) return;
      // A sticky panel can still be in the viewport behind the next section.
      const photo=figure.querySelector(".compare")!;
      const box=photo.getBoundingClientRect();
      if(!photo.contains(document.elementFromPoint(box.left+box.width/2,box.top+box.height/2))) return;
      event.preventDefault();
      const direction=event.key==="ArrowRight"?1:-1;
      select(current=>(current+direction+series.length)%series.length);
    }
    window.addEventListener("keydown",navigate);
    return ()=>window.removeEventListener("keydown",navigate);
  },[series.length]);
  return <figure className="retouch" aria-keyshortcuts="ArrowLeft ArrowRight">
    <div className="series">
      {brands.map(brand=><button key={brand} aria-pressed={brand===item.brand}
        onClick={()=>{setBrand(brand);show(0)}}>{brand}</button>)}
      {series.length>1 && <div className="pair-nav">
      <button className="enlarge" aria-label="Увеличить фотографию" onClick={()=>zoom(paired?1:split>50?0:1)}><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M2 8V2h6m4 0h6v6M2 12v6h6m4 0h6v-6"/></svg></button>

        <button onClick={()=>show(index-1)} aria-label="Предыдущая пара">←</button>
        <span aria-live="polite">{index+1} / {series.length}</span>
        <button onClick={()=>show(index+1)} aria-label="Следующая пара">→</button>
      </div>}
    </div>
    <div className="comparison-stage" style={{"--ratio":item.ratio} as CSSProperties}>
    {paired ? <div className="compare pair-view" data-lens={lens}>
      {[item.before,item.after].map((key,i)=>
        <button key={key} onClick={e=>{if(!lens || e.detail===0) zoom(i)}}
          onPointerDown={inspect} onPointerMove={inspect}>
          <img draggable={false} src={img(key)} alt={item.title+(i?" после ретуши":" до ретуши")}/>
          {lens && <span className="lens" aria-hidden="true"><img draggable={false} src={img(key)} alt=""/></span>}
        </button>)}
    </div> : <div className="compare" key={item.before}>
      <img src={img(item.before)} alt={item.title+" до ретуши"}/>
      <img src={img(item.after)} alt={item.title+" после ретуши"} style={{clipPath:"inset(0 0 0 "+split+"%)"}}/>
      {split>0 && split<100 && <span className="divider" aria-hidden="true" style={{left:split+"%"}}/>}
      <input type="range" min="0" max="100" aria-label="Сравнить до и после ретуши. Вверх и вниз — ползунок, влево и вправо — фотографии"
        aria-valuetext={split+"% до ретуши"} value={split} onChange={e=>setSplit(+e.target.value)}/>
    </div>}
    </div>
    <figcaption>
      <button onClick={()=>paired?zoom(0):setSplit(100)}>До</button>
      <button className="layout-toggle" onClick={()=>{setLens(false);setPaired(!paired);setSplit(initialSplit)}}>
        <svg width="18" height="16" viewBox="0 0 18 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
          {paired ? <path d="M9 0v16M1 8h16M4 5L1 8l3 3m10-6 3 3-3 3"/> : <path d="M1 2h6v12H1zM11 2h6v12h-6z"/>}
        </svg>{paired?"Ползунок":"Рядом"}
      </button>
      {paired && <button className="lens-toggle" aria-pressed={lens} onClick={()=>setLens(!lens)}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <circle cx="6.5" cy="6.5" r="5"/><path d="M10 10l5 5M4 6.5h5"/>{!lens && <path d="M6.5 4v5"/>}
        </svg>Лупа
      </button>}
      <button className="result-switch" onClick={()=>paired?zoom(1):setSplit(0)}>После</button>
    </figcaption>
    <div className="retouch-strip" ref={rail} aria-label="Фотографии серии">
      {series.map((pair,i)=><button key={pair.before} aria-label={pair.title} aria-pressed={i===index}
        onClick={()=>show(i)}><img loading={location.protocol==="file:"?"eager":"lazy"} alt="" src={img(pair.after+"-thumb")}/></button>)}
    </div>
  </figure>
}

function Experiment({item}:{item:Exclude<Study,Pair>}) {
  const open=useViewer();
  return <figure>
    {item.kind==="motion" ? <video muted playsInline controls preload="metadata"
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
export function Lab({page}:{page:{hash:string}}) {
  const [retouch, setRetouch] = useState(pairs.length>0);
  useLayoutEffect(()=>{
    if(page.hash==="#lab-retouch" || page.hash==="#lab-concepts")
      setRetouch(page.hash==="#lab-retouch");
  },[page]);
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
      <div className="experiments" id="lab-preview">
        {retouch ? <Retouch/> : others.map(item=><Experiment key={item.title} item={item}/>)}
      </div>
      {labSections.map(({label:x,id})=> pairs.length && id ?
        <button key={x} className="row" aria-controls="lab-preview" aria-pressed={retouch===(id==="lab-retouch")}
          onClick={()=>{
            setRetouch(id==="lab-retouch");
            if(!matchMedia("(min-width:760px) and (min-height:540px)").matches)
              document.getElementById("lab-preview")?.scrollIntoView({block:"start"});
          }}>{x}<span aria-hidden="true">{retouch===(id==="lab-retouch")?"●":<i className="out"/>}</span></button>
        : <div className="row" key={x}>{x}</div>)}
    </section>
  );
}
