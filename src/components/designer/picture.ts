/** One picture of the design for the enquiry: the 3D view, with the plan from above and the sizes under it. */
import { hasExampleSizes, lineWords, setOutLines, summaryRows, type BarrierDesign } from '@/barriers';
import { createElement } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import PlanView from './PlanView';

const W = 1400;
const VIEW_H = 800;
const PLAN_H = 700;
/** Drawn small and enlarged, so its text comes out big enough to read. */
const PLAN = { width: 480, height: 380 };
const PLAN_SCALE = 1.58;
const FONT = 'Inter, Arial, sans-serif';

/** The plan as SVG text. Drawn off the page, so it doesn't matter which view is showing. */
function planSvg(d: BarrierDesign, size: { width: number; height: number }): string {
  const holder = document.createElement('div');
  const root = createRoot(holder);
  flushSync(() => root.render(createElement(PlanView, { design: d, ...size })));
  const svg = holder.innerHTML;
  root.unmount();
  return svg;
}

/** The same plan, bigger for its picture: `scale` times the size it is laid out at. */
function planImage(d: BarrierDesign, size: { width: number; height: number }, scale: number): Promise<HTMLImageElement> {
  const [w, h] = [Math.round(size.width * scale), Math.round(size.height * scale)];
  const sized = planSvg(d, size).replace(`width="${size.width}"`, `width="${w}"`).replace(`height="${size.height}"`, `height="${h}"`);
  return loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(sized)}`);
}

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((done, fail) => {
    const img = new Image();
    img.onload = () => done(img);
    img.onerror = () => fail(new Error('image'));
    img.src = src;
  });

function wrap(c: CanvasRenderingContext2D, text: string, x: number, y: number, wide: number, line: number): number {
  let row = '';
  for (const word of text.split(' ')) {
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

/**
 * A JPEG as base64 with no prefix, or null when this device can't make one.
 * The design still goes without it: the company has the design itself, and
 * can draw it again.
 */
export async function designPicture(d: BarrierDesign, view: HTMLCanvasElement | null, company: { company: string; primary: string }, extra: [string, string][] = []): Promise<string | null> {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = VIEW_H + PLAN_H;
    const c = canvas.getContext('2d')!;
    c.fillStyle = '#fff';
    c.fillRect(0, 0, W, canvas.height);
    if (view) c.drawImage(view, 0, 0, W, VIEW_H);
    const plan = await planImage(d, PLAN, PLAN_SCALE);
    c.drawImage(plan, 20, VIEW_H + 20, plan.width, plan.height);
    let y = VIEW_H + 56;
    const x = 810;
    c.fillStyle = company.primary;
    c.fillRect(0, VIEW_H, W, 6);
    c.fillStyle = '#26292c';
    c.font = `700 26px ${FONT}`;
    y = wrap(c, company.company, x, y, W - x - 20, 32) + 8;
    if (hasExampleSizes(d)) {
      c.fillStyle = '#b42318';
      c.font = `700 20px ${FONT}`;
      c.fillText('Example sizes, not the customer’s own', x, y - 8);
      c.fillStyle = '#26292c';
      y += 28;
    }
    for (const [name, value] of [...summaryRows(d), ...extra]) {
      c.font = `700 19px ${FONT}`;
      c.fillText(name, x, y);
      c.font = `400 19px ${FONT}`;
      y = wrap(c, value, x + 120, y, W - x - 140, 25);
    }
    y += 10;
    c.font = `400 15px ${FONT}`;
    c.fillStyle = '#5b6066';
    for (const line of [...setOutLines(d), lineWords(d)])
      if (y < canvas.height - 20) y = wrap(c, line, x, y, W - x - 20, 20) + 3;
    c.fillText('A guide only. It is measured on site before anything is made.', 24, canvas.height - 20);
    return canvas.toDataURL('image/jpeg', 0.86).split(',')[1] || null;
  } catch {
    return null;
  }
}

/** Laid out smaller still, so the letters and lengths can be read in an email on a phone. */
const EMAIL_PLAN = { width: 380, height: 250 };
const EMAIL_W = 1120;

/** The picture in the customer's own email: the 3D view, and the plan under it to say which side is which. As above, or null. */
export async function emailPicture(d: BarrierDesign, view: HTMLCanvasElement | null): Promise<string | null> {
  try {
    const canvas = document.createElement('canvas');
    const c = canvas.getContext('2d');
    if (!c) return null;
    const plan = await planImage(d, EMAIL_PLAN, EMAIL_W / EMAIL_PLAN.width);
    const top = view ? Math.round((view.height * EMAIL_W) / view.width) : 0;
    canvas.width = EMAIL_W;
    canvas.height = top + plan.height;
    c.fillStyle = '#fff';
    c.fillRect(0, 0, EMAIL_W, canvas.height);
    if (view) c.drawImage(view, 0, 0, EMAIL_W, top);
    c.drawImage(plan, 0, top, plan.width, plan.height);
    return canvas.toDataURL('image/jpeg', 0.82).split(',')[1] || null;
  } catch {
    return null;
  }
}
