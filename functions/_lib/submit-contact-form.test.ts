// @vitest-environment node
/** The quote form handler: Turnstile, the dashboard copy, and the emails. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { handleSubmit } from '../api/submit-contact-form';
import type { D1Database, Env } from './bindings';
import { readEnquiry } from './enquiries';

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

function post(body: unknown, headers: Record<string, string> = {}) {
  return new Request('https://www.balustrading.co.nz/api/submit-contact-form', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });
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

function mockFetch(reply: (url: string, init: RequestInit) => { status?: number; body?: unknown; throw?: string; delay?: Promise<void> }) {
  const calls: { url: string; body: unknown; headers: Record<string, string> }[] = [];
  globalThis.fetch = (async (url: string | URL | Request, init: RequestInit = {}) => {
    const u = String(url);
    const body = init.body ? (typeof init.body === 'string' && init.body.startsWith('{') ? JSON.parse(init.body) : String(init.body)) : null;
    const headers: Record<string, string> = {};
    new Headers(init.headers).forEach((value, key) => {
      headers[key] = value;
    });
    calls.push({ url: u, body, headers });
    const r = reply(u, init);
    if (r.delay) await r.delay;
    if (r.throw) throw new Error(r.throw);
    return new Response(JSON.stringify(r.body ?? {}), { status: r.status || 200, headers: { 'Content-Type': 'application/json' } });
  }) as typeof fetch;
  return calls;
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
    const calls = mockFetch((u) => (/turnstile/.test(u) ? { body: { success: false } } : { body: {} }));
    const res = await handleSubmit(post(GOOD), { TURNSTILE_SECRET_KEY: 's', RESEND_API_KEY: 'r', LEAD_INTAKE_TOKEN: 'lead-test', DB: db });
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe('CAPTCHA verification failed');
    expect(calls).toHaveLength(1);
    expect(writes).toHaveLength(0);
  });

  it('keeps the enquiry, emails the office with the number, and emails the customer', async () => {
    const { db, writes } = fakeDb();
    const put: string[] = [];
    const env: Env = { TURNSTILE_SECRET_KEY: 's', RESEND_API_KEY: 'r', DB: db, FILES_KV: { put: async (key: string) => { put.push(key); } } as never };
    const calls = mockFetch((u) => (/turnstile/.test(u) ? { body: { success: true } } : { body: { id: 'email' } }));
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

    const emails = calls.filter((c) => /resend/.test(c.url)).map((c) => c.body as Record<string, unknown>);
    expect(emails).toHaveLength(2);
    expect(emails[0].to).toEqual(['admin@balustrading.co.nz', 'kevin@balustrading.co.nz']);
    expect(emails[0].reply_to).toBe('daniel@example.com');
    expect(emails[0].subject).toBe(`New Quote Request from Daniel Reeves (${data.enquiryId})`);
    expect(String(emails[0].html)).toContain('Protecting a fall');
    expect(String(emails[0].html)).toContain(`/admin/enquiries?open=${data.enquiryId}`);
    expect((emails[0].attachments as { filename: string }[])[0].filename).toBe('deck photo.jpg');
    expect(emails[1].to).toEqual(['daniel@example.com']);
    expect(String(emails[1].html)).toContain('Thanks, Daniel');
  });

  it('still answers success when there is no database, as long as the email went', async () => {
    mockFetch((u) => (/turnstile/.test(u) ? { body: { success: true } } : { body: { id: 'email' } }));
    const res = await handleSubmit(post(GOOD), { TURNSTILE_SECRET_KEY: 's', RESEND_API_KEY: 'r' });
    expect(res.status).toBe(200);
    expect((await res.json()).enquiryId).toBeNull();
  });

  it('tells the customer when neither the email nor the copy worked', async () => {
    mockFetch((u) => (/turnstile/.test(u) ? { body: { success: true } } : { status: 500, body: { message: 'nope' } }));
    const res = await handleSubmit(post(GOOD), { TURNSTILE_SECRET_KEY: 's', RESEND_API_KEY: 'r' });
    expect(res.status).toBe(502);
  });

  it('posts a website lead and still emails when the CRM is up', async () => {
    const calls = mockFetch((u) => {
      if (/turnstile/.test(u)) return { body: { success: true } };
      if (/\/api\/leads/.test(u)) return { status: 201, body: { id: 'lead-1' } };
      return { body: { id: 'email' } };
    });
    const res = await handleSubmit(
      post({ ...GOOD, page_url: 'https://www.balustrading.co.nz/#contact' }),
      { TURNSTILE_SECRET_KEY: 's', RESEND_API_KEY: 'r', LEAD_INTAKE_TOKEN: 'lead-test' }
    );
    expect(res.status).toBe(200);
    const lead = calls.find((c) => /\/api\/leads$/.test(c.url))!;
    expect(lead.headers['x-lead-token']).toBe('lead-test');
    expect(lead.body).toEqual({
      name: 'Daniel Reeves',
      email: 'daniel@example.com',
      phone: '021 123 4567',
      address: '14 Kauri Road, 0604',
      suburb: 'Titirangi',
      message: GOOD.message,
      product: 'Balustrade',
      source: 'website',
      page_url: 'https://www.balustrading.co.nz/#contact',
    });
    expect(JSON.stringify(lead.body)).not.toContain('lead-test');
    const office = calls.find((c) => /resend/.test(c.url))!;
    expect((office.body as { to: string[] }).to).toEqual(['admin@balustrading.co.nz', 'kevin@balustrading.co.nz']);
  });

  it('names the heat pump cover, and falls back to the Referer when page_url is missing', async () => {
    const calls = mockFetch((u) => {
      if (/turnstile/.test(u)) return { body: { success: true } };
      if (/\/api\/leads/.test(u)) return { status: 201, body: {} };
      return { body: { id: 'email' } };
    });
    const res = await handleSubmit(
      post(
        { ...GOOD, kind: 'heatpump', fields: { ...GOOD.fields, style: 'Asko' }, page_url: 'javascript:alert(1)' },
        { Referer: 'https://www.balustrading.co.nz/heat-pump-covers' }
      ),
      { TURNSTILE_SECRET_KEY: 's', RESEND_API_KEY: 'r', LEAD_INTAKE_TOKEN: 'lead-test', BUSINESS_EMAIL: 'kevin@balustrading.co.nz' }
    );
    expect(res.status).toBe(200);
    const lead = calls.find((c) => /\/api\/leads$/.test(c.url))!;
    expect(lead.body).toMatchObject({ product: 'Heat pump cover (Asko)', source: 'website', page_url: 'https://www.balustrading.co.nz/heat-pump-covers' });
    const office = calls.find((c) => /resend/.test(c.url))!;
    expect((office.body as { to: string[] }).to).toEqual(['kevin@balustrading.co.nz']);
  });

  it('still emails and answers success when the CRM rejects the lead', async () => {
    const errors: unknown[][] = [];
    const spy = vi.spyOn(console, 'error').mockImplementation((...args) => {
      errors.push(args);
    });
    const calls = mockFetch((u) => {
      if (/turnstile/.test(u)) return { body: { success: true } };
      if (/\/api\/leads/.test(u)) return { status: 500, body: { error: 'nope' } };
      return { body: { id: 'email' } };
    });
    const res = await handleSubmit(post(GOOD), { TURNSTILE_SECRET_KEY: 's', RESEND_API_KEY: 'r', LEAD_INTAKE_TOKEN: 'lead-test' });
    expect(res.status).toBe(200);
    expect((await res.json()).success).toBe(true);
    expect(calls.filter((c) => /resend/.test(c.url))).toHaveLength(2);
    expect(errors.some((line) => String(line[0]).includes('CRM lead intake failed') && line[1] === 500)).toBe(true);
    spy.mockRestore();
  });

  it('still emails and answers success when the CRM cannot be reached', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const calls = mockFetch((u) => {
      if (/turnstile/.test(u)) return { body: { success: true } };
      if (/\/api\/leads/.test(u)) return { throw: 'network down' };
      return { body: { id: 'email' } };
    });
    const res = await handleSubmit(post(GOOD), { TURNSTILE_SECRET_KEY: 's', RESEND_API_KEY: 'r', LEAD_INTAKE_TOKEN: 'lead-test' });
    expect(res.status).toBe(200);
    expect(calls.filter((c) => /resend/.test(c.url))).toHaveLength(2);
    expect(spy).toHaveBeenCalledWith('CRM lead intake failed', 'network down');
    spy.mockRestore();
  });

  it('answers success while a hung CRM call is still running, and the email has already gone', async () => {
    let release!: () => void;
    const hung = new Promise<void>((resolve) => {
      release = resolve;
    });
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const calls = mockFetch((u) => {
      if (/turnstile/.test(u)) return { body: { success: true } };
      if (/\/api\/leads/.test(u)) return { delay: hung, status: 500, body: { error: 'late' } };
      return { body: { id: 'email' } };
    });
    const background: Promise<unknown>[] = [];
    const res = await handleSubmit(post(GOOD), { TURNSTILE_SECRET_KEY: 's', RESEND_API_KEY: 'r', LEAD_INTAKE_TOKEN: 'lead-test' }, (promise) => {
      background.push(promise);
    });
    expect(res.status).toBe(200);
    expect(calls.filter((c) => /resend/.test(c.url))).toHaveLength(2);
    expect(calls.some((c) => /\/api\/leads/.test(c.url))).toBe(true);
    expect(background).toHaveLength(1);
    expect(spy).not.toHaveBeenCalled();
    release();
    await background[0];
    expect(spy).toHaveBeenCalledWith('CRM lead intake failed', 500, expect.stringContaining('late'));
    spy.mockRestore();
  });

  it('logs and skips the CRM when the token is not set, and still emails', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const calls = mockFetch((u) => (/turnstile/.test(u) ? { body: { success: true } } : { body: { id: 'email' } }));
    const res = await handleSubmit(post(GOOD), { TURNSTILE_SECRET_KEY: 's', RESEND_API_KEY: 'r' });
    expect(res.status).toBe(200);
    expect(calls.some((c) => /\/api\/leads/.test(c.url))).toBe(false);
    expect(calls.filter((c) => /resend/.test(c.url))).toHaveLength(2);
    expect(spy).toHaveBeenCalledWith('LEAD_INTAKE_TOKEN is not set; the enquiry was not sent to the CRM');
    spy.mockRestore();
  });
});
