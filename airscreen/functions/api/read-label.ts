/**
 * POST /api/read-label: reads the brand and model number off a photo of a heat
 * pump's label. The page looks the model up and asks the visitor to confirm it,
 * so a wrong or empty answer costs nothing. The photo is not kept.
 *
 * Binding: AI (Workers AI), set in wrangler.toml. Without it the page falls
 * back to "send us the photo and we'll read it".
 */

interface Env {
  AI?: { run: (model: string, input: unknown) => Promise<unknown> };
}

const MODEL = "@cf/qwen/qwen3.8-27b";
const MAX_BODY = 2_500_000;

const PROMPT = `This photo should show the rating label of a heat pump or air conditioner outdoor unit.
Reply with JSON only: {"brand": string, "model": string}.
"model" is the model number exactly as printed, for example MUZ-AP50VG or RXM35YFVMA. It is not the serial number, refrigerant, or a voltage.
If you cannot read a model number clearly, use an empty string. Do not guess.`;

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

/** Models answer in a few shapes, sometimes with the JSON wrapped in words. */
export function parseAnswer(answer: unknown): { brand: string; model: string } {
  const a = answer as { response?: unknown; choices?: { message?: { content?: unknown } }[] };
  const raw = a?.choices?.[0]?.message?.content ?? a?.response ?? "";
  let found: Record<string, unknown> = {};
  if (raw && typeof raw === "object") {
    found = raw as Record<string, unknown>;
  } else {
    const match = /\{[^{}]*\}/.exec(String(raw));
    try {
      if (match) found = JSON.parse(match[0]) as Record<string, unknown>;
    } catch {
      // Not JSON: treated as unreadable.
    }
  }
  const clean = (v: unknown) =>
    typeof v === "string"
      ? v
          .replace(/[^\w\s./-]/g, "")
          .trim()
          .slice(0, 40)
      : "";
  return { brand: clean(found.brand), model: clean(found.model) };
}

export const onRequestPost = async ({ request, env }: { request: Request; env: Env }): Promise<Response> => {
  // Only this site's own pages: reading a photo uses the account's AI allowance.
  const origin = request.headers.get("Origin");
  if (!origin || new URL(origin).host !== new URL(request.url).host) return json(403, { error: "Not allowed" });
  if (!env.AI) return json(503, { error: "Label reading is off" });

  const body = await request.text();
  if (body.length > MAX_BODY) return json(413, { error: "Photo too big" });
  let image: unknown;
  try {
    image = (JSON.parse(body) as { image?: unknown }).image;
  } catch {
    return json(400, { error: "Invalid JSON" });
  }
  if (typeof image !== "string" || !/^data:image\/(jpeg|png|webp);base64,/.test(image)) return json(400, { error: "No photo" });

  try {
    const answer = await env.AI.run(MODEL, {
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: PROMPT },
            { type: "image_url", image_url: { url: image } },
          ],
        },
      ],
      max_completion_tokens: 1500,
      temperature: 0,
      reasoning_effort: "low",
      chat_template_kwargs: { enable_thinking: false },
    });
    return json(200, parseAnswer(answer));
  } catch (err) {
    console.error("Label reading failed", String(err));
    return json(502, { error: "Couldn't read it" });
  }
};
