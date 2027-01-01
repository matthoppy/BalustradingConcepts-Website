/**
 * POST /api/enquiry: emails a Leeside enquiry to sales.
 *
 * Pages Functions cannot use a send_email binding, so this calls Cloudflare
 * Email Sending's REST API. Nothing is sent unless ENQUIRY_LIVE=1.
 *
 * Secrets / vars (Pages project `airscreen`):
 * - ENQUIRY_LIVE=1 when the form should actually send
 * - EMAIL_API_TOKEN: API token with Email Sending permission
 * - CLOUDFLARE_ACCOUNT_ID: optional if ACCOUNT_ID is set in wrangler.toml
 * - TURNSTILE_SECRET_KEY: optional; when set, the Turnstile token is checked
 */

interface Env {
  ENQUIRY_LIVE?: string;
  EMAIL_API_TOKEN?: string;
  CLOUDFLARE_ACCOUNT_ID?: string;
  ACCOUNT_ID?: string;
  TURNSTILE_SECRET_KEY?: string;
}

const TO = "sales@leeside.co.nz";
const FROM = { address: "noreply@leeside.co.nz", name: "Leeside" };
const MAX_BODY = 3_500_000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

const clip = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

async function turnstileOk(secret: string, token: string, ip: string | null): Promise<boolean> {
  const body = new URLSearchParams({ secret, response: token });
  if (ip) body.set("remoteip", ip);
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
  const data = (await res.json().catch(() => ({}))) as { success?: boolean };
  return data.success === true;
}

export const onRequestPost = async ({ request, env }: { request: Request; env: Env }): Promise<Response> => {
  const origin = request.headers.get("Origin");
  if (!origin || new URL(origin).host !== new URL(request.url).host) return json(403, { error: "Not allowed" });

  if (env.ENQUIRY_LIVE !== "1") return json(503, { error: "This preview does not send enquiries yet." });

  const raw = await request.text();
  if (raw.length > MAX_BODY) return json(413, { error: "That enquiry is too big to send." });

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return json(400, { error: "Invalid JSON" });
  }

  // Hidden field: bots fill it, people never see it. Pretend it sent.
  if (clip(payload.company, 200)) return json(200, { ok: true });

  const name = clip(payload.name, 120);
  const phone = clip(payload.phone, 40);
  const email = clip(payload.email, 160);
  const message = clip(payload.message, 8000);
  if (!name || !phone || !email || !EMAIL_RE.test(email) || !message) return json(400, { error: "Please fill in your name, phone and email." });

  if (env.TURNSTILE_SECRET_KEY) {
    const token = clip(payload.captchaToken, 4000);
    if (!token) return json(400, { error: "Tick the box above the button first." });
    const ip = request.headers.get("CF-Connecting-IP");
    if (!(await turnstileOk(env.TURNSTILE_SECRET_KEY, token, ip))) return json(400, { error: "The spam check failed. Try again." });
  }

  const accountId = env.CLOUDFLARE_ACCOUNT_ID || env.ACCOUNT_ID;
  if (!env.EMAIL_API_TOKEN || !accountId) return json(503, { error: "Email is not set up yet." });

  const photo = payload.photo as { filename?: unknown; type?: unknown; content?: unknown } | null;
  const attachments =
    photo && typeof photo.content === "string" && photo.content.length > 0 && photo.content.length < 3_200_000
      ? [
          {
            content: photo.content,
            filename: clip(photo.filename, 80) || "heat-pump-photos.jpg",
            type: clip(photo.type, 40) || "image/jpeg",
            disposition: "attachment" as const,
          },
        ]
      : undefined;

  try {
    const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/email/sending/send`, {
      method: "POST",
      headers: { Authorization: `Bearer ${env.EMAIL_API_TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        to: TO,
        from: FROM,
        reply_to: email,
        subject: `Leeside enquiry from ${name}`,
        text: message,
        attachments,
      }),
    });
    const data = (await res.json().catch(() => ({}))) as { success?: boolean };
    if (!res.ok || data.success === false) {
      console.error("Enquiry email failed", res.status);
      return json(502, { error: "It didn't send." });
    }
    return json(200, { ok: true });
  } catch (err) {
    console.error("Enquiry email failed", String(err));
    return json(502, { error: "It didn't send." });
  }
};
