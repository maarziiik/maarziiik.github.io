import { useLayoutEffect } from "react";

const short = new Set(
  "а и или либо да но зато однако чтобы чтоб как что когда если хотя пока так будто ведь тоже также чем где потому даже только я мы вы ты он она оно они это мне ещё все всё вот пусть лишь ни не без в во до для за из из-за из-под к ко между на над надо о об обо от ото по под подо при про перед передо с со у через после ради кроме мимо безо вне возле около среди вместо сквозь вокруг внутри вдоль напротив благодаря согласно несмотря словно уж дабы хоть".split(
    " ",
  ),
);
const nbsp = "\u00a0";

// Работаем с пробелами между словами, оставляя исходный текст в данных.
export function typeset(text: string) {
  if (!/(?:^|\s)(?:г|гг|им|ул|руб|тыс|млн|рис|стр|ред|др|[А-ЯЁ])\.\s*$/u.test(text))
    text = text.replace(/([^.]?)\.(?=\s*$)/u, (end,prev) => prev === "." ? end : prev);
  text = text
    .replace(/NOODS MAGIC|Motion Design|Комбо 9¾|дизайнер Plus|Nano Banana Pro|Adobe (?:Illustrator|Photoshop|InDesign|After Effects|Premiere Pro)|South Spot|Bang Bang Education|Google AI Studio|Akrobat (?:Regular|SemiBold|Light)|lowkey Mark Agency|Aloha Party|All Interior|FC 25|ЕСТЬ Фест|Google Forms|Дарья Кезик|AI Studio/giu,
      name => name.replaceAll(" ", nbsp));
  const tokens = text.split(/([ \t\n\u00a0]+)/u);
  for (let i = 1; i < tokens.length - 1; i += 2) {
    const left = tokens[i - 1].toLowerCase().replaceAll("‑","-").replace(/^[«„“(]+/u, "");
    const right = tokens[i + 1].toLowerCase();
    if (!left || !right) continue;
    const number = /^[+≈−]?\d+(?:[.,:/–-]\d+)*\+?$/.test(left);
    if (
      (/^(января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря)$/.test(
        left,
      ) &&
        /^\d{4}/.test(right)) ||
      (/^[≈>]$/.test(left) && /^\d/.test(right)) ||
      (left === "проект" && /^\d/u.test(right)) ||
      short.has(left) ||
      /^(же|ж|бы|б|ли|ль)(?:[.,!?…]|$)/u.test(right) ||
      /^(?:[—–·↓↑→]|Ⅱ$)/u.test(right) ||
      /^[←№§]$/u.test(left) ||
      /^(?:[а-яё]\.|т\.д\.|им\.|ул\.|г\.|рис\.|стр\.)$/iu.test(left) ||
      (number &&
        /^(?:\d{3}|января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря|фотограф[а-я]*|формат[а-я]*|кадр[а-я]*|минут[а-я]*|пост[а-я]*|год[ауе]?|г\.|лет|гг\.|балл[а-я]*|страниц[а-я]*|карточ[а-я]*|stories|руб\.?|тыс\.?|млн|мин\.?|час[а-я]*|мс|сек\.?|кг|км|мм|см|м|г|л|пиксел[а-я]*|px|pt|мб|гб|%|₽|€|°с)[.,!?;:»)]*$/iu.test(
          right,
        )) ||
      /^\(\d{4}\)[.,]?$/.test(right) ||
      (left === "/" && /^\d/.test(right)) ||
      (right === "/" && number) ||
      (left === "—" && /^\d{2}[.:]/.test(right))
    )
      tokens[i] = nbsp;
  }
  // Keep the first word of a new sentence with its neighbour when the
  // combined phrase is short enough for a narrow column.
  for (let i=2; i+2<tokens.length; i+=2) {
    if (!/[.!?]$/.test(tokens[i-2]) || !/^[А-ЯЁ]/u.test(tokens[i]) ||
        !tokens[i+2] || tokens[i+1] === nbsp) continue;
    let length = tokens[i].length + 1 + tokens[i+2].length;
    for (let j=i+3; tokens[j]===nbsp; j+=2) length+=1+tokens[j+1].length;
    if (length <= 18) tokens[i+1]=nbsp;
  }
  // Prevent a lone final word without joining a long chain of names or units.
  const end=tokens.length-2;
  if(end>=5 && tokens[end]===" " && tokens[end-2]!==nbsp &&
    tokens[end-1].length+tokens[end+1].length<=17 && !/[.!?]$/.test(tokens[end-1]))
    tokens[end]=nbsp;
  return tokens.join("").replace(/(?<=[\p{L}\d])-(?=[\p{L}\d])/gu, "‑");
}

// Обрабатывает и текст, подставленный после рендера (меню, подсказки, галереи).
export function useTypography() {
  useLayoutEffect(() => {
    function apply(node: Node) {
      if (node.nodeType === Node.TEXT_NODE) {
        if (
          node.parentElement?.closest(
            "script,style,pre,code,textarea,[contenteditable]",
          )
        )
          return;
        const value = node.nodeValue || "",
          fixed = typeset(value);
        if (fixed !== value) node.nodeValue = fixed;
      } else node.childNodes.forEach(apply);
    }
    const main = document.querySelector("main")!;
    apply(main);
    const observer = new MutationObserver((records) => {
      for (const r of records) {
        if (r.type === "characterData") apply(r.target);
        else r.addedNodes.forEach(apply);
      }
    });
    observer.observe(main, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    return () => observer.disconnect();
  }, []);
}
