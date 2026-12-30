/** What the office is sent with a design, in words. The design itself goes beside it. */
import { computeBarrier, hasExampleSizes, layout, PROJECT_NAMES, summaryRows, totalMm, type BarrierDesign } from '../../barriers';
import { formatNoticeDate, holidayNotice, nzToday } from '../../content/holidayNotice';

/** When to expect an answer: not while the office is closed for the holidays. */
export const answerBy = (today = nzToday()): string =>
  today >= holidayNotice.closedFrom && today < holidayNotice.reopens
    ? `once we’re back from the holidays on ${formatNoticeDate(holidayNotice.reopens)}`
    : 'usually within one business day';

/** Labels for these are in functions/_lib/enquiries.ts and src/admin/enquiries.ts. */
export function enquiryFields(d: BarrierDesign, link: string): Record<string, string> {
  const spec = computeBarrier(d);
  const rows = Object.fromEntries(summaryRows(d, layout(d)));
  const all: Record<string, string | undefined> = {
    designFor: PROJECT_NAMES[d.project],
    designStyle: rows.Style ?? rows.Styles,
    totalLinealMetres: String(Math.round(totalMm(d) / 10) / 100),
    designStairs: rows.Stairs,
    designHeight: rows.Height,
    designColour: rows.Colour,
    designGlass: [rows.Glass, rows['Top rail']].filter(Boolean).join(', '),
    gates: rows.Gate ?? rows.Gates,
    designFixing: [rows.Deck ?? rows.Ground, rows.Fixing].filter(Boolean).join(', '),
    designRest: rows['The rest'],
    designSizes: hasExampleSizes(d) ? 'Example sizes, not changed by the customer' : 'Typed by the customer',
    designSetOut: spec.setOut.join('\n'),
    designChecks: spec.warnings.map((w) => w.message).join('\n'),
    designLink: link,
  };
  return Object.fromEntries(Object.entries(all).filter((e): e is [string, string] => !!e[1]));
}

const LINES: [key: string, label: string][] = [
  ['designFor', 'For'],
  ['designStyle', 'Style'],
  ['totalLinealMetres', 'Metres'],
  ['designStairs', 'Stairs'],
  ['designHeight', 'Height'],
  ['designColour', 'Colour'],
  ['designGlass', 'Glass'],
  ['gates', 'Gates'],
  ['designFixing', 'Stands on'],
  ['designRest', 'Rest of the pool'],
  ['designSizes', 'Sizes'],
  ['designSetOut', 'Set out (guide only)'],
  ['designChecks', 'Sort out first'],
  ['siteAddress', 'Site address'],
  ['designOffGround', 'Drop to the ground'],
  ['otherNotes', 'Notes'],
  ['designLink', 'Open the design'],
];

export const enquiryMessage = (contact: { name: string; phone: string; email: string }, fields: Record<string, string>): string =>
  ['ONLINE DESIGNER', `Name: ${contact.name}`, `Phone: ${contact.phone}`, `Email: ${contact.email}`, '', ...LINES.flatMap(([k, label]) => (fields[k] ? [`${label}: ${fields[k]}`] : []))].join('\n');
