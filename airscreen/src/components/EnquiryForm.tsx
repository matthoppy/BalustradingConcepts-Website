import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { useRef, useState, type FormEvent } from "react";
import { colours } from "../data/covers";
import { isLive, site, turnstileSiteKey } from "../data/site";
import { coverText, sendEnquiry, sizeSource, type Contact } from "../lib/enquiry";
import { dimsText } from "../lib/fit";
import { useStore, type Selection } from "../lib/store";
import { PhotoButton, PhotoList } from "./Photos";

export function EnquiryForm() {
  const store = useStore();
  const { unit, model, design, colour, photos, update } = store;
  const [token, setToken] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const captcha = useRef<TurnstileInstance>(null);
  const useTurnstile = isLive && Boolean(turnstileSiteKey);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const get = (name: keyof Contact) => String(data.get(name) ?? "").trim();
    const contact: Contact = {
      name: get("name"),
      phone: get("phone"),
      email: get("email"),
      suburb: get("suburb"),
      supply: get("supply"),
      quantity: get("quantity"),
      notes: get("notes"),
    };
    const honeypot = String(data.get("company") ?? "").trim();
    setError("");
    if (isLive) {
      if (useTurnstile && !token) return setError("Tick the box above the button first.");
      setSending(true);
      try {
        await sendEnquiry(store, contact, photos, token ?? "", honeypot);
      } catch (err) {
        setSending(false);
        setToken(null);
        captcha.current?.reset();
        return setError(`${err instanceof Error ? err.message : "It didn't send."} Try again, or email ${site.email}.`);
      }
    }
    window.location.assign("/thanks");
  };

  return (
    <form className="enquiry" onSubmit={(e) => void submit(e)}>
      <div className="summary">
        <h3>What you've picked</h3>
        <dl>
          <div>
            <dt>Cover</dt>
            <dd>{unit ? coverText(store) : photos.length ? "We'll work it out from your photo" : "Not sized yet"}</dd>
          </div>
          {(unit || model) && (
            <div>
              <dt>Heat pump</dt>
              <dd>
                {model}
                {unit && (
                  <>
                    <span>{dimsText(unit)}</span>
                    <small>{sizeSource(store)}.</small>
                  </>
                )}
              </dd>
            </div>
          )}
        </dl>
        {!unit && !photos.length && (
          <p>
            <a href="/fit">Size it first</a>, or add a photo and we'll work it out.
          </p>
        )}
        <PhotoList />
        <PhotoButton plain label={photos.length ? "Add another photo" : "Add a photo"} />
      </div>

      <p>We only need your name, phone and email. The rest helps us price it.</p>
      <div className="fields">
        <label className="field">
          <span>Name</span>
          <input name="name" autoComplete="name" required maxLength={120} />
        </label>
        <label className="field">
          <span>Phone</span>
          <input name="phone" type="tel" autoComplete="tel" required maxLength={40} />
        </label>
        <label className="field">
          <span>Email</span>
          <input name="email" type="email" autoComplete="email" required maxLength={160} />
        </label>
        <label className="field">
          <span>Suburb</span>
          <input name="suburb" autoComplete="address-level2" maxLength={120} />
        </label>
        <label className="field">
          <span>Design</span>
          <select value={design} onChange={(e) => update({ design: e.target.value as Selection["design"] })}>
            <option>Louvre</option>
            <option>Slat</option>
            <option>Not sure</option>
          </select>
        </label>
        <label className="field">
          <span>Colour</span>
          <select value={colour} onChange={(e) => update({ colour: e.target.value })}>
            {colours.map((c) => (
              <option key={c.name}>{c.name}</option>
            ))}
            <option>Another colour (tell us below)</option>
          </select>
        </label>
        <label className="field">
          <span>Do you want it installed?</span>
          <select name="supply" defaultValue="Install: not sure yet">
            <option value="Install: not sure yet">Not sure yet</option>
            <option value="Installed (Auckland)">Yes, I'm in Auckland</option>
            <option value="Flat-packed, customer puts it together">No, send it flat-packed</option>
          </select>
        </label>
        <label className="field">
          <span>How many</span>
          <input name="quantity" type="number" inputMode="numeric" min={1} max={99} defaultValue={1} />
        </label>
        <label className="field field-wide">
          <span>Anything else</span>
          <textarea name="notes" rows={4} maxLength={1500} placeholder="Wall brackets, tight access, a deadline…" />
        </label>
        <label className="hp" aria-hidden="true">
          <span>Company</span>
          <input name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {useTurnstile ? (
        <Turnstile ref={captcha} siteKey={turnstileSiteKey} onSuccess={setToken} onExpire={() => setToken(null)} options={{ theme: "light" }} />
      ) : isLive ? null : (
        <p className="preview-note">Preview: this form works, but nothing is sent yet.</p>
      )}
      <div aria-live="polite">{error && <p className="error">{error}</p>}</div>
      <button className="button" disabled={sending}>
        {sending ? "Sending…" : "Send it"}
      </button>
    </form>
  );
}
