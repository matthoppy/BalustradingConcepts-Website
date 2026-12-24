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
  { id: "rust", name: "Dark red", tones: ["#6a3a30", "#532c24", "#7f4b40"], dark: true },
  { id: "sand", name: "Sand", tones: ["#cdbb9a", "#bda985", "#dbccb0"], dark: false, drawn: "#8f7443" },
  { id: "sage", name: "Sage", tones: ["#a9bba6", "#98ab95", "#bccbb9"], dark: false, drawn: "#5b7758" },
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
  // With no colour at all, the tape becomes a steel rule.
  t.id === "charcoal"
    ? `.tape-window { --on-tape: var(--ink); box-shadow: inset 0 0 0 1px var(--line-strong); }
.tape-blade { background: linear-gradient(#ffffff, #e6eae8 35%, #cdd4d1); }
.tape-window i { box-shadow: none; }`
    : ""
}`;
};

const bar = `
.trial { position: fixed; inset: auto 0 0; z-index: 9; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 2px 14px; padding: 8px 12px calc(8px + env(safe-area-inset-bottom)); background: #ffffff; box-shadow: 0 -1px 0 #97a19e; font-size: 15px; }
.trial p { min-width: 9.5em; text-align: center; font-weight: 600; }
.trial div { display: flex; }
.trial button { width: 46px; height: 46px; padding: 6px; border: 0; background: none; cursor: pointer; }
.trial button::before { content: ""; display: block; height: 100%; border-radius: 50%; background: var(--dot); }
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
    label.textContent = t.name;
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
