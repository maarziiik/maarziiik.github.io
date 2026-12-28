import { createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { img } from "../data/projects";
import { typeset } from "../typography";
import "./Viewer.css";

type Slide = {key:string; alt:string; title:string};
const Viewer = createContext<(slides:Slide[], index:number)=>void>(()=>{});
export const useViewer = () => useContext(Viewer);

export function ViewerProvider({children}:{children:ReactNode}) {
  const [album, setAlbum] = useState<Slide[]>([]);
  const [index, select] = useState(0);
  const [closing, close] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const touch = useRef<number|null>(null);
  const [shown, display] = useState(0);
  const current = album[shown];
  // Keep the current frame and caption together until the requested photo is ready.
  useLayoutEffect(()=>{
    if (!album.length || closing || index===shown) return;
    let cancelled=false;
    const next=new Image();
    next.src=img(album[index].key);
    next.decode().then(()=>{
      if (!cancelled) display(index);
    }).catch(()=>{
      if (!cancelled) select(shown);
    });
    return ()=>{cancelled=true};
  },[album,index,shown,closing]);
  const move = (n:number) => select(i => (i+n+album.length)%album.length);
  useLayoutEffect(()=>{
    if (!album.length) return;
    const main = document.querySelector("main")!;
    const previous = document.activeElement as HTMLElement;
    main.inert = true;
    panel.current!.querySelector("button")!.focus({preventScroll:true});
    const back = () => close(true);
    function keyboard(e:KeyboardEvent) {
      if(e.key==="Escape") back();
      else if(e.key==="ArrowLeft") move(-1);
      else if(e.key==="ArrowRight") move(1);
      else return;
      e.preventDefault();
    }
    window.addEventListener("keydown",keyboard);
    window.addEventListener("popstate",back);
    return ()=>{
      window.removeEventListener("keydown",keyboard);
      window.removeEventListener("popstate",back);
      main.inert = false;
      previous?.focus({preventScroll:true});
    };
  },[album]);
  useLayoutEffect(()=>{
    if (!closing) return;
    const timer = setTimeout(()=>{setAlbum([]);close(false)},matchMedia("(prefers-reduced-motion:reduce)").matches ? 0 : 190);
    return ()=>clearTimeout(timer);
  },[closing]);
  return <Viewer.Provider value={(items,n)=>{select(n);display(n);setAlbum(items)}}>
    {children}
    {current && createPortal(
      <div ref={panel} className={"viewer"+(closing?" closing":"")} role="dialog" aria-modal="true" aria-label="Просмотр работ"
        onClick={e=>{if(!(e.target as Element).closest("button,img")) close(true)}}
        onTouchStart={e=>{touch.current=e.touches.length===1?e.touches[0].clientX:null}}
        onTouchEnd={e=>{
          if(touch.current===null)return;
          const dx=e.changedTouches[0].clientX-touch.current;
          if(Math.abs(dx)>48)move(dx<0?1:-1);
          touch.current=null;
        }}
        onKeyDown={e=>{
          if(e.key==="Tab"){
            const buttons=Array.from(panel.current!.querySelectorAll("button"));
            e.preventDefault();
            buttons[(buttons.indexOf(document.activeElement as HTMLButtonElement)+(e.shiftKey?-1:1)+buttons.length)%buttons.length].focus();
          }
        }}>
        <div className="viewer-head"><span aria-live="polite">{typeset(current.title)} · {shown+1} / {album.length}</span>
          <button aria-label="Закрыть" onClick={()=>close(true)}>×</button></div>
        <img className={current.key.startsWith("retouch-") ? "retouch-photo" : undefined} src={img(current.key)} alt={current.alt}/>
        <div className="viewer-controls">{album.length>1 && <>
          <button aria-label="Предыдущий макет" onClick={()=>move(-1)}>←</button>
          <button aria-label="Следующий макет" onClick={()=>move(1)}>→</button>
        </>}</div>
      </div>,document.body)}
  </Viewer.Provider>
}
