// @vitest-environment node
/** Online designs on their way to the Portal: what is sent, when, and what the office sees of it. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createBarrierDocument, layout, newBarrierDesign, type BarrierDesign, tidy } from '../../src/barriers';
import { enquiryFields } from '../../src/components/designer/enquiry';
import { handleSubmit } from '../api/submit-contact-form';
import { COOKIE, handleAdmin } from './admin';
import type { D1Database, Env } from './bindings';
import { portalFor, portalPayload } from './portal';

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
  vi.useRealTimers();
});

const ORIGIN = 'https://www.balustrading.co.nz';
const JOB = 'https://portal.balustrading.co.nz/app/jobs/42';
const POOL: BarrierDesign = { ...newBarrierDesign('pool'), sides: [{ lengthMm: 5000, turn: 90, gate: { at: 2100, wideMm: 800 } }, { lengthMm: 3300, turn: 0 }] };
const DECK: BarrierDesign = { ...newBarrierDesign('balustrade'), sides: [{ lengthMm: 4715, turn: 0 }] };
const FROM = { name: 'Daniel Reeves', email: 'daniel@example.com', phone: '021 123 4567', siteAddress: '14 Kauri Road', suburb: 'Titirangi', postcode: '0604', fields: {} };

const submission = (design: BarrierDesign | null, more: Record<string, unknown> = {}) =>
  new Request(`${ORIGIN}/api/submit-contact-form`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: FROM.name,
      email: FROM.email,
      phone: FROM.phone,
      message: 'ONLINE DESIGNER',
      captchaToken: 'tok',
      source: 'online-designer',
      fields: { ...(design ? enquiryFields(design, `${ORIGIN}/designer?design=x`) : {}), siteAddress: '14 Kauri Road, Titirangi', designOffGround: '1 m to 3 m', otherNotes: 'Before Easter' },
      photo: { content: btoa('jpegbytes'), filename: 'design.jpg', type: 'image/jpeg' },
      ...(design ? { design: createBarrierDocument(design) } : {}),
      ...more,
    }),
  });

type Event = { actor: unknown; kind: unknown; detail: unknown };
function site(extra: Partial<Env> = {}) {
  const events: Event[] = [];
  const files = new Map<string, Uint8Array>();
  let row: Record<string, unknown> | null = null;
  const statement = (sql: string, args: unknown[]) => ({
    bind: (...more: unknown[]) => statement(sql, [...args, ...more]),
    first: async () => {
      if (/FROM sessions/.test(sql)) return { id: 's1', login: 'matthoppy', gh_token: 'x' };
      return /FROM enquiries/.test(sql) ? row : null;
    },
    all: async () => ({ results: /FROM enquiry_events/.test(sql) ? events.map((event, i) => ({ id: i + 1, at: '2026-12-28T00:00:00Z', ...event })) : [], success: true }),
    run: async () => {
      if (/INSERT INTO enquiries/.test(sql)) row = Object.fromEntries('id created_at kind source name email phone company site_address suburb postcode fields_json message photo_json'.split(' ').map((key, i) => [key, args[i]]));
      if (/portal_|enquiry_events/.test(sql) && args.length === 5) events.push({ actor: args[2], kind: args[3], detail: args[4] });
      return { success: true };
    },
  });
  const env = {
    DB: { prepare: (sql: string) => statement(sql, []) } as unknown as D1Database,
    FILES_KV: {
      put: async (key: string, value: Uint8Array) => void files.set(key, value),
      getWithMetadata: async (key: string) => ({ value: files.get(key) ?? null, metadata: null }),
    },
    MAILER: { fetch: async (_url: string, init: RequestInit) => (emails.push(JSON.parse(String(init.body))), new Response('{}')) },
    PORTAL_TOKEN: 'shared-secret',
    ...extra,
  } as unknown as Env;
  return { env, events, files };
}

interface Sent {
  url: string;
  token: string | null;
  redirect?: RequestRedirect;
  payload: ReturnType<typeof portalPayload>;
  drawing: File | null;
}
/** Every email since the Portal was last told how to answer. */
let emails: { to: string; subject: string; html: string }[] = [];
const toOffice = () => emails.filter((email) => email.to === 'admin@balustrading.co.nz');
/** The Portal answers with each reply in turn, and the last one from then on. Email always goes. */
function portalAnswers(...replies: (number | Error | (() => Promise<Response>))[]) {
  const sent: Sent[] = [];
  emails = [];
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    if (!String(url).includes('/api/designs')) {
      return new Response('{}');
    }
    const form = init.body as FormData;
    sent.push({ url, token: new Headers(init.headers).get('x-design-token'), redirect: init.redirect, payload: JSON.parse(String(form.get('payload'))), drawing: form.get('drawing') as File | null });
    const reply = replies[Math.min(sent.length, replies.length) - 1];
    if (reply instanceof Error) throw reply;
    if (typeof reply === 'function') return reply();
    return new Response(JSON.stringify(reply < 300 ? { id: 42, number: 'BC-1042' } : { error: 'no' }), { status: reply });
  }) as typeof fetch;
  return sent;
}

/** Sends the form, then waits for what is left to run after the customer's answer. */
async function submit(env: Env, request: Request) {
  const work: Promise<unknown>[] = [];
  const response = await handleSubmit(request, env, (promise) => void work.push(promise));
  await Promise.all(work);
  return { response, id: ((await response.json()) as { enquiryId: string }).enquiryId };
}

describe('what the Portal is told', () => {
  const told = (design: BarrierDesign, fields: Record<string, string> = {}) => portalPayload('BC-1', { ...FROM, fields }, createBarrierDocument(design), `${ORIGIN}/admin`);

  it('adds up to the length the customer typed, gate and all', () => {
    const { figures, document, name } = told(POOL);
    expect(document.design.sides.map((side) => side.lengthMm)).toEqual([5000, 3300]);
    expect(name).toContain('pool fence');
    expect(figures.gates).toHaveLength(1);
    const [gate] = figures.gates;
    expect(gate).toEqual({ side: 0, leftMm: 2100, gateMm: 800, rightMm: 2100 });
    expect(gate.leftMm + gate.gateMm + gate.rightMm).toBe(5000);
    expect(figures.panels).toHaveLength(2);
    expect(figures.mostMm).toBeGreaterThan(0);
  });

  it('says which style is on which side when they differ, and nothing of it when they don’t', () => {
    expect(told(POOL).document.format).toBe(1);
    expect(told(POOL).figures.styles).toBeUndefined();
    const { figures, document } = told(tidy({ ...POOL, style: 'siena', sides: POOL.sides.map((side, i) => ({ ...side, style: ['siena', 'pool-glass'][i] })) }));
    expect(document.format).toBe(2);
    expect(figures.styles).toEqual([
      { side: 0, style: 'siena', name: 'Siena', postMm: expect.any(Number), mostMm: figures.mostMm, lineInMm: expect.any(Number) },
      { side: 1, style: 'pool-glass', name: 'Frameless pool glass', postMm: expect.any(Number), mostMm: expect.any(Number), lineInMm: expect.any(Number) },
    ]);
    expect(figures.styles!.map((style) => style.postMm)).toEqual(layout(document.design).sides.map((side) => side.style.postMm));
    // The line they all stand on is the one drawn.
    expect(figures.lineInMm).toBe(Math.max(...figures.styles!.map((style) => style.lineInMm)));
    expect(figures.lineInMm).toBe(-layout(document.design).sides[1].z);
  });

  it('says when the sizes are only our example ones, and how far the drop is', () => {
    expect(told(newBarrierDesign('balustrade')).warnings[0]).toContain('example sizes');
    const own = told(DECK, { designOffGround: '1 m to 3 m' });
    expect(own.warnings.join()).not.toContain('example sizes');
    expect(own.summary).toContainEqual(['Drop to the ground', '1 m to 3 m']);
  });

  it('carries no price', () => {
    for (const design of [POOL, DECK]) expect(JSON.stringify(told(design))).not.toMatch(/price|cost|\$|cents/i);
  });
});

describe('where it goes', () => {
  it('goes nowhere without a token, and only over https', () => {
    expect(portalFor({})).toBeNull();
    expect(portalFor({ PORTAL_TOKEN: 't' })?.origin).toBe('https://portal.balustrading.co.nz');
    expect(portalFor({ PORTAL_TOKEN: 't', PORTAL_URL: 'http://localhost:8787/' })?.origin).toBe('http://localhost:8787');
    for (const PORTAL_URL of ['http://portal.balustrading.co.nz', 'not an address']) expect(portalFor({ PORTAL_TOKEN: 't', PORTAL_URL })).toBeNull();
  });
});

describe('a design sent from the designer', () => {
  it('becomes a job, with the picture, and the enquiry says which', async () => {
    const sent = portalAnswers(201);
    const { env, events } = site();
    const { response, id } = await submit(env, submission(POOL));
    expect(response.status).toBe(200);
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({ url: 'https://portal.balustrading.co.nz/api/designs', token: 'shared-secret', redirect: 'manual' });
    expect(sent[0].payload).toMatchObject({
      from: 'website',
      job: id,
      id,
      revision: 1,
      reference: id,
      url: `${ORIGIN}/admin/enquiries?open=${id}`,
      customer: { name: 'Daniel Reeves', email: 'daniel@example.com', phone: '021 123 4567', address: '14 Kauri Road, Titirangi' },
      notes: 'Before Easter',
      document: createBarrierDocument(POOL),
    });
    expect(sent[0].drawing).toMatchObject({ name: 'design.jpg', type: 'image/jpeg', size: 9 });
    expect(events).toEqual([{ actor: null, kind: 'portal_sent', detail: `In the Portal as job BC-1042: ${JOB}` }]);
  });

  it('never keeps the customer waiting', async () => {
    let answer = () => {};
    portalAnswers(() => new Promise((resolve) => (answer = () => resolve(new Response('{"id":42,"number":"BC-1042"}')))));
    const { env, events } = site();
    const work: Promise<unknown>[] = [];
    expect((await handleSubmit(submission(DECK), env, (promise) => void work.push(promise))).status).toBe(200);
    expect(events).toHaveLength(0);
    expect(emails).toHaveLength(0);
    answer();
    await Promise.all(work);
    expect(events).toHaveLength(1);
    expect(emails).toHaveLength(2);
  });

  it('emails the office once, with the job to open, and the customer nothing about it', async () => {
    portalAnswers(201);
    const { id } = await submit(site().env, submission(POOL));
    expect(emails.map((email) => email.to)).toEqual(['admin@balustrading.co.nz', 'daniel@example.com']);
    expect(emails[0].subject).toBe(`New job BC-1042 in the Portal: online design from Daniel Reeves (${id})`);
    expect(emails[0].html).toContain(`href="${JOB}"`);
    expect(emails[0].html).toContain(`/admin/enquiries?open=${id}`);
    expect(emails[0].html).toContain('800 mm wide on side A');
    expect(emails[1].subject + emails[1].html).not.toMatch(/portal|BC-1042/i);
  });

  it('still emails the office when there is no job, and says why', async () => {
    portalAnswers(503);
    const { id } = await submit(site().env, submission(DECK));
    expect(toOffice()).toHaveLength(1);
    expect(toOffice()[0].subject).toBe(`New Quote Request from Daniel Reeves, not in the Portal yet (${id})`);
    expect(toOffice()[0].html).toContain('The Portal answered 503.');
    expect(toOffice()[0].html).toContain('press Send to the Portal');
    expect(toOffice()[0].html).not.toContain('Open the job');
  });

  it('does not hold the office’s email up for a slow Portal', async () => {
    vi.useFakeTimers();
    let answer = () => {};
    portalAnswers(() => new Promise((resolve) => (answer = () => resolve(new Response('{"id":42,"number":"BC-1042"}')))));
    const { env, events } = site();
    const work: Promise<unknown>[] = [];
    await handleSubmit(submission(DECK), env, (promise) => void work.push(promise));
    await vi.advanceTimersByTimeAsync(9_000);
    expect(emails).toHaveLength(0);
    await vi.advanceTimersByTimeAsync(2_000);
    expect(emails).toHaveLength(2);
    expect(toOffice()[0].html).toContain('still making the job');
    answer();
    await Promise.all(work);
    expect(events).toHaveLength(1);
    expect(emails).toHaveLength(2);
  });

  it('says nothing of the Portal in the email when the design did not go there', async () => {
    portalAnswers(201);
    await submit(site({ PORTAL_TOKEN: undefined }).env, submission(DECK));
    await submit(site().env, submission(null, { source: 'quote-form' }));
    expect(toOffice()).toHaveLength(2);
    for (const { subject, html } of toOffice()) expect(subject + html).not.toMatch(/portal/i);
  });

  it('stays here with no token, no design, or a different form', async () => {
    const sent = portalAnswers(201);
    await submit(site({ PORTAL_TOKEN: undefined }).env, submission(DECK));
    await submit(site().env, submission(null, { source: 'quote-form' }));
    await submit(site().env, submission(null, { design: { format: 1, kind: 'barrier', design: { style: 'nonsense' } } }));
    expect(sent).toHaveLength(0);
  });

  it('tries once more when the Portal stumbles, and not when it says no', async () => {
    for (const [replies, tries, kind, detail] of [
      [[503, 201], 2, 'portal_sent', 'BC-1042'],
      [[new Error('down'), 200], 2, 'portal_sent', 'BC-1042'],
      [[503], 2, 'portal_failed', 'The Portal answered 503.'],
      [[401], 1, 'portal_failed', 'did not accept the token'],
      [[409], 1, 'portal_failed', 'still saving it'],
      [[302], 1, 'portal_failed', 'The Portal answered 302.'],
    ] as const) {
      const sent = portalAnswers(...replies);
      const { env, events } = site();
      const { response } = await submit(env, submission(DECK));
      expect(response.status).toBe(200);
      expect(sent).toHaveLength(tries);
      expect(events).toHaveLength(1);
      expect(events[0].kind).toBe(kind);
      expect(events[0].detail).toContain(detail);
    }
  });
});

describe('on the dashboard', () => {
  const ask = async (env: Env, path: string, method = 'GET') => {
    const response = await handleAdmin(new Request(`${ORIGIN}/admin-api${path}`, { method, headers: { 'Sec-Fetch-Site': 'same-origin', Cookie: `${COOKIE}=s1` } }), { GITHUB_CLIENT_ID: 'c', GITHUB_CLIENT_SECRET: 's', ...env });
    return { status: response.status, body: (await response.json()) as { error?: string; portal?: { url: string | null } | null } };
  };

  it('sends a design that did not get there, the same as the first time', async () => {
    const first = portalAnswers(503);
    const { env, events } = site();
    const { id } = await submit(env, submission(POOL));
    expect((await ask(env, `/enquiries/${id}`)).body.portal).toEqual({ url: null });

    const again = portalAnswers(201);
    const { status, body } = await ask(env, `/enquiries/${id}/portal`, 'POST');
    expect(status).toBe(200);
    expect(body.portal).toEqual({ url: JOB });
    expect(again[0].payload).toEqual(first[0].payload);
    expect(again[0].drawing).toMatchObject({ name: 'design.jpg', type: 'image/jpeg', size: 9 });
    expect(events.at(-1)).toMatchObject({ actor: 'matthoppy', kind: 'portal_sent' });
    expect((await ask(env, `/enquiries/${id}`)).body.portal).toEqual({ url: JOB });
  });

  it('says why when it can’t', async () => {
    portalAnswers(401);
    const { env, files } = site();
    const { id } = await submit(env, submission(DECK));
    expect(await ask(env, `/enquiries/${id}/portal`, 'POST')).toMatchObject({ status: 502, body: { error: 'The Portal did not accept the token.' } });
    files.clear();
    expect((await ask(env, `/enquiries/${id}/portal`, 'POST')).body.error).toBe('No design was kept with this enquiry.');
  });

  it('leaves the Portal out of every other enquiry, and out of a site without it', async () => {
    portalAnswers(201);
    const form = site();
    const other = await submit(form.env, submission(null, { source: 'quote-form' }));
    expect((await ask(form.env, `/enquiries/${other.id}`)).body.portal).toBeNull();
    const off = site({ PORTAL_TOKEN: undefined });
    const { id } = await submit(off.env, submission(DECK));
    expect((await ask(off.env, `/enquiries/${id}`)).body.portal).toBeNull();
  });
});
