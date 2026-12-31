// @vitest-environment node
import { describe, expect, it } from 'vitest';
import worker from './worker.js';

const post = (message) => new Request('https://mailer/', { method: 'POST', body: JSON.stringify(message) });

describe('balustrading-mailer', () => {
  it('sends the message it is given, as it is given', async () => {
    const sent = [];
    const message = { from: 'noreply@balustrading.co.nz', to: 'a@example.com', subject: 'Hi', text: 'Hi' };
    const res = await worker.fetch(post(message), { EMAIL: { send: async (m) => (sent.push(m), { messageId: 'm1' }) } });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ messageId: 'm1' });
    expect(sent).toEqual([message]);
  });

  it('says why when Cloudflare refuses it', async () => {
    const refused = Object.assign(new Error('Daily limit exceeded'), { code: 'E_DAILY_LIMIT_EXCEEDED' });
    const res = await worker.fetch(post({}), { EMAIL: { send: async () => { throw refused; } } });
    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ code: 'E_DAILY_LIMIT_EXCEEDED', error: 'Daily limit exceeded' });
  });
});
