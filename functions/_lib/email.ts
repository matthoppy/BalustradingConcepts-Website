/**
 * Sending email. It goes out through Cloudflare Email Service, by way of the
 * balustrading-mailer Worker (mailer/), because a Pages project can't hold a
 * "Send email" binding itself. Resend is the spare: it is only tried if
 * Cloudflare doesn't take the message, and only while RESEND_API_KEY is set.
 */

import type { Env } from './bindings';

export interface Email {
  /** "Name <address>", or the address alone. */
  from: string;
  to: string;
  replyTo?: string;
  subject: string;
  html: string;
  /** `content` is base64. One with a `contentId` is shown in the email, where the html has `src="cid:<contentId>"`. */
  attachments?: { filename: string; content: string; type: string; contentId?: string }[];
}

const ADDRESS = /^[^\s@<>,;:"]+@[^\s@<>,;:"]+\.[^\s@<>,;:"]+$/;

/** Whether this deployment can send email at all. */
export const canEmail = (env: Env): boolean => Boolean(env.MAILER || env.RESEND_API_KEY);

/** The plain text half of the email, for inboxes and spam filters that want one. */
export function htmlToText(html: string): string {
  return html
    .replace(/<a\s[^>]*href="(https?:[^"]*)"[^>]*>(.*?)<\/a>/gis, '$2 ($1)')
    .replace(/<\/(?:p|div|h[1-6]|tr|table|li)>|<br\s*\/?>/gi, '\n')
    .replace(/<\/t[dh]>/gi, '  ')
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/[ \t]+/g, ' ')
    .replace(/ ?\n[ \n]*/g, '\n')
    .trim();
}

function sender(from: string): string | { name: string; email: string } {
  const named = /^\s*(.+?)\s*<([^<>]+)>\s*$/.exec(from);
  return named ? { name: named[1], email: named[2] } : from;
}

async function viaCloudflare(mailer: NonNullable<Env['MAILER']>, email: Email): Promise<boolean> {
  try {
    const res = await mailer.fetch('https://mailer/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: sender(email.from),
        to: email.to,
        replyTo: email.replyTo,
        subject: email.subject,
        html: email.html,
        text: htmlToText(email.html),
        attachments: email.attachments?.map((file) => ({
          ...file,
          type: /^[\w.+-]+\/[\w.+-]+$/.test(file.type) ? file.type : 'application/octet-stream',
          disposition: file.contentId ? 'inline' : 'attachment',
        })),
      }),
    });
    if (res.ok) return true;
    console.error('Cloudflare did not send the message', res.status, await res.text().catch(() => ''));
  } catch (err) {
    console.error('The mailer could not be reached', String(err));
  }
  return false;
}

async function viaResend(key: string, email: Email): Promise<boolean> {
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        from: email.from,
        to: [email.to],
        reply_to: email.replyTo,
        subject: email.subject,
        html: email.html,
        attachments: email.attachments?.map(({ filename, content, contentId }) => ({ filename, content, content_id: contentId })),
      }),
    });
    if (res.ok) return true;
    console.error('Resend rejected the message', res.status, await res.text().catch(() => ''));
  } catch (err) {
    console.error('Resend could not be reached', String(err));
  }
  return false;
}

/** True once one of them has taken the message. */
export async function sendEmail(env: Env, email: Email): Promise<boolean> {
  // A reply address with a typo in it would have the whole message refused. The office still reads it in the email.
  const message = { ...email, replyTo: email.replyTo && ADDRESS.test(email.replyTo) ? email.replyTo : undefined };
  if (env.MAILER && (await viaCloudflare(env.MAILER, message))) return true;
  return env.RESEND_API_KEY ? viaResend(env.RESEND_API_KEY, message) : false;
}
