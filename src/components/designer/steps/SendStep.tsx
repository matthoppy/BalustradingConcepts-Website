import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { Camera, Check, Download, Link2, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { hasExampleSizes, toQuery, type Design } from "@/data/designer/design";
import { layout } from "@/data/designer/layout";
import { enquiryFields, setOutLines, summaryRows } from "@/data/designer/summary";
import { THANK_YOU_PATH } from "@/pages/ThankYou";
import { fieldClass, Section } from "../controls";
import { openPhoto } from "../picture";

const TURNSTILE_SITE_KEY = "0x4AAAAAADOAJJhmHWvuf7PX";

const FAILED = "That didn't send. Try again, or call us on 09 828 8858. Your design is saved on this device.";

interface Props {
  design: Design;
  /** A JPEG of the design as base64, or null when this device can't make one. */
  picture: (photo?: File | null, extra?: [string, string][]) => Promise<string | null>;
  goTo: (step: number) => void;
}

const SendStep = ({ design: d, picture, goTo }: Props) => {
  const [captcha, setCaptcha] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [photoName, setPhotoName] = useState<string>();
  const [copied, setCopied] = useState(false);
  const turnstile = useRef<TurnstileInstance>(null);
  const navigate = useNavigate();
  const example = hasExampleSizes(d);
  const [photoError, setPhotoError] = useState(false);
  const l = layout(d);
  const link = () => `${window.location.origin}${window.location.pathname}?${toQuery(d)}`;

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    if (!captcha) {
      setError("Wait for the security check above the button to finish, then try again.");
      return;
    }
    const form = new FormData(e.currentTarget);
    const get = (k: string) => String(form.get(k) ?? "").trim();
    setBusy(true);
    setError(undefined);
    const own = { siteAddress: get("siteAddress"), designOffGround: get("offGround"), otherNotes: get("otherNotes") };
    const photo = form.get("photo");
    const fields: Record<string, string> = { ...enquiryFields(d, link(), example ? "Example sizes, not changed by the customer" : "Typed by the customer"), ...own };
    const rows = summaryRows(d).map(([k, v]) => `${k}: ${v}`);
    const message = ["ONLINE DESIGNER", `Name: ${get("name")}`, `Phone: ${get("phone")}`, `Email: ${get("email")}`, "", fields.designFor, ...rows, "", ...setOutLines(d), fields.designSizes, "", `Site address: ${own.siteAddress || "Not given"}`, ...(own.designOffGround ? [`Height off the ground: ${own.designOffGround}`] : []), `Notes: ${own.otherNotes || "None"}`, "", `Open the design: ${fields.designLink}`].join("\n");
    try {
      const content = await picture(photo instanceof File && photo.size ? photo : null, own.designOffGround ? [["Off ground", own.designOffGround]] : []);
      const response = await fetch("/api/submit-contact-form", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: get("name"),
          phone: get("phone"),
          email: get("email"),
          message,
          captchaToken: captcha,
          kind: "balustrade",
          source: "online-designer",
          photo: content ? { filename: "design.jpg", type: "image/jpeg", content } : undefined,
          fields,
        }),
      });
      if (!response.ok) throw new Error("not sent");
      navigate(THANK_YOU_PATH);
    } catch {
      setError(FAILED);
      setBusy(false);
      setCaptcha(null);
      turnstile.current?.reset();
    }
  };

  const pickPhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const file = input.files?.[0];
    const bad = !!file && !(await openPhoto(file));
    if (bad) input.value = "";
    setPhotoError(bad);
    setPhotoName(bad ? undefined : file?.name);
  };

  const savePicture = async () => {
    const content = await picture();
    if (!content) return;
    const a = document.createElement("a");
    a.href = `data:image/jpeg;base64,${content}`;
    a.download = `my-${d.project === "pool" ? "pool-fence" : "balustrade"}.jpg`;
    a.click();
  };
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt("Copy this link", link());
    }
  };

  const tool = "inline-flex min-h-[44px] items-center gap-2 border border-border px-3.5 text-sm font-semibold hover:border-primary hover:text-primary";
  return (
    <>
      <Section title="Your design">
        {example && (
          <p className="mb-3 border-l-4 border-primary bg-primary/5 px-3 py-2 text-sm">
            These are still our example sizes.{" "}
            <button type="button" className="font-semibold text-primary underline" onClick={() => goTo(1)}>
              Put yours in
            </button>
            , or send it as it is and we'll sort out sizes with you.
          </p>
        )}
        {l.missMm ? (
          <p className="mb-3 border-l-4 border-destructive bg-destructive/5 px-3 py-2 text-sm">
            This doesn't join up. There's a gap of {Math.round(l.missMm)} mm between the last side and side A.{" "}
            <button type="button" className="font-semibold text-primary underline" onClick={() => goTo(1)}>
              Check the lengths
            </button>
          </p>
        ) : null}
        <dl className="divide-y divide-border border-y border-border text-sm">
          {summaryRows(d).map(([k, v]) => (
            <div key={k} className="flex gap-3 py-2">
              <dt className="w-24 shrink-0 text-muted-foreground">{k}</dt>
              <dd className="min-w-0 font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className={tool} onClick={savePicture}>
            <Download className="h-4 w-4" aria-hidden="true" /> Save a picture
          </button>
          <button type="button" className={tool} onClick={copyLink} aria-live="polite">
            {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Link2 className="h-4 w-4" aria-hidden="true" />} {copied ? "Link copied" : "Copy the link"}
          </button>
        </div>
      </Section>

      <Section title="Send it to us for a price" hint="We'll look it over and get back to you, usually within one business day. We measure on site before anything is made.">
        <form id="send-form" onSubmit={submit} className="scroll-mt-4 space-y-3">
          <Field name="name" label="Name" required autoComplete="name" />
          <Field name="phone" label="Phone" required type="tel" autoComplete="tel" />
          <Field name="email" label="Email" required type="email" autoComplete="email" />
          <Field name="siteAddress" label="Site address" autoComplete="street-address" />
          {d.project === "balustrade" && (
            <div>
              <label htmlFor="ds-off-ground" className="mb-1 block text-sm font-semibold">
                How high is the deck off the ground? <span className="font-normal text-muted-foreground">(optional)</span>
              </label>
              <select id="ds-off-ground" name="offGround" defaultValue="" className={fieldClass}>
                <option value="">Not sure</option>
                <option>Under 1 m</option>
                <option>1 m to 3 m</option>
                <option>Over 3 m</option>
              </select>
            </div>
          )}
          <div>
            <span className="mb-1 block text-sm font-semibold">
              A photo of where it's going <span className="font-normal text-muted-foreground">(optional, but it helps)</span>
            </span>
            <label className={`${tool} w-full cursor-pointer bg-white focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/30`}>
              <Camera className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="min-w-0 truncate">{photoName ?? "Add a photo"}</span>
              <input type="file" name="photo" accept="image/*" className="sr-only" onChange={pickPhoto} />
            </label>
            {photoError && (
              <p role="alert" className="mt-1.5 text-sm font-medium text-destructive">
                We couldn't open that photo here. Try a JPG or a screenshot of it, or email it to us after.
              </p>
            )}
          </div>
          <div>
            <label htmlFor="ds-notes" className="mb-1 block text-sm font-semibold">
              Anything else? <span className="font-normal text-muted-foreground">(optional)</span>
            </label>
            <textarea id="ds-notes" name="otherNotes" rows={3} className={fieldClass} placeholder="When you need it, how we get to the site, anything odd about it" />
          </div>
          <Turnstile ref={turnstile} siteKey={TURNSTILE_SITE_KEY} onSuccess={setCaptcha} onExpire={() => setCaptcha(null)} onError={() => setCaptcha(null)} options={{ size: "flexible" }} />
          {error && (
            <p role="alert" className="border-l-4 border-destructive bg-destructive/5 px-3 py-2 text-sm font-medium">
              {error}
            </p>
          )}
          <Button type="submit" size="lg" className="h-12 w-full text-base" disabled={busy}>
            {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />} {busy ? "Sending" : "Send my design"}
          </Button>
          <p className="text-sm text-muted-foreground">
            Rather talk? Call{" "}
            <a href="tel:+6498288858" className="font-semibold text-primary">
              09 828 8858
            </a>
            , Monday to Friday, 7:00 AM to 2:30 PM.
          </p>
        </form>
      </Section>
    </>
  );
};

const Field = ({ name, label, required, type = "text", autoComplete }: { name: string; label: string; required?: boolean; type?: string; autoComplete: string }) => (
  <div>
    <label htmlFor={`ds-${name}`} className="mb-1 block text-sm font-semibold">
      {label} {!required && <span className="font-normal text-muted-foreground">(optional)</span>}
    </label>
    <input id={`ds-${name}`} name={name} type={type} required={required} autoComplete={autoComplete} className={fieldClass} />
  </div>
);

export default SendStep;
