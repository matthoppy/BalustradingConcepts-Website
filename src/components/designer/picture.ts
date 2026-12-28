/** One picture of the design for the enquiry: the 3D view, with the plan from above under it. */
import { createElement } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { hasExampleSizes, type Design } from "@/data/designer/design";
import { setOutLines, summaryRows } from "@/data/designer/summary";
import PlanView from "./PlanView";

const W = 1400;
const VIEW_H = 800;
const PLAN_H = 700;
/** Room for the customer's photo under it, and for the line above it. */
const PHOTO_H = 1400;
const PHOTO_BAR = 56;
/** Drawn small and enlarged, so its text comes out big enough to read. */
const PLAN = { width: 480, height: 380 };
const PLAN_SCALE = 1.58;

/** The plan as SVG text. Drawn off the page, so it doesn't matter which view is showing. */
function planSvg(d: Design): string {
  const holder = document.createElement("div");
  const root = createRoot(holder);
  flushSync(() => root.render(createElement(PlanView, { design: d, ...PLAN })));
  const svg = holder.innerHTML;
  root.unmount();
  return svg;
}

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((done, fail) => {
    const img = new Image();
    img.onload = () => done(img);
    img.onerror = () => fail(new Error("image"));
    img.src = src;
  });

function wrap(c: CanvasRenderingContext2D, text: string, x: number, y: number, wide: number, line: number): number {
  let row = "";
  for (const word of text.split(" ")) {
    const next = row ? `${row} ${word}` : word;
    if (row && c.measureText(next).width > wide) {
      c.fillText(row, x, y);
      y += line;
      row = word;
    } else row = next;
  }
  c.fillText(row, x, y);
  return y + line;
}

/** The customer's own photo, if it is one this device can open. Turned the right way up by the browser. */
export async function openPhoto(file: File | null | undefined): Promise<HTMLImageElement | null> {
  if (!file) return null;
  const url = URL.createObjectURL(file);
  try {
    return await loadImage(url);
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * A JPEG as base64 with no prefix, or null when this device can't make one. The enquiry still goes without it.
 * The enquiry takes one picture, so a photo from the customer goes under the design in the same one.
 */
export async function designPicture(d: Design, view: HTMLCanvasElement | null, photo?: File | null, extra: [string, string][] = []): Promise<string | null> {
  try {
    const theirs = await openPhoto(photo);
    const fit = theirs ? Math.min(W / theirs.naturalWidth, PHOTO_H / theirs.naturalHeight) : 0;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    const sheet = VIEW_H + PLAN_H;
    canvas.height = sheet + (theirs ? PHOTO_BAR + Math.round(theirs.naturalHeight * fit) : 0);
    const c = canvas.getContext("2d")!;
    c.fillStyle = "#fff";
    c.fillRect(0, 0, W, canvas.height);
    if (view) c.drawImage(view, 0, 0, W, VIEW_H);
    const svg = planSvg(d);
    const [w, h] = [Math.round(PLAN.width * PLAN_SCALE), Math.round(PLAN.height * PLAN_SCALE)];
    const sized = svg.replace(`width="${PLAN.width}"`, `width="${w}"`).replace(`height="${PLAN.height}"`, `height="${h}"`);
    const plan = await loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(sized)}`);
    c.drawImage(plan, 20, VIEW_H + 20, w, h);
    let y = VIEW_H + 56;
    const x = 810;
    c.fillStyle = "#26292c";
    c.font = "700 26px 'Open Sans', Arial, sans-serif";
    c.fillText("Design from balustrading.co.nz", x, y);
    y += 40;
    if (hasExampleSizes(d)) {
      c.fillStyle = "#b42318";
      c.font = "700 20px 'Open Sans', Arial, sans-serif";
      c.fillText("Example sizes, not the customer's own", x, y - 8);
      c.fillStyle = "#26292c";
      y += 28;
    }
    for (const [name, value] of [...summaryRows(d), ...extra]) {
      c.font = "700 19px 'Open Sans', Arial, sans-serif";
      c.fillText(name, x, y);
      c.font = "400 19px 'Open Sans', Arial, sans-serif";
      y = wrap(c, value, x + 120, y, W - x - 140, 25);
    }
    y += 10;
    c.font = "400 15px 'Open Sans', Arial, sans-serif";
    c.fillStyle = "#5b6066";
    for (const line of [...setOutLines(d), "Spacing is along the line of the posts, which sits just in from the edge or just off its face."]) if (y < sheet - 20) y = wrap(c, line, x, y, W - x - 20, 20) + 3;
    c.fillText("A guide only. We measure on site before anything is made.", 24, sheet - 20);
    if (theirs) {
      c.fillStyle = "#26292c";
      c.font = "700 22px 'Open Sans', Arial, sans-serif";
      c.fillText("Photo from the customer", 24, sheet + 36);
      c.drawImage(theirs, (W - theirs.naturalWidth * fit) / 2, sheet + PHOTO_BAR, theirs.naturalWidth * fit, theirs.naturalHeight * fit);
    }
    return canvas.toDataURL("image/jpeg", 0.86).split(",")[1] || null;
  } catch {
    return null;
  }
}
