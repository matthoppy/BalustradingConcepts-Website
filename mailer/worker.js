/**
 * balustrading-mailer: sends the website's emails.
 *
 * A Cloudflare Pages project can't have a "Send email" binding, and a Worker
 * can. So the quote form's function (functions/_lib/email.ts) hands each email
 * to this Worker over a service binding, and this Worker sends it through
 * Cloudflare Email Service.
 *
 * It has no web address: only Workers and Pages projects on our own Cloudflare
 * account can call it. EMAIL will only send as noreply@balustrading.co.nz
 * (wrangler.toml).
 *
 * The body is the message exactly as env.EMAIL.send() takes it. The answer is
 * 200 with { messageId }, or 502 with { code, error } for the log.
 *
 * Deploy: npx wrangler deploy -c mailer/wrangler.toml
 */
export default {
  async fetch(request, env) {
    try {
      const { messageId } = await env.EMAIL.send(await request.json());
      return Response.json({ messageId });
    } catch (err) {
      return Response.json({ code: err?.code ?? null, error: String(err?.message ?? err) }, { status: 502 });
    }
  },
};
