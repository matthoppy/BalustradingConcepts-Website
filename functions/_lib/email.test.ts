// @vitest-environment node
/** Emails go through Cloudflare, and through Resend only when Cloudflare didn't take one. */
import { afterEach, describe, expect, it } from 'vitest';
import type { Env } from './bindings';
import { canEmail, htmlToText, sendEmail, type Email } from './email';

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

const EMAIL: Email = {
  from: 'Balustrading Concepts NZ <noreply@balustrading.co.nz>',
  to: 'admin@balustrading.co.nz',
  replyTo: 'daniel@example.com',
  subject: 'New Quote Request',
  html: '<p>Hello &amp; thanks</p>',
  attachments: [{ filename: 'deck.jpg', content: 'aGk=', type: 'image/jpeg' }],
};

/** A mailer that answers `status`, or can't be reached, and a Resend that takes everything. */
function set(status: number | Error, extra: Partial<Env> = {}) {
  const cloudflare: Record<string, unknown>[] = [];
  const resend: Record<string, unknown>[] = [];
  const env: Env = {
    MAILER: {
      fetch: async (_url, init) => {
        cloudflare.push(JSON.parse(String(init?.body)));
        if (status instanceof Error) throw status;
        return new Response('{}', { status });
      },
    },
    ...extra,
  };
  globalThis.fetch = (async (_url: string, init: RequestInit) => {
    resend.push(JSON.parse(String(init.body)));
    return new Response('{}');
  }) as typeof fetch;
  return { env, cloudflare, resend };
}

describe('sendEmail', () => {
  it('sends through Cloudflare, in its shape, with a plain text half', async () => {
    const { env, cloudflare, resend } = set(200, { RESEND_API_KEY: 'r' });
    expect(await sendEmail(env, EMAIL)).toBe(true);
    expect(resend).toHaveLength(0);
    expect(cloudflare).toEqual([
      {
        from: { name: 'Balustrading Concepts NZ', email: 'noreply@balustrading.co.nz' },
        to: 'admin@balustrading.co.nz',
        replyTo: 'daniel@example.com',
        subject: 'New Quote Request',
        html: '<p>Hello &amp; thanks</p>',
        text: 'Hello & thanks',
        attachments: [{ filename: 'deck.jpg', content: 'aGk=', type: 'image/jpeg', disposition: 'attachment' }],
      },
    ]);
  });

  it.each([['refuses it', 502], ['cannot be reached', new Error('gone')]])('tries Resend when Cloudflare %s', async (_what, answer) => {
    const { env, resend } = set(answer as number | Error, { RESEND_API_KEY: 'r' });
    expect(await sendEmail(env, EMAIL)).toBe(true);
    expect(resend).toEqual([
      {
        from: EMAIL.from,
        to: [EMAIL.to],
        reply_to: EMAIL.replyTo,
        subject: EMAIL.subject,
        html: EMAIL.html,
        attachments: [{ filename: 'deck.jpg', content: 'aGk=' }],
      },
    ]);
  });

  it('says it did not go when Cloudflare refuses it and there is no spare', async () => {
    const { env, resend } = set(502);
    expect(await sendEmail(env, EMAIL)).toBe(false);
    expect(resend).toHaveLength(0);
  });

  it('still emails the office when the customer mistyped their address or the photo has no proper type', async () => {
    const { env, cloudflare } = set(200);
    await sendEmail(env, { ...EMAIL, replyTo: 'daniel@example', attachments: [{ filename: 'x', content: 'aGk=', type: 'photo' }] });
    expect(cloudflare[0]).not.toHaveProperty('replyTo');
    expect(cloudflare[0].attachments).toMatchObject([{ type: 'application/octet-stream' }]);
  });
});

it('needs the mailer or a Resend key to email', () => {
  expect(canEmail({})).toBe(false);
  expect(canEmail({ RESEND_API_KEY: 'r' })).toBe(true);
  expect(canEmail(set(200).env)).toBe(true);
});

it('keeps web addresses in the plain text half', () => {
  expect(htmlToText('<table><tr><td>Name</td><td>Dan</td></tr></table><p><a href="https://x.nz/a?b=1&amp;c=2" style="x">Open it</a> or <a href="tel:+64">call</a></p>')).toBe(
    'Name Dan\nOpen it (https://x.nz/a?b=1&c=2) or call'
  );
});
