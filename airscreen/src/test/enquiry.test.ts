import { describe, expect, it } from "vitest";
import { onRequestPost as enquire } from "../../functions/api/enquiry";
import { onRequestPost, parseAnswer } from "../../functions/api/read-label";
import { buildEnquiry, type Contact } from "../lib/enquiry";
import type { Selection } from "../lib/store";

const contact: Contact = { name: "Test", phone: "09", email: "t@example.com", suburb: "Avondale", supply: "Not sure yet", quantity: "1", notes: "Side gate is tight" };

describe("buildEnquiry", () => {
  it("fills the fields the office email shows", () => {
    const picked: Selection = { method: "model", unit: { w: 870, d: 385, h: 775 }, measured: ["d"], model: "Mitsubishi Electric MUZ-AP50VG", design: "Louvre", colour: "Karaka" };
    const e = buildEnquiry(picked, contact, 2);
    expect(e).toMatchObject({ source: "leeside" });
    expect(e.fields).toMatchObject({ style: "Louvre", colour: "Karaka", unitWidth: "870", unitDepth: "385", unitHeight: "775", siteSuburb: "Avondale" });
    expect(e.fields.knownSize).toBe("Size M (HP1100-875L), 1100 mm wide, 500 deep, 875 high");
    expect(e.fields.otherNotes).toContain("MUZ-AP50VG");
    expect(e.message).toContain("Side gate is tight");
  });

  it("still sends when nothing was measured", () => {
    const e = buildEnquiry({ method: "photo", unit: null, measured: [], model: "", design: "Not sure", colour: "Black" }, contact, 1);
    expect(e.fields.knownSize).toBe("To be worked out");
    expect(e.message).toContain("Heat pump size: not given");
  });
});

describe("enquiry", () => {
  const body = { name: "Test", phone: "021", email: "t@example.com", message: "LEESIDE ENQUIRY", company: "" };
  const ask = (payload: unknown, headers: Record<string, string> = { Origin: "https://leeside.example" }) =>
    ({
      url: "https://leeside.example/api/enquiry",
      headers: new Headers(headers),
      text: async () => JSON.stringify(payload),
    }) as unknown as Request;

  it("only answers its own site", async () => {
    expect((await enquire({ request: ask(body, { Origin: "https://elsewhere.example" }), env: { ENQUIRY_LIVE: "1" } })).status).toBe(403);
    expect((await enquire({ request: ask(body, {}), env: { ENQUIRY_LIVE: "1" } })).status).toBe(403);
  });

  it("sends nothing until ENQUIRY_LIVE is on", async () => {
    expect((await enquire({ request: ask(body), env: {} })).status).toBe(503);
  });

  it("drops a filled honeypot without sending", async () => {
    const res = await enquire({ request: ask({ ...body, company: "Spam Co" }), env: { ENQUIRY_LIVE: "1" } });
    expect(res.status).toBe(200);
  });

  it("emails sales through Cloudflare Email Sending", async () => {
    const calls: { url: string; body: Record<string, unknown> }[] = [];
    const original = globalThis.fetch;
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      calls.push({ url: String(input), body: JSON.parse(String(init?.body)) as Record<string, unknown> });
      return new Response(JSON.stringify({ success: true }), { status: 200, headers: { "Content-Type": "application/json" } });
    }) as typeof fetch;
    try {
      const res = await enquire({
        request: ask(body),
        env: { ENQUIRY_LIVE: "1", EMAIL_API_TOKEN: "token", ACCOUNT_ID: "acct" },
      });
      expect(res.status).toBe(200);
      expect(calls).toHaveLength(1);
      expect(calls[0].url).toBe("https://api.cloudflare.com/client/v4/accounts/acct/email/sending/send");
      expect(calls[0].body).toMatchObject({
        to: "sales@leeside.co.nz",
        from: { address: "noreply@leeside.co.nz", name: "Leeside" },
        reply_to: "t@example.com",
        subject: "Leeside enquiry from Test",
      });
    } finally {
      globalThis.fetch = original;
    }
  });
});

describe("read-label", () => {
  const image = "data:image/jpeg;base64,AAAA";
  const ask = (body: unknown, headers: Record<string, string> = { Origin: "https://leeside.example" }) =>
    ({ url: "https://leeside.example/api/read-label", headers: new Headers(headers), text: async () => JSON.stringify(body) }) as unknown as Request;

  it("reads the model out of the usual answer shapes", () => {
    expect(parseAnswer({ choices: [{ message: { content: 'Here: {"brand":"Daikin","model":"RXM50YFVMA"}' } }] })).toEqual({ brand: "Daikin", model: "RXM50YFVMA" });
    expect(parseAnswer({ response: { brand: "", model: "MUZ-AP25VG" } })).toEqual({ brand: "", model: "MUZ-AP25VG" });
    expect(parseAnswer({ response: "I can't read it" })).toEqual({ brand: "", model: "" });
    expect(parseAnswer(null)).toEqual({ brand: "", model: "" });
  });

  it("only answers its own site, and only pictures", async () => {
    const env = { AI: { run: async () => ({ response: '{"brand":"Daikin","model":"RXM50YFVMA"}' }) } };
    expect((await onRequestPost({ request: ask({ image }), env })).status).toBe(200);
    expect((await onRequestPost({ request: ask({ image }, { Origin: "https://elsewhere.example" }), env })).status).toBe(403);
    expect((await onRequestPost({ request: ask({ image }, {}), env })).status).toBe(403);
    expect((await onRequestPost({ request: ask({ image: "https://x.example/a.jpg" }), env })).status).toBe(400);
    expect((await onRequestPost({ request: ask({ image }), env: {} })).status).toBe(503);
  });
});
