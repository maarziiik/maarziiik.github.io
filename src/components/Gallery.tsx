import { useLayoutEffect, useRef, useState } from "react";
import { img, projects, labels, linkFor, nota } from "../data/projects";
import { photo, profile } from "../data/profile";
import { motion as m, reduced, beePoint } from "../motion";

// project, image, desktop x/y/width, depth, mobile x/y/width
const brands=["noods","antrekot","lampochka","south"].map(id=>projects.find(p=>p.id===id));
if (!nota.hidden) brands.push(nota);
const layout = [
  [0, 0, 72, 41, 20, 1, 84, 39, 32],
  [1, 0, 9, 30, 20, 0.89, 12, 25, 36],
  [2, 1, 30, 17, 7, 0.4, 34, 10, 14],
  [3, 0, 25, 53, 11, 0.8, 15, 62, 20],
  [0, 1, 87, 75, 12, 1, 85, 78, 23],
  [2, 2, 63, 12, 7, 0.45, 66, 12, 14],
  [1, 1, 93, 13, 14, 0.62, 95, 13, 20],
  [0, 2, 35, 87, 15, 0.55, 36, 89, 29],
  [2, 0, 6, 84, 8, 0.48, 5, 90, 12],
  [3, 1, 65, 84, 6, 0.37, 61, 88, 11],
  [1, 2, 99, 41, 19, 0.65, 100, 55, 26],
  [4, 1, 13, 61, 8, 0.53, 12, 43, 14],
].filter(([j,k])=>brands[j]?.art[k]);
export function Gallery() {
  const ref = useRef<HTMLDivElement>(null);
  const [hello, greet] = useState(false);
  useLayoutEffect(() => {
    if (!hello) return;
    const timeout = setTimeout(() => greet(false), 2300);
    const close = () => greet(false);
    window.addEventListener("scroll", close, { once: true });
    return () => {
      clearTimeout(timeout);
      window.removeEventListener("scroll", close);
    };
  }, [hello]);
  useLayoutEffect(() => {
    const root = ref.current!,
      hero = root.parentElement!,
      intro = hero.querySelector<HTMLElement>(".intro")!,
      portrait = root.querySelector<HTMLButtonElement>(".portrait")!;
    if (!layout.length) return;
    const items = Array.from(root.querySelectorAll("a")).map((el, i) => ({
      phase: (layout[i][2] - 50) * -0.001,
      el,
      left: 0,
      top: 0,
      width: 0,
      height: 0,
      x: 0,
      y: 0,
      w: 0,
      pull: 0,
      dx: 0,
      dy: 0,
    }));
    let frame = 0,
      last = 0,
      moved = -Infinity,
      mx = 0,
      my = 0,
      px = 0,
      py = 0;
    let height = 0,
      width = 0,
      photoX = 0,
      photoY = 0,
      photoRadius = 0,
      top = 0,
      bottom = 0;
    let dirty = true;
    const clamp = (n: number) => Math.max(0, Math.min(1, n));
    function measure() {
      dirty = false;
      const box = root.getBoundingClientRect();
      const oldWidth = width,
        oldHeight = height;
      width = hero.offsetWidth;
      height = hero.offsetHeight;
      // Preserve relative positions when the browser is resized in a single step.
      if (oldWidth && oldHeight)
        for (const n of items) {
          n.x *= width / oldWidth;
          n.y *= height / oldHeight;
          n.w *= width / oldWidth;
        }
      const zone = height - intro.offsetTop + Math.min(44, width * 0.038);
      bottom = intro.offsetTop - 12;
      top = document.querySelector("header")!.offsetHeight + 6;
      if (width < 760 && document.querySelector("#analytics[open]:not(:modal)"))
        top = Math.max(top, box.top - hero.getBoundingClientRect().top);
      const origin = box.top - hero.getBoundingClientRect().top;
      photoX = box.left + portrait.offsetLeft;
      photoY = origin + portrait.offsetTop;
      photoRadius = portrait.offsetWidth * 0.85 + 90;
      for (const n of items) {
        n.left = box.left + n.el.offsetLeft;
        n.top = origin + n.el.offsetTop;
        n.width = n.el.offsetWidth;
        n.height = n.el.offsetHeight;
        if (!n.w || reduced.matches) {
          n.w = n.width;
          n.x = n.left;
          n.y = n.top;
        }
        n.w = Math.min(n.w, n.width * 1.12);
        n.x =
          n.left +
          Math.min(width * 0.05, Math.max(-width * 0.05, n.x - n.left));
      }
      root.style.setProperty("--text-zone", zone + "px");
    }
    function render(t: number) {
      frame = 0;
      if (dirty) measure();
      const quiet = reduced.matches;
      if (window.scrollY >= height) {
        last = 0;
        return;
      }
      const dt = last ? Math.max(0, Math.min(48, t - last)) : 16.67;
      last = t;
      const attention = quiet
        ? 0
        : Math.exp(-Math.max(0, t - moved - 90) / m.returnMs);
      const ease = quiet ? 1 : 1 - Math.pow(1 - m.ease, dt / 16.67);
      const adjust = quiet ? 1 : 1 - Math.exp(-dt / m.resizeMs);
      for (const [i, n] of items.entries()) {
        const depth = layout[i][5];
        n.x += (n.left - n.x) * adjust;
        n.y += (n.top - n.y) * adjust;
        n.w += (n.width - n.w) * adjust;
        // A shared period keeps the wave coherent. Depth changes the radius.
        const span = Math.min(width * 0.21, (bottom - top) * 0.46, m.travel);
        if (!quiet) {
          n.phase = (n.phase + dt / (1000 * m.cycle)) % 1;
        }
        const angle = n.phase * 2 * Math.PI;
        const radius = span * (0.09 + 0.31 * depth);
        const rise = radius * m.slope;
        const centerX = Math.max(radius + n.width * 0.28,
          Math.min(width - radius - n.width * 0.28, n.x));
        const centerY = Math.max(top + n.height / 2 + rise,
          Math.min(bottom - n.height / 2 - rise, n.y));
        // Steer the whole composition without collapsing the gaps between cards.
        const steering = beePoint.active && !quiet ? 1 : 0;
        const follow = quiet ? 1 : 1 - Math.exp(-dt * (0.65 + 0.65 * depth) / m.followMs);
        n.pull += (steering - n.pull) * follow;
        const strength = steering * m.attraction * (0.48 + 0.52 * depth);
        n.dx += ((beePoint.x - centerX) * strength - n.dx) * follow;
        n.dy += ((beePoint.y - centerY) * strength - n.dy) * follow;
        const wave = 1 - 0.78 * n.pull;
        const offsetX = quiet ? 0 : centerX - n.x + wave * radius * Math.sin(angle) + n.dx;
        const offsetY = quiet ? 0 : centerY - n.y + wave * rise * Math.sin(angle - m.turn) + n.dy;
        const scale = n.w / Math.max(1, n.width);
        const x = n.x + offsetX;
        const half = n.height * scale / 2;
        const y = Math.max(top + half, Math.min(bottom - half, n.y + offsetY));
        // Shift the resting orbit six pixels inward on desktop.
        const inset = width >= 760 ? 6 * Math.sign(width / 2 - n.left) : 0;
        n.el.style.transform = quiet
          ? `translate(calc(-50% + ${inset}px),-50%)`
          : `translate(-50%,-50%) translate3d(${x - n.left + inset}px,${y - n.top}px,0) scale(${scale})`;
      }
      const near = clamp(
        1 - Math.hypot(mx - photoX, my - photoY) / photoRadius,
      );
      const amount = near * attention;
      px += (((mx - photoX) / photoRadius) * amount - px) * ease;
      py += (((my - photoY) / photoRadius) * amount - py) * ease;
      portrait.style.transform = `translate(-50%,-50%) translate3d(${px * 17}px,${py * 13}px,0) rotate(${px * 5}deg)`;
      if (!quiet) start();
    }
    function start() {
      if (!frame) frame = requestAnimationFrame(render);
    }
    function resize() {
      dirty = true;
      start();
    }
    function mouse(e: PointerEvent) {
      if (e.pointerType !== "mouse") return leave();
      mx = e.clientX;
      my = e.clientY;
      moved = performance.now();
    }
    function leave() {
      moved = -Infinity;
    }
    const observer = new ResizeObserver(resize);
    [hero, root, intro, portrait, ...items.map((n) => n.el)].forEach(
      (el) => observer.observe(el),
    );
    render(performance.now());
    window.addEventListener("pointermove", mouse);
    document.addEventListener("mouseleave", leave);
    window.addEventListener("scroll", start, { passive: true });
    window.addEventListener("resize", resize);
    reduced.addEventListener("change", resize);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("pointermove", mouse);
      document.removeEventListener("mouseleave", leave);
      window.removeEventListener("scroll", start);
      window.removeEventListener("resize", resize);
      reduced.removeEventListener("change", resize);
    };
  }, []);
  const src = photo(profile.portrait);
  return (
    <div ref={ref} className="space">
      {layout.map(([j, k, x, y, w, depth, a, b, c]) => {
        const project = brands[j]!,
          key = project.art[k];
        return (
          <a
            key={key}
            data-art={key}
            data-project={project.id}
            data-plane={depth > 0.75 ? "near" : depth < 0.5 ? "far" : "middle"}
            href={linkFor(project)}
            aria-label={project.name + " — " + labels[key]}
            style={
              {
                "--x": x + "%",
                "--y": y + "%",
                "--w": w,
                "--a": a + "%",
                "--b": b + "%",
                "--c": c,
              } as React.CSSProperties
            }
          >
            <img fetchPriority="high" src={img(key)} alt={labels[key]} />
          </a>
        );
      })}
      <button
        type="button"
        className="portrait"
        aria-label="Поздороваться с Дарьей"
        aria-expanded={hello}
        onClick={() => greet((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === "Escape") greet(false);
        }}
        onBlur={() => greet(false)}
      >
        <img fetchPriority="high" src={src} alt="Дарья Кезик" />
        {hello && (
          <span className="hello" role="status">
            {profile.greeting}
          </span>
        )}
      </button>
    </div>
  );
}
