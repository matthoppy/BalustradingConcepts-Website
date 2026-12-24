import { describe, expect, it } from "vitest";
import { onRequestPost, parseAnswer } from "../../functions/api/read-label";
import { buildEnquiry, type Contact } from "../lib/enquiry";
import type { Selection } from "../lib/store";

const contact: Contact = { name: "Test", phone: "09", email: "t@example.com", suburb: "Avondale", supply: "Not sure yet", quantity: "1", notes: "Side gate is tight" };

describe("buildEnquiry", () => {
  it("fills the fields the office dashboard shows", () => {
    const picked: Selection = { method: "model", unit: { w: 870, d: 385, h: 775 }, measured: ["d"], model: "Mitsubishi Electric MUZ-AP50VG", design: "Louvre", colour: "Karaka" };
    const e = buildEnquiry(picked, contact, 2);
    expect(e).toMatchObject({ kind: "heatpump", source: "airscreen" });
    expect(e.fields).toMatchObject({ style: "Louvre", colour: "Karaka", unitWidth: "870", unitDepth: "385", unitHeight: "775", siteSuburb: "Avondale" });
    expect(e.fields.knownSize).toBe("Regular 875 (HP1100-875L), 1100 mm wide, 500 deep, 875 high");
    expect(e.fields.otherNotes).toContain("MUZ-AP50VG");
    expect(e.message).toContain("Side gate is tight");
  });

  it("still sends when nothing was measured", () => {
    const e = buildEnquiry({ method: "photo", unit: null, measured: [], model: "", design: "Not sure", colour: "Black" }, contact, 1);
    expect(e.fields.knownSize).toBe("To be worked out");
    expect(e.message).toContain("Heat pump size: not given");
  });
});

describe("read-label", () => {
  const image = "data:image/jpeg;base64,AAAA";
  const ask = (body: unknown, headers: Record<string, string> = { Origin: "https://airscreen.example" }) =>
    ({ url: "https://airscreen.example/api/read-label", headers: new Headers(headers), text: async () => JSON.stringify(body) }) as unknown as Request;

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
