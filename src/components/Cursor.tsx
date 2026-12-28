import { createPortal } from "react-dom";
import { beePoint } from "../motion";
import { useEffect, useRef, type CSSProperties } from "react";
import { photo } from "../data/profile";
import { typeset } from "../typography";
import { bee, artLines, projectLines } from "./beeSettings";
import "./Cursor.css";

const protectedElements =
  "header,.menu,#projects h2,.backtop,.hello,.intro,.info,.placeholder,#lab h2,#lab p,figcaption,#lab .row,#about>div,footer a,footer span,footer h2,.nota-heading,.nota-copy,.nota-gallery :is(h2,h3,p,small,.nota-metrics,.nota-rail-head),.nota-ink input";
const clamp = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(v, hi));
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!,
      label = el.querySelector("span")!,
      message = label.querySelector("b")!;
    const beeImage = el.querySelector<HTMLImageElement>(".body")!;
    let viewing = false;
    const active = matchMedia("(prefers-reduced-motion:no-preference)");
    let mx = 0,
      my = 0,
      x = 0,
      y = 0,
      tilt = 0,
      frame = 0,
      last = 0;
    const visible = new Set<Element>();
    const view = new IntersectionObserver(
      safe((entries:IntersectionObserverEntry[]) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        }
      }),
      { rootMargin: "160px" },
    );
    const refresh = () => {
      for (const n of visible) if (!n.isConnected) visible.delete(n);
      for (const n of document.querySelectorAll(protectedElements))
        view.observe(n);
    };
    const observer = new MutationObserver(safe(() => {
      refresh();
      if (subject && !subject.isConnected) sync();
    }));
    observer.observe(document.querySelector("main")!, {
      childList: true,
      subtree: true,
    });
    refresh();
    document.querySelectorAll(protectedElements).forEach((n) => visible.add(n));
    let subject: Element | null = null;

    let side = 1;
    let idleIndex = 0;
    let timer = 0;
    let idle = false;
    let hasMouse = false;
    let lastTouch = -Infinity;
    function hide() {
      restorePointer();
      window.clearTimeout(timer);
      idle = false;
      retarget = false;
      subject = null;
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      el.hidden = true;
      hasMouse = false;
    }
    function activity() {
      window.clearTimeout(timer);
      if (idle) {
        idle = false;
        if (!hasMouse) hide();
        else retarget = true;
      }
      if (!active.matches || document.hidden ||
        (!hasMouse && !matchMedia("(hover:hover) and (pointer:fine)").matches)) return;
      timer = window.setTimeout(safe(() => {
        if (document.hidden || !active.matches) return;
        if (!hasMouse) {
          mx = innerWidth * .76;
          my = innerHeight * .42;
        }
        idle = true;
        showContext(document.elementFromPoint(mx, my) ?? document.body);
        idleIndex = (idleIndex + 1) % bee.idleLines.length;
        timer = window.setTimeout(activity, bee.replyMs);
      }), bee.idleMs);
    }
    function safe<T extends unknown[]>(fn:(...args:T)=>void) {
      return (...args:T)=>{try {fn(...args)} catch {hide()}};
    }
    const move = safe((e: PointerEvent) => {
      // WebKit can emit a compatibility mouse event after a tap.
      if (e.pointerType === "touch") lastTouch = performance.now();
      hasMouse = e.pointerType === "mouse" && performance.now()-lastTouch > 750;
      if (!active.matches || !hasMouse) {
        hide();
        return;
      }
      mx = e.clientX;
      my = e.clientY;
      activity();
      retarget = true;
      if (!frame) {
        el.style.visibility="hidden";
        el.hidden=false;
        frame=requestAnimationFrame(draw);
      }
    });
    function showContext(hit: Element) {
      viewing = !!document.querySelector(".viewer");
      if (viewing) idle = false;
      const match = bee.contexts.find(([selector]) => hit.closest(selector));
      const item = hit.closest<HTMLElement>("[data-art],.case .info h2,.case .info p,.case .placeholder");
      const section = item?.closest(".case");
      const id = item?.dataset.project || section?.id || "";
      const next = item || (match ? hit.closest(match[0]) : null);
      if (subject !== next) {
        subject = next;
        const rect = subject?.getBoundingClientRect();
        side = rect && mx < rect.left + rect.width / 2 ? -1 : 1;
      }
      const line = artLines[item?.dataset.art || ""] || projectLines[id] || match?.[1] || "";
      const reply = typeset(idle ? bee.idleLines[idleIndex] : line);
      if (message.textContent !== reply) {
        message.textContent = reply;
      }
      label.hidden = !reply;
      if (!frame) {
        el.style.visibility = "hidden";
        el.hidden = false;
        frame = requestAnimationFrame(draw);
      }
    }
    let retarget = false;
    const sync = safe(() => {
      retarget = true;
      activity();
    });
    const overlay = new MutationObserver(sync);
    overlay.observe(document.body,{childList:true});
    // Размещаем только реплику в свободном месте, независимо от пчёлки.
    function placeReply(w: number, h: number) {
      const lw=label.offsetWidth, lh=label.offsetHeight;
      const right=document.documentElement.clientWidth-lw-8, bottom=innerHeight-lh-8;
      if (right<8 || bottom<8) {label.style.visibility="hidden";return}
      const gap=bee.gap;
      const left=x-gap-lw, after=x+w+gap, midX=x+(w-lw)/2, midY=y+(h-lh)/2;
      const options=[
        [side>0?after:left,midY],[midX,y+h+gap],[midX,y-gap-lh],
        [side>0?left:after,midY],
      ];
      // Near a lab row the neighbouring rows are occupied too. Try the
      // white gutter before placing a caption on top of a section name.
      const row = subject?.closest("#lab .row");
      if (row) {
        const edge = row.getBoundingClientRect().right + gap;
        options.unshift([Math.max(edge,after),midY]);
      }
      const blocks=Array.from(visible,n=>n.getBoundingClientRect());
      const rect=subject?.getBoundingClientRect();
      let target="", best=Infinity;
      for(const [rank,[u,v]] of options.entries()){
        const a=clamp(u,8,right), b=clamp(v,8,bottom);
        if(a<x+w+12 && a+lw>x-12 && b<y+h+12 && b+lh>y-12) continue;
        if(mx>=a && mx<=a+lw && my>=b && my<=b+lh) continue;
        const overlaps=(r:DOMRect)=>r.width && a<r.right+4 && a+lw>r.left-4 && b<r.bottom+4 && b+lh>r.top-4;
        const score=rank+(rect && overlaps(rect)?5:0)+(blocks.some(overlaps)?10:0);
        if(score>=best)continue;
        best=score;
        target=`translate3d(${a-x}px,${b-y}px,0)`;
      }
      label.style.visibility = target ? "visible" : "hidden";
      label.style.transform = target;
    }
    const draw = safe((t:number)=>{
      if (retarget) {
        retarget = false;
        mx = clamp(mx, 0, innerWidth - 1);
        my = clamp(my, 0, innerHeight - 1);
        showContext(document.elementFromPoint(mx, my) ?? document.body);
      }
      const width = el.offsetWidth,
        height = el.offsetHeight;
      const maxX = document.documentElement.clientWidth - width - 12,
        maxY = innerHeight - height - 12;
      // На траекторию влияют только мышь и границы окна.
      const tx = clamp(mx - width / 2 + (viewing ? width * .18 : bee.offsetX), 12, maxX);
      const ty = clamp(my - height / 2 + bee.offsetY, 12, maxY);
      const ease = last
        ? 1 - (1 - bee.follow) ** (Math.min(40, t - last) / 16.67)
        : 1;
      tilt = last
        ? tilt + (clamp((tx - x) * 0.3, -bee.tilt, bee.tilt) - tilt) * ease
        : 0;
      x = clamp(x + (tx - x) * ease, 12, maxX);
      y = clamp(y + (ty - y) * ease, 12, maxY);
      if (!label.hidden) placeReply(width, height);
      last = t;
      el.style.visibility = "visible";
      if (hasMouse && beeImage.naturalWidth && width && height && el.isConnected) {
        if (!beePoint.active) document.documentElement.classList.add("bee-active");
        beePoint.active = true;
        beePoint.x = x + width / 2 - bee.offsetX;
        beePoint.y = y + height / 2 - bee.offsetY;
      }
      else if (beePoint.active) restorePointer();
      el.style.transform = "translate3d(" + x + "px," + y + "px,0)";
      el.style.setProperty("--tilt", tilt + "deg");
      frame = requestAnimationFrame(draw);
    });
    // A suspended frame loop must never leave the OS cursor disabled.
    function restorePointer() {
      document.documentElement.classList.remove("bee-active");
      beePoint.active = false;
    }
    const guard = window.setInterval(safe(() => {
      if (frame && (document.hidden || el.hidden || !el.isConnected || !el.offsetWidth ||
          (last && performance.now() - last > 650))) hide();
    }), 350);
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", hide);
    window.addEventListener("pointercancel", hide);
    beeImage.addEventListener("error", hide);
    activity();
    window.addEventListener("keydown", activity);
    window.addEventListener("focus", activity);
    window.addEventListener("pointermove", move, true);
    window.addEventListener("scroll", sync, { passive: true, capture:true });
    window.addEventListener("resize", sync);
    document.addEventListener("mouseleave", hide);
    active.addEventListener("change", hide);
    window.addEventListener("blur", hide);
    window.addEventListener("pointerdown", move, true);
    return () => {
      hide();
      window.clearInterval(guard);
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", hide);
      window.removeEventListener("pointercancel", hide);
      beeImage.removeEventListener("error", hide);
      window.removeEventListener("keydown", activity);
      window.removeEventListener("focus", activity);
      observer.disconnect();
      overlay.disconnect();
      view.disconnect();
      window.removeEventListener("pointermove", move, true);
      window.removeEventListener("scroll", sync, true);
      window.removeEventListener("resize", sync);
      document.removeEventListener("mouseleave", hide);
      active.removeEventListener("change", hide);
      window.removeEventListener("blur", hide);
      window.removeEventListener("pointerdown", move, true);
    };
  }, []);
  return createPortal(
    <div
      ref={ref}
      className="cursor" aria-hidden="true"
      hidden
      
      style={
        {
          "--size": bee.width + "px",
          "--flap": bee.flapMs + "ms",
          "--rest": bee.restMs + "ms",
          "--bob": bee.bob + "px",
        } as CSSProperties
      }
    >
      <div className="flight" aria-hidden="true">
        <div className="insect">
          <img className="body" src={photo("bee")} alt="" />
          <img className="wings" src={photo("bee")} alt="" />
        </div>
      </div>
      <span hidden>
        <b />
      </span>
    </div>, document.body
  );
}
