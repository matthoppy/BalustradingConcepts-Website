import { describe, expect, it } from 'vitest';
import portal from './portal-figures.json';
import { STYLES, USES, isOffered, looksOf, offerKey, readOffered, styleById, stylesFor, type ByHeight, type Use } from '..';

type Table = Record<string, number>;
const same = (a: ByHeight | undefined, b: Table | undefined) => expect(a ?? null).toEqual(b ?? null);

describe('the spacing is the Portal’s', () => {
  const fences = portal.fences as unknown as Record<string, { code: string; gateCode?: string; panelMm: number; heights: number[]; wind?: Table; centres: Partial<Record<Use, { ground?: Table; plate?: Table }>> }>;

  it('has every fence the Portal has, and no others', () => {
    expect(STYLES.filter((s) => s.build === 'fence').map((s) => s.id).sort()).toEqual(Object.keys(fences).sort());
  });

  it.each(Object.keys(fences))('%s', (id) => {
    const style = styleById(id)!;
    const theirs = fences[id];
    for (const use of USES) {
      const ours = style.uses[use];
      const all = theirs.centres[use];
      // The Portal gives a figure for a low pool fence with a warning not to use it. Here it is left out.
      const tall = (t?: Table) => t && Object.fromEntries(Object.entries(t).filter(([h]) => use !== 'pool' || Number(h) >= 1200));
      const figures = all && { ground: tall(all.ground), plate: tall(all.plate) };
      expect(ours !== undefined, use).toBe(figures !== undefined);
      if (!ours || !figures) continue;
      same(ours.centres.top, figures.plate);
      // Posts for a deck can't go in the ground, so there may be no figure for it. There is never a wider one.
      if (ours.centres.ground) same(ours.centres.ground, figures.ground);
      else expect(use).toBe('deck');
      expect(ours.heights.map(String)).toEqual(Object.keys(figures.plate!));
      for (const [h, zone] of Object.entries(ours.wind ?? {})) expect(`up to ${zone}`).toBe(theirs.wind![h]);
    }
    expect(style.priceCode).toBe(`${style.supplier === 'urban' ? 'ug' : 'bl'}-${theirs.code.toLowerCase()}`);
    if (style.supplier === 'urban') expect(style.gateCode).toBe(`ug-${(theirs.gateCode ?? theirs.code).toLowerCase()}`);
  });

  it.each(Object.entries(portal.unex as unknown as Record<string, { top?: Table; side?: Table; concrete?: { top?: Table; side?: Table } }>))('%s', (id, figures) => {
    for (const use of [styleById(id)!.uses.deck!, styleById(id)!.uses.path].filter((u) => u !== undefined)) {
      same(use.centres.top, figures.top);
      same(use.centres.side, figures.side);
      same(use.concrete?.top, figures.concrete?.top);
      same(use.concrete?.side, figures.concrete?.side);
      expect(use.centres.ground).toBeUndefined();
    }
    // Round a pool it is the deck's figure at 1200, stood on top.
    const { pool } = styleById(id)!.uses;
    if (!pool) return;
    expect(pool.heights).toEqual([1200]);
    expect(pool.centres).toEqual({ top: { 1200: figures.top!['1200'] } });
    expect(pool.concrete).toEqual({ top: { 1200: figures.concrete!.top!['1200'] } });
  });
});

describe('pane widths that are our own, not the Portal’s or a supplier’s', () => {
  it.each(['mini-post', 'pool-glass'])('%s goes up to 1800, and tells the office so', (id) => {
    for (const use of Object.values(styleById(id)!.uses)) {
      for (const table of Object.values(use.centres)) expect(new Set(Object.values(table))).toEqual(new Set([1800]));
      expect(use.notes?.join(' '), id).toContain('our figure');
    }
  });
});

describe('what is offered', () => {
  it('has a figure for every height it lists, and a way to fix it', () => {
    for (const s of STYLES)
      for (const [use, spec] of Object.entries(s.uses)) {
        expect(Object.keys(spec.centres).length, `${s.id} ${use}`).toBeGreaterThan(0);
        for (const table of Object.values(spec.centres)) expect(Object.keys(table).map(Number), `${s.id} ${use}`).toEqual([...spec.heights]);
      }
  });
  it('never offers a pool fence under 1200, or one set out for falls only', () => {
    for (const s of STYLES) for (const h of s.uses.pool?.heights ?? []) expect(h).toBeGreaterThanOrEqual(1200);
    for (const id of ['titan', 'atlas', 'swslat', 'ug-secura', 'ug-assure-hd']) expect(styleById(id)!.uses.pool).toBeUndefined();
  });
  it('has Unex round a pool only where there are posts to hang a gate on and nothing to climb', () => {
    const unex = STYLES.filter((s) => s.supplier === 'unex' && !s.id.startsWith('x'));
    expect(unex.filter((s) => s.uses.pool).map((s) => s.id)).toEqual(['siena', 'spectra', 'avon', 'ascot', 'windsor', 'keston']);
    for (const s of unex) expect(Boolean(s.not?.pool), s.id).toBe(!s.uses.pool);
  });
  it('holds back what is not confirmed until the company turns it on', () => {
    const held = (id: string, use: Use) => !isOffered(styleById(id)!, use);
    for (const id of ['titan', 'arc', 'atlas', 'juno', 'opus', 'rondo', 'forte', 'ug-stabifence', 'ug-fresno', 'vetro', 'x3000']) expect(held(id, 'deck'), id).toBe(true);
    expect(isOffered(styleById('titan')!, 'deck', { [offerKey('titan', 'deck')]: true })).toBe(true);
    expect(isOffered(styleById('delta')!, 'deck', { [offerKey('delta', 'deck')]: false })).toBe(false);
    // Turning it on can't give it a use it has no figures for.
    expect(isOffered(styleById('swslat')!, 'deck', { [offerKey('swslat', 'deck')]: true })).toBe(false);
    expect(stylesFor({ project: 'balustrade', place: 'deck' }).length).toBeGreaterThan(stylesFor({ project: 'balustrade', place: 'deck' }, {}).length);
  });
  it('keeps only choices that change something', () => {
    expect(readOffered({ 'delta/deck': false, 'delta/pool': true, 'titan/deck': true, 'swslat/deck': true, nonsense: true, 'polo/pool': 'yes' })).toEqual({ 'delta/deck': false, 'titan/deck': true });
    expect(readOffered(null)).toEqual({});
    expect(readOffered([true])).toEqual({});
  });
  it('gives every price a key the quotes will take', () => {
    for (const s of STYLES) expect(`barrier:${s.priceCode}-1200-stairs-m`).toMatch(/^[a-z0-9][a-z0-9:._-]{0,99}$/);
    expect(new Set(STYLES.map((s) => s.id)).size).toBe(STYLES.length);
  });
});

describe('looks', () => {
  it('has every range in one look, and only one', () => {
    const placed = looksOf(STYLES).flatMap((l) => l.styles.map((s) => s.id));
    expect([...placed].sort()).toEqual(STYLES.map((s) => s.id).sort());
  });
  it('never leaves more than six styles to choose from at once, or more than seven looks', () => {
    for (const project of ['balustrade', 'pool', 'boundary'] as const) {
      const looks = looksOf(stylesFor({ project, place: 'deck' }, {}));
      expect(looks.length, project).toBeLessThanOrEqual(7);
      for (const l of looks) expect(l.styles.length, `${project} ${l.name}`).toBeLessThanOrEqual(6);
    }
    expect(looksOf(stylesFor({ project: 'pool', place: 'deck' }, {})).map((l) => `${l.name} ${l.styles.length}`)).toEqual([
      'Framed glass 3',
      'Frameless glass 1',
      'Bars, flat top 5',
      'Bars, feature top 5',
      'Fins and battens 4',
      'Slats and boards 2',
    ]);
  });
});
