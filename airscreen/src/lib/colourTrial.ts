import { isLive } from "../data/site";

const KEY = "airscreen-colour";

/** While Matt picks a colour to replace the yellow: /?colour=green, blue or copper, kept from page to page. */
export function applyColourTrial() {
  if (isLive) return;
  const asked = new URLSearchParams(window.location.search).get("colour");
  try {
    if (asked) sessionStorage.setItem(KEY, asked);
    const colour = asked ?? sessionStorage.getItem(KEY);
    if (colour) document.documentElement.dataset.colour = colour;
  } catch {
    if (asked) document.documentElement.dataset.colour = asked;
  }
}
