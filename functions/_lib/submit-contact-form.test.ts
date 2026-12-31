// @vitest-environment node
/** The quote form handler: Turnstile, the dashboard copy, and the emails. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { handleSubmit } from '../api/submit-contact-form';
import type { D1Database, Env } from './bindings';
import { customerHtml, readEnquiry } from './enquiries';
import { createBarrierDocument, newBarrierDesign, toQuery } from '../../src/barriers';
import { enquiryFields } from '../../src/components/designer/enquiry';

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
  vi.useRealTimers();
});

function post(body: unknown) {
  return new Request('https://www.balustrading.co.nz/api/submit-contact-form', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
}

const GOOD = {
  name: 'Daniel Reeves',
  phone: '021 123 4567',
  email: 'daniel@example.com',
  message: 'Company Name: N/A\nName: Daniel Reeves',
  captchaToken: 'tok',
  kind: 'balustrade',
  source: 'quote-form',
  fields: { siteAddress: '14 Kauri Road', siteSuburb: 'Titirangi', sitePostcode: '0604', buildingType: 'Residential', protectingFall: 'Yes, balustrading IS preventing a fall', otherNotes: 'New deck' },
};

function fakeDb() {
  const writes: { sql: string; args: unknown[] }[] = [];
  const statement = (sql: string, args: unknown[]) => ({
    bind: (...more: unknown[]) => statement(sql, [...args, ...more]),
    first: async () => null,
    all: async () => ({ results: [], success: true }),
    run: async () => {
      writes.push({ sql, args });
      return { success: true };
    },
  });
  return { db: { prepare: (sql: string) => statement(sql, []) } as unknown as D1Database, writes };
}

function mockFetch(reply: (url: string, init: RequestInit) => { status?: number; body?: unknown }) {
  const calls: { url: string; body: unknown }[] = [];
  globalThis.fetch = (async (url: string | URL | Request, init: RequestInit = {}) => {
    const u = String(url);
    const body = init.body ? (typeof init.body === 'string' && init.body.startsWith('{') ? JSON.parse(init.body) : String(init.body)) : null;
    calls.push({ url: u, body });
    const r = reply(u, init);
    return new Response(JSON.stringify(r.body ?? {}), { status: r.status || 200, headers: { 'Content-Type': 'application/json' } });
  }) as typeof fetch;
  return calls;
}

/** The mail Worker, keeping what it is given to send. */
function fakeMailer(status = 200) {
  const emails: Record<string, unknown>[] = [];
  const MAILER: Env['MAILER'] = {
    fetch: async (_url, init) => {
      emails.push(JSON.parse(String(init?.body)));
      return new Response('{}', { status });
    },
  };
  return { MAILER, emails };
}

describe('readEnquiry', () => {
  it('tidies the fields and lifts the site address out', () => {
    const q = readEnquiry({ ...GOOD, fields: { ...GOOD.fields, companyName: '  Lee Build ', 'bad key!': 'x', empty: '' } });
    expect(q.kind).toBe('balustrade');
    expect(q.company).toBe('Lee Build');
    expect(q.siteAddress).toBe('14 Kauri Road');
    expect(q.suburb).toBe('Titirangi');
    expect(q.fields.badkey).toBe('x');
    expect('empty' in q.fields).toBe(false);
    expect(q.photo).toBeNull();
  });

  it('defaults the kind and source, and flags an oversized photo', () => {
    const q = readEnquiry({ name: 'A', email: 'a@b.c', phone: '1', message: 'm', captchaToken: 't', photo: { content: 'A'.repeat(7 * 1024 * 1024), filename: 'big.jpg', type: 'image/jpeg' } });
    expect(q.kind).toBe('balustrade');
    expect(q.source).toBe('quote-form');
    expect(q.photo?.tooBig).toBe(true);
    expect(readEnquiry({ kind: 'heatpump' }).source).toBe('heatpump-form');
    expect(readEnquiry({ kind: 'fencing' }).source).toBe('fencing-form');
    expect(readEnquiry({ kind: 'fencing' }).kind).toBe('fencing');
    expect(readEnquiry({ kind: 'handrail' }).kind).toBe('handrail');
    expect(readEnquiry({ kind: 'handrail' }).source).toBe('handrail-designer');
    expect(readEnquiry({ kind: 'nonsense' }).kind).toBe('balustrade');
  });
});

describe('handleSubmit', () => {
  it('needs the contact details, a message and the captcha token', async () => {
    const res = await handleSubmit(post({ ...GOOD, phone: '' }), {});
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe('Missing required fields');
    expect((await handleSubmit(new Request('https://x/api', { method: 'POST', body: 'nope' }), {})).status).toBe(400);
  });

  it('refuses a failed Turnstile check before touching anything', async () => {
    const { db, writes } = fakeDb();
    const { MAILER, emails } = fakeMailer();
    const calls = mockFetch((u) => (/turnstile/.test(u) ? { body: { success: false } } : { body: {} }));
    const res = await handleSubmit(post(GOOD), { TURNSTILE_SECRET_KEY: 's', MAILER, DB: db });
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe('CAPTCHA verification failed');
    expect(calls).toHaveLength(1);
    expect(emails).toHaveLength(0);
    expect(writes).toHaveLength(0);
  });

  it('keeps the enquiry, emails the office with the number, and emails the customer', async () => {
    const { db, writes } = fakeDb();
    const put: string[] = [];
    const { MAILER, emails } = fakeMailer();
    const env: Env = { TURNSTILE_SECRET_KEY: 's', MAILER, DB: db, FILES_KV: { put: async (key: string) => { put.push(key); } } as never };
    const calls = mockFetch(() => ({ body: { success: true } }));
    const res = await handleSubmit(post({ ...GOOD, photo: { content: btoa('jpegbytes'), filename: 'deck photo.jpg', type: 'image/jpeg' } }), env);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.enquiryId).toMatch(/^BC-\d{8}-[A-Z2-9]{4}$/);

    const insert = writes.find((w) => /INSERT INTO enquiries/.test(w.sql))!;
    expect(insert.args[0]).toBe(data.enquiryId);
    expect(insert.args[2]).toBe('balustrade');
    expect(insert.args[8]).toBe('14 Kauri Road');
    expect(JSON.parse(insert.args[11] as string).buildingType).toBe('Residential');
    expect(JSON.parse(insert.args[13] as string)).toMatchObject({ filename: 'deck_photo.jpg', bytes: 9, type: 'image/jpeg' });
    expect(put[0]).toBe(`enquiries/${data.enquiryId}/deck_photo.jpg`);
    expect(writes.some((w) => /UPDATE enquiries SET emailed = 1/.test(w.sql))).toBe(true);

    expect(calls.map((c) => c.url)).toEqual(['https://challenges.cloudflare.com/turnstile/v0/siteverify']);
    expect(emails).toHaveLength(2);
    expect(emails[0].to).toBe('admin@balustrading.co.nz');
    expect(emails[0].replyTo).toBe('daniel@example.com');
    expect(emails[0].subject).toBe(`New Quote Request from Daniel Reeves (${data.enquiryId})`);
    expect(String(emails[0].html)).toContain('Protecting a fall');
    expect(String(emails[0].html)).toContain(`/admin/enquiries?open=${data.enquiryId}`);
    expect(emails[0].attachments).toMatchObject([{ filename: 'deck photo.jpg', type: 'image/jpeg', content: btoa('jpegbytes') }]);
    expect(emails[1].to).toBe('daniel@example.com');
    expect(String(emails[1].html)).toContain('Thanks, Daniel');
    expect(emails[1].replyTo).toBe('admin@balustrading.co.nz');
    expect(emails[1].subject).toBe(`We have your quote request (${data.enquiryId})`);
    expect(emails[1].attachments).toBeUndefined();
    expect(String(emails[1].html)).toContain(`Your reference is ${data.enquiryId}.`);
  });

  it('keeps a handrail order with its design, parts and price', async () => {
    const { db, writes } = fakeDb();
    mockFetch(() => ({ body: { success: true } }));
    const { MAILER, emails } = fakeMailer();
    const fields = {
      handrailType: 'Wall rail, round',
      handrailLength: '4.29 m',
      handrailParts: '4.3 m 44.5 mm aluminium rail, powder coated: $124\n6 × Wall bracket with fixings: $192',
      handrailPrice: '$416 incl. GST ($362 + GST)',
      handrailFitting: 'Supply only',
      siteAddress: '14 Kauri Road',
    };
    const res = await handleSubmit(post({ ...GOOD, kind: 'handrail', source: 'handrail-designer', fields }), { TURNSTILE_SECRET_KEY: 's', MAILER, DB: db });
    expect(res.status).toBe(200);
    const data = await res.json();

    const insert = writes.find((w) => /INSERT INTO enquiries/.test(w.sql))!;
    expect(insert.args[2]).toBe('handrail');
    expect(insert.args[3]).toBe('handrail-designer');
    expect(JSON.parse(insert.args[11] as string).handrailPrice).toBe('$416 incl. GST ($362 + GST)');

    expect(emails[0].subject).toBe(`Handrail order from Daniel Reeves (${data.enquiryId})`);
    expect(String(emails[0].html)).toContain('New handrail order');
    expect(String(emails[0].html)).toContain('Price shown');
    expect(String(emails[0].html)).toContain('6 × Wall bracket with fixings: $192');
    expect(emails[1].subject).toBe(`We have your handrail order (${data.enquiryId})`);
  });

  it('puts every part of an online design in the office email, under a plain name, and keeps the design itself', async () => {
    mockFetch(() => ({ body: { success: true } }));
    const { MAILER, emails } = fakeMailer();
    const design = createBarrierDocument({ ...newBarrierDesign('pool'), sides: [{ lengthMm: 5000, turn: 90, gate: { at: 2100, wideMm: 800 } }] });
    const fields = enquiryFields(design.design, 'https://www.balustrading.co.nz/designer?design=x');
    const files: Record<string, string> = {};
    const kv = { put: async (key: string, value: Uint8Array) => void (files[key] = new TextDecoder().decode(value)) };
    const { db } = fakeDb();
    const res = await handleSubmit(post({ ...GOOD, source: 'online-designer', fields, design }), { DB: db, FILES_KV: kv, TURNSTILE_SECRET_KEY: 's', MAILER } as unknown as Env);
    const { enquiryId } = (await res.json()) as { enquiryId: string };
    expect(JSON.parse(files[`enquiries/${enquiryId}/design.json`])).toEqual(design);
    const office = String(emails[0].html);
    expect(office).toContain('800 mm wide on side A, with 2100 mm to its left and 2100 mm to its right');
    for (const key of Object.keys(fields)) expect(office).not.toContain(key);
  });

  it('tells the customer to expect an answer in a few hours, or after the holidays while the office is closed', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2027-02-03T00:00:00Z'));
    expect(customerHtml(readEnquiry(GOOD), null, 'admin@balustrading.co.nz', 'https://www.balustrading.co.nz')).toContain('in touch within a few hours to talk it through and arrange');
    vi.setSystemTime(new Date('2026-12-31T00:00:00Z'));
    expect(customerHtml(readEnquiry(GOOD), null, 'admin@balustrading.co.nz', 'https://www.balustrading.co.nz')).toContain('in touch once we’re back from the holidays on Monday, 11 January 2027 to talk it through');
    expect(customerHtml(readEnquiry(GOOD), null, 'admin@balustrading.co.nz', 'https://www.balustrading.co.nz')).not.toContain('09 828 8858');
  });

  it('shows the customer their design: the picture, what they chose and a link that opens it, and nothing typed into the form', async () => {
    const design = createBarrierDocument({ ...newBarrierDesign('pool'), sides: [{ lengthMm: 5000, turn: 90, gate: { at: 2100, wideMm: 800 } }] });
    const fields = { ...enquiryFields(design.design, 'https://elsewhere.example/'), designChecks: 'For the office', otherNotes: 'Buy now at https://elsewhere.example/' };
    const customerPicture = btoa('\xff\xd8\xff\xe0 a picture');
    const sent = async (more: object) => {
      const { MAILER, emails } = fakeMailer();
      await handleSubmit(post({ ...GOOD, source: 'online-designer', fields, design, ...more }), { MAILER });
      return emails[1];
    };
    const email = await sent({ customerPicture });
    const html = String(email.html);
    expect(email.subject).toBe('We have your pool fence design');
    expect(email.attachments).toEqual([{ filename: 'your-design.jpg', content: customerPicture, type: 'image/jpeg', contentId: 'your-design', disposition: 'inline' }]);
    expect(html).toContain('src="cid:your-design"');
    expect(html).toContain('800 mm wide on side A, with 2100 mm to its left and 2100 mm to its right');
    expect(html).toContain(`https://www.balustrading.co.nz/designer?design=${encodeURIComponent(toQuery(design.design))}`);
    expect(html).not.toMatch(/elsewhere|For the office|\$/);
    // Without a picture, or with something else in its place, the rest still goes.
    for (const other of [undefined, btoa('<svg>'), `/9j/${'A'.repeat(1024 * 1024)}`]) {
      const plain = await sent({ customerPicture: other });
      expect(plain.attachments).toBeUndefined();
      expect(String(plain.html)).not.toContain('<img');
      expect(String(plain.html)).toContain('Open your design');
    }
  });

  it('takes an enquiry whose design it cannot read, without the design', () => {
    expect(readEnquiry({ ...GOOD, design: { format: 1, kind: 'barrier', design: { style: 'nonsense' } } })).toMatchObject({ name: 'Daniel Reeves', design: null });
    expect(readEnquiry(GOOD).design).toBeNull();
  });

  it('still answers success when there is no database, as long as the email went', async () => {
    mockFetch(() => ({ body: { success: true } }));
    const res = await handleSubmit(post(GOOD), { TURNSTILE_SECRET_KEY: 's', MAILER: fakeMailer().MAILER });
    expect(res.status).toBe(200);
    expect((await res.json()).enquiryId).toBeNull();
  });

  it('tells the customer when neither the email nor the copy worked', async () => {
    mockFetch((u) => (/turnstile/.test(u) ? { body: { success: true } } : { status: 500, body: { message: 'nope' } }));
    const { MAILER, emails } = fakeMailer(502);
    const res = await handleSubmit(post(GOOD), { TURNSTILE_SECRET_KEY: 's', MAILER, RESEND_API_KEY: 'r' });
    expect(res.status).toBe(502);
    // The customer isn't told "we have it" when nobody does.
    expect(emails).toHaveLength(1);
  });
});
