/**
 * A design as a short piece of text, for a link that opens it again anywhere
 * and for keeping on the customer's own device. No personal details go in it.
 *
 * Links are kept by customers, so an old one must go on opening.
 */

import {
  DEFAULT_STAIR,
  GATE_MM,
  isGlass,
  isMixed,
  isOther,
  MAX_SIDE_MM,
  MAX_SIDES,
  MIN_SIDE_MM,
  newBarrierDesign,
  otherName,
  sideStyles,
  STEP_LIMITS,
  tidy,
  withOther,
  type BarrierDesign,
  type Side,
  type SideGate,
  type Stair,
  type Turn,
} from './design';
import type { Offered, SurfaceId } from './styles';

const TURN_CODES: readonly [Turn, string][] = [
  [90, 'o'],
  [-90, 'i'],
  [45, 'p'],
  [-45, 'q'],
  [0, 's'],
];
/** "m" is a gate in the middle, "g2100" one that starts 2100 along, and "w900" after either is its opening. */
const gateText = (g: SideGate) => `${typeof g.at === 'number' ? `g${g.at}` : g.at[0]}${g.wideMm === GATE_MM ? '' : `w${g.wideMm}`}`;
const stairText = (s: Stair) => [s.steps, s.riseMm, s.goingMm, s.dir, s.both ? 2 : 1, s.widthMm].join('x');

export function toQuery(d: BarrierDesign): string {
  const q: [string, string][] = [
    ['for', d.project === 'balustrade' && d.place === 'path' ? 'path' : d.project],
    ['sides', d.sides.map((s) => `${s.lengthMm}${TURN_CODES.find(([turn]) => turn === s.turn)![1]}${s.gate ? gateText(s.gate) : ''}`).join('-')],
  ];
  if (d.stairStart) q.push(['stairs1', stairText(d.stairStart)]);
  if (d.stairEnd) q.push(['stairs2', stairText(d.stairEnd)]);
  q.push(['style', d.style]);
  if (isMixed(d)) q.push(['styles', sideStyles(d).join('~')]);
  q.push(['high', String(d.heightMm)], ['fix', d.fixing]);
  if (!d.rail) q.push(['rail', 'no']);
  q.push(['glass', d.glass], ['colour', d.colour], ['on', d.surface]);
  if (d.rest) q.push(['rest', d.rest]);
  return q.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
}

const within = (n: number, [lo, hi]: readonly [number, number]) => Number.isFinite(n) && n >= lo && n <= hi;

function readStair(text: string | undefined): Stair | undefined {
  if (!text) return undefined;
  const [steps, riseMm, goingMm, dir, count, widthMm = DEFAULT_STAIR.widthMm] = text.split('x');
  const s = { steps: Math.round(Number(steps)), riseMm: Math.round(Number(riseMm)), goingMm: Math.round(Number(goingMm)), widthMm: Math.round(Number(widthMm)) };
  if ((Object.keys(STEP_LIMITS) as (keyof typeof STEP_LIMITS)[]).some((k) => !within(s[k], STEP_LIMITS[k]))) return undefined;
  return { ...s, dir: dir === 'along' ? 'along' : 'out', both: count === '2' };
}

function readPairs(text: string): Map<string, string> {
  const pairs = new Map<string, string>();
  for (const part of text.replace(/^\?/, '').split('&')) {
    const [k, ...v] = part.split('=');
    try {
      pairs.set(k, decodeURIComponent(v.join('=').replace(/\+/g, ' ')));
    } catch {
      // A link cut short in a message can end halfway through a letter.
    }
  }
  return pairs;
}

/** A design from a link, or null when it isn't one. Only values the designer offers are taken. */
export function fromQuery(text: string, offered?: Offered): BarrierDesign | null {
  const q = readPairs(text);
  const what = q.get('for');
  if (what !== 'balustrade' && what !== 'path' && what !== 'pool' && what !== 'boundary') return null;
  const sides: Side[] = [];
  const own = (q.get('styles') ?? '').split('~');
  for (const part of (q.get('sides') ?? '').split('-').slice(0, MAX_SIDES)) {
    const m = /^(\d{3,5})([oipqs])(?:([sme]|g\d{1,5})(?:w(\d{3,4}))?)?$/.exec(part);
    const lengthMm = m ? Number(m[1]) : 0;
    if (!m || lengthMm < MIN_SIDE_MM || lengthMm > MAX_SIDE_MM) return null;
    const at = m[3]?.startsWith('g') ? Number(m[3].slice(1)) : ({ s: 'start', m: 'middle', e: 'end' } as const)[m[3] as 's' | 'm' | 'e'];
    const style = own[sides.length];
    sides.push({ lengthMm, turn: TURN_CODES.find(([, code]) => code === m[2])![0], ...(at === undefined ? {} : { gate: { at, wideMm: m[4] ? Number(m[4]) : GATE_MM } }), ...(style ? { style } : {}) });
  }
  const base = newBarrierDesign(what === 'path' ? 'balustrade' : what, offered, what === 'path' ? 'path' : 'deck');
  const glass = q.get('glass');
  const colour = q.get('colour');
  const stairStart = readStair(q.get('stairs1'));
  const stairEnd = readStair(q.get('stairs2'));
  const rest = (['wall', 'fence'] as const).find((r) => r === q.get('rest'));
  const high = Number(q.get('high'));
  return tidy(
    {
      ...base,
      sides,
      ...(stairStart ? { stairStart } : {}),
      ...(stairEnd ? { stairEnd } : {}),
      style: q.get('style') ?? base.style,
      heightMm: high > 0 ? high : base.heightMm,
      fixing: q.get('fix') === 'side' ? 'side' : 'top',
      rail: q.get('rail') !== 'no',
      glass: isGlass(glass) ? glass : base.glass,
      colour: colour ? (isOther(colour) ? withOther(otherName(colour)) : colour) : base.colour,
      surface: (q.get('on') ?? base.surface) as SurfaceId,
      ...(rest ? { rest } : {}),
    },
    offered
  );
}
