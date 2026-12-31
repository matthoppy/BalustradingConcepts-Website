/**
 * POST /api/submit-contact-form — the quote forms' enquiry handler.
 *
 * The home page form, the "Request a quote" modal and the heat pump cover
 * form all post here. The function verifies the Turnstile token, keeps the
 * enquiry for the admin dashboard (D1, with the photo in the file store),
 * then emails the office and the customer. A design from the online
 * designer goes to the Portal before the emails, and all of that happens
 * once the customer has their answer, so the office's email can say which job it is.
 *
 * Received means kept or emailed. The dashboard copy never blocks the email
 * and the email never blocks the dashboard copy; only when neither happened
 * does the customer hear "something went wrong".
 *
 * Secrets (Pages project → Settings → Variables and Secrets):
 *   TURNSTILE_SECRET_KEY  required in production; skipped if unset (local dev)
 *   BUSINESS_EMAIL        optional, defaults to admin@balustrading.co.nz
 *   FROM_EMAIL            optional, defaults to Balustrading Concepts NZ <noreply@balustrading.co.nz>
 *   PORTAL_TOKEN          optional, sends online designs to the Portal (functions/_lib/portal.ts)
 *   RESEND_API_KEY        optional spare, tried only if Cloudflare doesn't take an email
 * Bindings: MAILER (the balustrading-mailer Worker, functions/_lib/email.ts) to email;
 * DB (D1), FILES (R2) or FILES_KV (KV) — see functions/_lib/admin.ts.
 */

import type { Env, PagesContext } from '../_lib/bindings';
import { canEmail, sendEmail } from '../_lib/email';
import { businessHtml, businessSubject, customerHtml, customerSubject, markEmailed, persistEnquiry, readEnquiry, PICTURE_ID } from '../_lib/enquiries';
import { portalNews, sendNewDesign, type PortalNews } from '../_lib/portal';
import { setting } from '../_lib/util';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const jsonResponse = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...corsHeaders } });

export const onRequestOptions = async () => new Response(null, { headers: corsHeaders });

async function verifyTurnstile(token: string, secret: string): Promise<boolean> {
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `secret=${encodeURIComponent(secret)}&response=${encodeURIComponent(token)}`,
  });
  const data = (await res.json().catch(() => ({ success: false }))) as { success?: boolean };
  return !!data.success;
}

/** `later` keeps the function going for work the customer doesn't wait on. */
export async function handleSubmit(request: Request, env: Env, later: PagesContext['waitUntil'] = () => {}): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse(400, { error: 'Invalid JSON body' });
  }
  const q = readEnquiry(body);
  if (!q.name || !q.phone || !q.email || !q.message || !q.captchaToken) {
    return jsonResponse(400, { error: 'Missing required fields' });
  }

  if (env.TURNSTILE_SECRET_KEY) {
    let ok = false;
    try {
      ok = await verifyTurnstile(q.captchaToken, env.TURNSTILE_SECRET_KEY);
    } catch (err) {
      console.error('Turnstile verification failed', String(err));
    }
    if (!ok) return jsonResponse(400, { error: 'CAPTCHA verification failed' });
  }

  const businessEmail = setting(env as Record<string, unknown>, 'BUSINESS_EMAIL', 'admin@balustrading.co.nz');
  const fromEmail = setting(env as Record<string, unknown>, 'FROM_EMAIL', 'Balustrading Concepts NZ <noreply@balustrading.co.nz>');
  const adminOrigin = setting(env as Record<string, unknown>, 'ADMIN_ORIGIN', 'https://www.balustrading.co.nz');

  // The dashboard copy first, so the email can carry the enquiry number.
  const enquiryId = await persistEnquiry(env, q);

  /** The office's email, then the customer's. True once the office's has gone. */
  const sendEmails = async (portal: PortalNews | null): Promise<boolean> => {
    if (!canEmail(env)) {
      console.error('No MAILER binding on this deployment; the enquiry was not emailed');
      return false;
    }
    const attachments = q.photo && !q.photo.tooBig ? [{ filename: q.photo.name, content: q.photo.data, type: q.photo.type }] : [];
    const emailed = await sendEmail(env, {
      from: fromEmail,
      to: businessEmail,
      replyTo: q.email,
      subject: businessSubject(q, enquiryId, portal),
      html: businessHtml(q, enquiryId, enquiryId ? `${adminOrigin}/admin/enquiries?open=${enquiryId}` : null, portal),
      attachments: attachments.length ? attachments : undefined,
    });
    if (!emailed) return false;
    await sendEmail(env, {
      from: fromEmail,
      to: q.email,
      replyTo: businessEmail,
      subject: customerSubject(q, enquiryId),
      html: customerHtml(q, enquiryId, businessEmail, adminOrigin),
      attachments: q.design && q.customerPicture ? [{ filename: 'your-design.jpg', content: q.customerPicture, type: 'image/jpeg', contentId: PICTURE_ID }] : undefined,
    });
    if (enquiryId) await markEmailed(env, enquiryId);
    return true;
  };

  // A design goes to the Portal first, so the office gets one email with the job in it.
  // The enquiry is already kept, so the customer has their answer without waiting for either.
  const sending = enquiryId ? sendNewDesign(env, enquiryId, q) : null;
  if (sending) {
    later(sending);
    later(portalNews(sending).then(sendEmails));
  } else if (!(await sendEmails(null)) && !enquiryId) {
    return jsonResponse(502, { error: 'Failed to send email' });
  }
  return jsonResponse(200, { success: true, enquiryId, message: 'Form submitted successfully' });
}

export const onRequestPost = async (context: PagesContext<Env>) => handleSubmit(context.request, context.env, (work) => context.waitUntil(work));
