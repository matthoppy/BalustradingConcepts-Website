/** What customers are told each style is made of. The figures are the Portal's (checks.ts, panorama.ts) and Unex's own tables. */
import { describe, expect, it } from 'vitest';
import { glassesFor, glassMake, layout, newBarrierDesign, styleFacts, summaryRows, STYLES, tidy, type BarrierDesign } from '..';

const design = (style: string, more: Partial<BarrierDesign> = {}): BarrierDesign => tidy({ ...newBarrierDesign('balustrade'), style, sides: [{ lengthMm: 3600, turn: 90 }], ...more });
const fact = (d: BarrierDesign, label: string) => styleFacts(d).find(([l]) => l === label)?.[1];

describe('glass thickness', () => {
  it('is 6 mm on Avon only at 1000 high with every pane 800 or wider', () => {
    const wide = design('avon', { heightMm: 1000 });
    const [bay] = layout(wide).sides[0]!.bays;
    // A pane is the centres less the 50 post, a 20 gap each side and 2 clearance.
    expect(bay!.x1 - bay!.x0 - 92).toBeGreaterThanOrEqual(800);
    expect(glassMake(wide)).toBe('6 mm toughened safety glass');
    const narrow = design('avon', { heightMm: 1000, sides: [{ lengthMm: 900, turn: 90 }] });
    expect(glassMake(narrow)).toBe('8 mm toughened safety glass');
    // One short side puts the whole job in 8.
    expect(glassMake(design('avon', { heightMm: 1000, sides: [{ lengthMm: 3600, turn: 90 }, { lengthMm: 900, turn: 90 }] }))).toBe('8 mm toughened safety glass');
    expect(glassMake(design('avon', { heightMm: 1100 }))).toBe('8 mm toughened safety glass');
  });
  it.each([
    ['siena', 1000, true, '8 mm toughened'],
    ['spectra', 1200, true, '8 mm toughened'],
    ['panorama', 1000, false, '13.52 mm toughened laminated'],
    ['panorama', 1100, false, '14.28 mm toughened laminated'],
    ['panorama', 1200, false, '16.28 mm toughened laminated'],
    ['panorama', 1100, true, '12 mm toughened'],
    ['panorama', 1200, true, '15 mm toughened'],
    ['arena', 1000, true, '12 mm toughened'],
    ['arena', 1100, true, '15 mm toughened'],
    // Unex gives none for it without a rail.
    ['arena', 1100, false, 'toughened laminated'],
  ])('%s at %i, rail %s: %s', (style, heightMm, rail, make) => {
    expect(glassMake(design(style, { heightMm, rail }))).toBe(`${make} safety glass`);
  });
  it('reads with the kind of glass in the summary', () => {
    const rows = Object.fromEntries(summaryRows(design('siena', { glass: 'frosted' })));
    expect(rows.Glass).toBe('Etchlite (frosted), 8 mm toughened safety glass');
  });
});

describe('kinds of glass', () => {
  const all = ['clear', 'grey', 'frosted'];
  it.each([
    ['avon', 1000, true, all],
    ['avon', 1200, true, all],
    ['siena', 1200, true, all],
    ['spectra', 1100, true, all],
    // 12 mm comes in every kind, 15 mm and laminated in clear only.
    ['panorama', 1100, true, all],
    ['panorama', 1200, true, ['clear']],
    ['panorama', 1000, false, ['clear']],
    ['arena', 1000, true, all],
    ['arena', 1100, true, ['clear']],
    ['arena', 1000, false, ['clear']],
  ])('%s at %i, rail %s', (style, heightMm, rail, ids) => {
    expect(glassesFor({ style, heightMm, rail }).map((g) => g.id)).toEqual(ids);
  });
  it('goes to clear when the height, the rail or the style changes to one the glass is not made for', () => {
    const grey = design('panorama', { heightMm: 1100, rail: true, glass: 'grey' });
    expect(grey.glass).toBe('grey');
    expect(tidy({ ...grey, heightMm: 1200 }).glass).toBe('clear');
    expect(tidy({ ...grey, rail: false }).glass).toBe('clear');
    expect(tidy({ ...grey, style: 'arena' }).glass).toBe('clear');
    expect(tidy({ ...grey, style: 'siena', heightMm: 1200 }).glass).toBe('grey');
  });
  it('says so in the facts', () => {
    expect(fact(design('avon'), 'Comes in')).toBe('Clear, grey tint or Etchlite');
    expect(fact(design('panorama', { rail: true }), 'Comes in')).toBe('Clear. Also grey tint or Etchlite up to 1100 mm high');
    expect(fact(design('arena', { rail: true }), 'Comes in')).toBe('Clear. Also grey tint or Etchlite up to 1000 mm high');
    expect(fact(design('panorama', { rail: false }), 'Comes in')).toBe('Clear only without a rail');
  });
});

describe('style facts', () => {
  it('tells every Unex style customers are offered, and never as an unfinished line', () => {
    for (const s of STYLES.filter((x) => x.supplier === 'unex' && !x.uses.deck?.hold)) {
      const facts = styleFacts(design(s.id));
      expect(facts.length, s.id).toBeGreaterThan(2);
      expect(facts.flat().join(' '), s.id).not.toMatch(/undefined|NaN/);
      expect(facts.some(([l]) => l === 'Glass'), s.id).toBe(s.group === 'Glass');
    }
  });
  it('gives the glass for each height the style comes in, whatever height is set', () => {
    for (const heightMm of [1000, 1200]) expect(fact(design('avon', { heightMm }), 'Glass')).toBe('6 mm toughened safety glass at 1000 mm high, 8 mm at 1100 and 1200');
    expect(fact(design('siena'), 'Glass')).toBe('8 mm toughened safety glass');
    expect(fact(design('panorama', { rail: true }), 'Glass')).toBe('12 mm toughened safety glass at 1000 and 1100 mm high, 15 mm at 1200');
    expect(fact(design('panorama', { rail: false }), 'Glass')).toBe('13.52 mm toughened laminated safety glass at 1000 mm high, 14.28 mm at 1100, 16.28 mm at 1200');
  });
  it('says Avon is held in its rails, clear of the posts', () => {
    expect(fact(design('avon'), 'Held by')).toBe('The top and bottom rails, 20 mm clear of each post');
  });
  it.each([
    [1000, 98],
    [1100, 88],
    [1200, 63],
  ])('gives the most between fins at %i high', (heightMm, gap) => {
    expect(fact(design('finline', { heightMm }), 'Fins')).toContain(`up to ${gap} mm apart`);
  });
});
