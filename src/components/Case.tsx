import { useViewer } from "./Viewer";
import { available, img, labels, linkFor, projects, type Project } from "../data/projects";
import { motion } from "../motion";
function Ribbon({project,zoom}:{project:Project;zoom?:(key:string)=>void}) {
  const art=project.art;
  // Advance by two complete sets. The remaining sets fill wide screens.
  return (
    <div className="ribbon">
      <div style={{ animationDuration: motion.marquee + "s" }}>
        {Array.from({ length: 10 }, (_, n) => (
          <div key={n} aria-hidden={n > 0}>
            {art.map((key) => {
              const image = <img data-art={key} src={img(key)} alt={labels[key]} />;
              return zoom ? <button type="button" tabIndex={-1} key={key} onClick={()=>zoom(key)}>{image}</button> : <a tabIndex={-1} key={key} href={linkFor(project)}>{image}</a>;
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
export function Summary({project:p}:{project:Project}) {
  return <div className="case-summary">
    <div className="case-copy">
      <h3>О проекте</h3>
      {p.about.map(text=><p key={text}>{text}</p>)}
    </div>
    <div className="case-result">
      <h3>Результат</h3>
      {!!p.metrics.length && <dl className="results">
        {p.metrics.map(([value,caption])=><div key={caption}><dt>{caption}</dt><dd>{value}</dd></div>)}
      </dl>}
      {p.results.map(text=><p key={text}>{text}</p>)}
    </div>
  </div>
}

export function Case({project:p,index,detail=false}:{project:Project;index:number;detail?:boolean}) {
  const groups=available(p);
  const open=useViewer();
  const art=detail ? [...new Set([...groups.flatMap(s=>s.art),...p.art])] : p.art;
  const href=linkFor(p);
  function zoom(key:string) {
    const album=art.map(id=>({key:id,alt:labels[id]||p.name,title:groups.find(g=>g.art.includes(id))?.title||p.name}));
    open(album,art.indexOf(key));
  }
  const counter=(n:number)=>String(n).padStart(2,"0");
  return <section className={"case "+(detail?"detail":"")} id={p.id}>
    <div className="info">
      {detail ? <a data-return="" href={"#frame-"+p.id}>← Все проекты</a> :
        <small>{'Проект '+counter(index+1)+' / '+counter(projects.length)}</small>}
      <h2>{detail?p.name:<a href={href}>{p.name}</a>}</h2>
      <p>{p.type}{detail && " · "+p.period}</p>
      {detail?<Summary project={p}/>:<p>{p.preview}</p>}
      <a className="under" {...(detail?{"data-return":""}:{})} href={detail?"#top":href}>
        {detail?"← На главную":<>О проекте<i className="out"/></>}
      </a>
    </div>
    {(!detail || art.length>0) && <div className="media-column">
      <div className="visuals">
        {art.length?art.map((key,i)=>{
          const group=groups.find(g=>g.art.includes(key));
          const className="piece "+(i?"extra":"cover");
          const alt=labels[key]||group?.title||p.name;
          const image=<img data-art={key} src={img(key)} alt={alt}/>;
          return detail ? <button type="button" key={key} className={className}
            aria-label={"Увеличить — "+alt} onClick={()=>zoom(key)}>
            {image}{group && <small>{group.title}</small>}
          </button> : <a key={key} className={className} href={href}
            aria-label={p.name+" — "+alt}>{image}</a>;
        }):<div className="placeholder">Макеты скоро появятся</div>}
      </div>
      {!detail && !!art.length && <div className="upcoming"><span>Здесь будет ещё один макет</span></div>}
    </div>}
    {p.id==="lampochka" && !!p.art.length && <Ribbon project={p} zoom={detail?zoom:undefined}/>}
  </section>
}
