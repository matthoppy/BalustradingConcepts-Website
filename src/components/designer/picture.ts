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
function planSvg(d: BarrierDesign): string {
  const holder = document.createElement('div');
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
    const svg = planSvg(d);
    const [w, h] = [Math.round(PLAN.width * PLAN_SCALE), Math.round(PLAN.height * PLAN_SCALE)];
    const sized = svg.replace(`width="${PLAN.width}"`, `width="${w}"`).replace(`height="${PLAN.height}"`, `height="${h}"`);
    const plan = await loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(sized)}`);
    c.drawImage(plan, 20, VIEW_H + 20, w, h);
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
