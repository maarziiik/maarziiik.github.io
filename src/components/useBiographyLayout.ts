import { useLayoutEffect } from "react";

// Панели живут только внутри приветствия и блока «Обо мне».
const zones = ".intro,#about>div";
export function useBiographyLayout(project: string | null) {
  useLayoutEffect(() => {
    const main = document.querySelector("main")!;
    const panels = Array.from(main.querySelectorAll<HTMLElement>(".bio-grid"));
    if (!panels.length) return;
    const foreground = Array.from(main.querySelectorAll<HTMLElement>(zones));
    const layout = () => {
      const occupied = foreground.map((el) => {
        const rect = el.getBoundingClientRect();
        return {
          left: rect.left - 18,
          right: rect.right + 18,
          top: rect.top - 14,
          bottom: rect.bottom + 14,
        };
      });
      const start = main.getBoundingClientRect().top;
      occupied.push({
        left: 0,
        right: innerWidth,
        top: start,
        bottom: start + document.querySelector("header")!.offsetHeight + 10,
      });
      for (const panel of panels) {
        const bounds = panel.getBoundingClientRect();
        for (const block of panel.querySelectorAll<HTMLElement>(
          ":scope > div",
        )) {
          const rect = block.getBoundingClientRect();
          if (!rect.width) continue;
          const { left, top, height } = rect;
          const right = left + Math.max(rect.width, block.scrollWidth);
          const original = top - Number(block.dataset.shift || 0);
          let slots = [[bounds.top + 3, bounds.bottom - height - 3]];
          for (const box of occupied) {
            if (box.right <= left || box.left >= right) continue;
            slots = slots
              .flatMap(([a, b]) => [
                [a, Math.min(b, box.top - height)],
                [Math.max(a, box.bottom), b],
              ])
              .filter(([a, b]) => b >= a);
          }
          const y = slots
            .filter(([a, b]) => a <= b)
            .map(([a, b]) => Math.max(a, Math.min(original, b)))
            .sort((a, b) => Math.abs(a - original) - Math.abs(b - original))[0];
          block.style.visibility = y === undefined ? "hidden" : "visible";
          if (y === undefined) continue;
          const shift = y - original;
          block.dataset.shift = String(shift);
          block.style.translate = "0 " + shift + "px";
          occupied.push({ left, right, top: y - 8, bottom: y + height + 8 });
        }
      }
    };
    const observer = new ResizeObserver(layout);
    [
      main,
      ...foreground,
      ...panels,
      ...main.querySelectorAll(".bio-grid>div,section,figure"),
    ].forEach((el) => observer.observe(el));
    layout();
    window.addEventListener("resize", layout);
    document.fonts.addEventListener("loadingdone", layout);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", layout);
      document.fonts.removeEventListener("loadingdone", layout);
    };
  }, [project]);
}
