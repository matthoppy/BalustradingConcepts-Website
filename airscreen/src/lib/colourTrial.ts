/**
 * Preview only, while Matt picks a colour to replace the yellow. Any link with ?colour=… in it puts a row of colours
 * along the bottom of every page, and the one tapped stays from page to page. Once he has picked: put the colour in
 * styles.css, delete this file and the line that loads it in main.tsx.
 */
interface Trial {
  id: string;
  name: string;
  /** Main colour, hover, and the light edge of the tape. */
  tones: [string, string, string];
  /** White words on it, or ink. */
  dark: boolean;
  /** The tapes in the drawing lie on grey, where the light colours need to be deeper to show. */
  drawn?: string;
}

const trials: Trial[] = [
  { id: "charcoal", name: "Charcoal", tones: ["#1d2123", "#000000", "#343a3d"], dark: true },
  { id: "slate", name: "Slate blue", tones: ["#475866", "#384753", "#5b6d7c"], dark: true },
  { id: "bush", name: "Dark green", tones: ["#36493a", "#28382c", "#475d4c"], dark: true },
  { id: "sand", name: "Sand", tones: ["#c6ae82", "#b69c6d", "#d5c09a"], dark: false, drawn: "#8f7443" },
  { id: "yellow", name: "Yellow (now)", tones: ["#ffc21a", "#f0b000", "#ffd04d"], dark: false },
];

const KEY = "airscreen-colour";

const css = (t: Trial) => {
  const [main, hover, light] = t.tones;
  if (t.id === "yellow") return "";
  return `
:root { --tape: ${main}; --tape-dark: ${hover}; --tape-light: ${light}; --on-tape: var(${t.dark ? "--white" : "--ink"}); }
.segmented { background: #dde2e0; }
.segmented input:checked + span { background: var(--white); color: var(--ink); box-shadow: inset 0 0 0 2px var(--ink); }
.section-ink :focus-visible, .footer :focus-visible { outline-color: var(--white); }
${t.drawn ? `.fit-drawing { --tape: ${t.drawn}; --on-tape: var(--white); }` : ""}
${
  t.dark
    ? `.tape-window i { background: var(--ink); box-shadow: 0 0 0 1.5px var(--white); }
.tape-window i::after { border-bottom-color: var(--ink); }
.on-tape img[src$="-ink.svg"] { filter: brightness(0) invert(1); }`
    : ""
}
${
  // With no colour at all, the tapes become steel rules.
  t.id === "charcoal"
    ? `.tape-window { --on-tape: var(--ink); }
.tape-blade { background: linear-gradient(#dde3e1, #bfc8c5 30%, #a7b1ae); }
.tape-window i { box-shadow: none; }
.fit-drawing { --tape: #ffffff; --on-tape: var(--ink); }
.fit-drawing rect[fill="var(--tape)"] { stroke: var(--ink); stroke-width: 6; }`
    : ""
}`;
};

const bar = `
.trial { position: fixed; inset: auto 0 0; z-index: 9; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 2px 14px; padding: 8px 12px calc(8px + env(safe-area-inset-bottom)); background: #ffffff; box-shadow: 0 -1px 0 #97a19e; font-size: 15px; }
.trial p { min-width: 15em; text-align: center; }
.trial p b { font-weight: 640; }
.trial div { display: flex; }
.trial button { width: 46px; height: 46px; padding: 6px; border: 0; background: none; cursor: pointer; }
.trial button::before { content: ""; display: block; height: 100%; border-radius: 50%; background: var(--dot); }
.trial button:last-child { margin-left: 18px; }
.trial button[aria-pressed="true"]::before { box-shadow: 0 0 0 2px #ffffff, 0 0 0 4px #1d2123; }
body { padding-bottom: 96px; }
@media (max-width: 799px) {
  .hero-pictures { bottom: 86px; }
  .hero-switch { padding-bottom: 104px; }
}`;

export function startColourTrial() {
  const asked = new URLSearchParams(window.location.search).get("colour");
  const first = trials.find((t) => t.id === (asked ?? sessionStorage.getItem(KEY)));
  if (!first && !asked) return;

  const style = document.head.appendChild(document.createElement("style"));
  const holder = document.body.appendChild(document.createElement("div"));
  holder.className = "trial";
  holder.setAttribute("role", "group");
  holder.setAttribute("aria-label", "Try a colour");
  const label = holder.appendChild(document.createElement("p"));
  label.setAttribute("aria-live", "polite");
  const row = holder.appendChild(document.createElement("div"));

  const show = (t: Trial) => {
    style.textContent = bar + css(t);
    label.innerHTML = `Tap to try a colour: <b>${t.name}</b>`;
    for (const b of row.children) b.setAttribute("aria-pressed", String((b as HTMLElement).dataset.id === t.id));
    sessionStorage.setItem(KEY, t.id);
  };
  for (const t of trials) {
    const b = row.appendChild(document.createElement("button"));
    b.type = "button";
    b.dataset.id = t.id;
    b.setAttribute("aria-label", t.name);
    b.style.setProperty("--dot", t.tones[0]);
    b.onclick = () => show(t);
  }
  show(first ?? trials[0]);
}
