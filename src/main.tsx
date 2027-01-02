import { ViewerProvider } from "./components/Viewer";
import { Nota } from "./components/Nota";
import { useTypography } from "./typography";
import { useBiographyLayout } from "./components/useBiographyLayout";
import { createRoot } from "react-dom/client";
import { useLayoutEffect, useState, type MouseEvent } from "react";
import "@fontsource-variable/inter/index.css";
import "./style.css";
import "./stack.css";
import { projects, nota as study } from "./data/projects";
import { Navigation } from "./components/Navigation";
import { Hero } from "./components/Hero";
import { Cursor } from "./components/Cursor";
import { Case } from "./components/Case";
import { Lab, Studies } from "./components/Lab";
import { About } from "./components/About";

import { Privacy } from "./components/Privacy";
import { contact } from "./analytics";

const homeTitle = document.title;
function route(url:URL) {
  const params = url.hash ? new URLSearchParams(url.hash.slice(1)) : url.searchParams;
  const id=params.get("project");
  const brand=id==="nota"&&!study.hidden?study:projects.find(p=>p.id===id);
  return {brand,hash:url.hash};
}
history.scrollRestoration="manual";

function App() {
  const [page,setPage]=useState(()=>route(new URL(location.href)));
  const {brand}=page;
  const project=brand?.id??null;
  const nota=brand===study;
  const index=brand ? projects.indexOf(brand) : -1;
  useTypography();
  useBiographyLayout(project);

  // Let tall panels scroll to their last row before the next panel covers them.
  useLayoutEffect(() => {
    if (project) return;
    const panels = document.querySelectorAll<HTMLElement>(".deck .frame > section");
    const observer = new ResizeObserver(entries => {
      for (const {target} of entries) {
        const panel = target as HTMLElement;
        panel.style.setProperty("--panel-height", panel.offsetHeight + "px");
      }
    });
    panels.forEach(panel => observer.observe(panel));
    return () => observer.disconnect();
  }, [project]);

  function navigate(event:MouseEvent<HTMLElement>) {
    if(event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return;
    const link=(event.target as Element).closest("a");
    if(!link||link.target||link.hasAttribute("download"))return;
    const url=new URL(link.href);
    if(url.origin!==location.origin || url.pathname!==location.pathname)return;
    const next=route(url);
    if(!next.brand && !url.hash)return;
    event.preventDefault();
    const previous=history.state||{};
    const homeY=brand?previous.homeY:scrollY;
    const y=link.hasAttribute("data-return")?homeY:undefined;
    history.replaceState({...previous,y:scrollY},"");
    if(location.protocol==="file:"){
      url.hash=next.brand?url.search.slice(1):url.hash;
      url.search=location.search;
    }
    history.pushState({homeY,y},"",url);
    setPage(next);
  }
  useLayoutEffect(()=>{
    const pop=()=>setPage(route(new URL(location.href)));
    window.addEventListener("popstate",pop);
    return ()=>window.removeEventListener("popstate",pop);
  },[]);
  useLayoutEffect(()=>{
    document.title=brand?brand.name+" — Дарья Кезик":homeTitle;
    const y=history.state?.y;
    const labLink=page.hash==="#lab-retouch" || page.hash==="#lab-concepts";
    const anchor=!brand && document.getElementById(labLink ?
      (matchMedia("(min-width:760px) and (min-height:540px)").matches?"frame-lab":"lab-preview") : page.hash.slice(1));
    const restore=()=>{
      if(y!=null)scrollTo({top:y,behavior:"instant"});
      else if(anchor)anchor.scrollIntoView({behavior:"instant"});
      else scrollTo({top:0,behavior:"instant"});
    };
    restore();
    if(y==null&&!anchor)return;
    let cancelled=false;
    const stop=()=>{cancelled=true};
    const events=["wheel","touchstart","pointerdown","keydown"];
    events.forEach(e=>window.addEventListener(e,stop,{passive:true}));
    Promise.all([document.fonts.ready,...Array.from(document.querySelectorAll<HTMLImageElement>("main img[src]"),i=>i.decode().catch(()=>{}))])
      .then(()=>{if(!cancelled)restore()});
    return ()=>{stop();events.forEach(e=>window.removeEventListener(e,stop))};
  },[page]);
  return (
    <main id="top" onClick={navigate}
      onClickCapture={e=>contact(e.nativeEvent)} onAuxClickCapture={e=>contact(e.nativeEvent)}>
      <Privacy project={project} />
      <Cursor />
      <Navigation key={project??"home"} detail={nota || index >= 0} />
      {nota ? <Nota /> : index >= 0 ? (
        <Case project={projects[index]} index={index} detail />
      ) : (
        <>
          <div className="deck">
            <div className="frame"><Hero /></div>
            <div className="restaurants">
            {projects.map((p, i) => (
              <div key={p.id} className="frame" id={"frame-" + p.id}>
                <Case project={p} index={i} />
              </div>
            ))}
            </div>
            {!study.hidden && <div className="frame" id="frame-projects"><Studies /></div>}
            <div className="frame" id="frame-lab"><Lab page={page} /></div>
          </div>
          <About />
        </>
      )}
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<ViewerProvider><App /></ViewerProvider>);
