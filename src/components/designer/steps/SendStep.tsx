import { createBarrierDocument, hasExampleSizes, layout, summaryRows, toQuery, type BarrierDesign } from '@/barriers';
import { Turnstile, type TurnstileInstance } from '@marsidev/react-turnstile';
import { Camera, Check, Download, Link2, Loader2, X } from 'lucide-react';
import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { replyTime } from '@/content/holidayNotice';
import { THANK_YOU_PATH } from '@/pages/ThankYou';
import { fieldClass, Section } from '../controls';
import { enquiryFields, enquiryMessage } from '../enquiry';
import { onOneSheet, openPhoto } from '../photos';

const TURNSTILE_SITE_KEY = '0x4AAAAAADOAJJhmHWvuf7PX';
const FAILED = 'That didn’t send. Try again, or call us on 09 828 8858. Your design is saved on this device.';
const MAX_PHOTOS = 3;

interface Props {
  design: BarrierDesign;
  /** A JPEG of the design as base64, or null when this device can't make one. */
  picture: (extra?: [string, string][]) => Promise<string | null>;
  /** A smaller one with no words, the same way, for the customer's own email. */
  customerPicture: () => Promise<string | null>;
  goTo: (step: number) => void;
}

const OFF_GROUND = ['Under 1 m', '1 m to 3 m', 'Over 3 m'];

const SendStep = ({ design: d, picture, customerPicture, goTo }: Props) => {
  const [token, setToken] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [photos, setPhotos] = useState<HTMLImageElement[]>([]);
  const [photoError, setPhotoError] = useState(false);
  const [copied, setCopied] = useState(false);
  const turnstile = useRef<TurnstileInstance>(null);
  const navigate = useNavigate();
  const example = hasExampleSizes(d);
  const l = layout(d);
  const link = () => `${window.location.origin}${window.location.pathname}?design=${encodeURIComponent(toQuery(d))}`;

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    if (!token) {
      setError('Wait for the security check above the button to finish, then try again.');
      return;
    }
    const form = new FormData(e.currentTarget);
    const get = (k: string) => String(form.get(k) ?? '').trim();
    setBusy(true);
    setError(undefined);
    const own = { siteAddress: get('siteAddress'), designOffGround: get('offGround'), otherNotes: get('notes') };
    const contact = { name: get('name'), phone: get('phone'), email: get('email') };
    const fields = { ...enquiryFields(d, link()), ...own };
    try {
      const drawing = await picture(own.designOffGround ? [['Drop', own.designOffGround]] : []);
      const content = await onOneSheet(drawing, photos);
      const response = await fetch('/api/submit-contact-form', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...contact,
          message: enquiryMessage(contact, fields),
          captchaToken: token,
          kind: d.project === 'boundary' ? 'fencing' : 'balustrade',
          source: 'online-designer',
          photo: content ? { filename: 'design.jpg', type: 'image/jpeg', content } : undefined,
          fields,
          design: createBarrierDocument(d),
          customerPicture: (await customerPicture()) ?? undefined,
        }),
      });
      if (!response.ok) throw new Error('not sent');
      navigate(THANK_YOU_PATH);
    } catch {
      setError(FAILED);
      setBusy(false);
      // The check only counts once, so a second try needs a new one.
      setToken(null);
      turnstile.current?.reset();
    }
  };

  const pickPhotos = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const files = [...(input.files ?? [])];
    const read = await Promise.all(files.map(openPhoto));
    const good = read.filter((p) => p !== null);
    setPhotoError(good.length < files.length);
    setPhotos((have) => [...have, ...good].slice(0, MAX_PHOTOS));
    input.value = '';
  };

  const savePicture = async () => {
    const content = await picture();
    if (!content) return;
    const a = document.createElement('a');
    a.href = `data:image/jpeg;base64,${content}`;
    a.download = `my-${d.project === 'balustrade' ? 'balustrade' : `${d.project}-fence`}.jpg`;
    a.click();
  };
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt('Copy this link', link());
    }
  };

  const tool = 'inline-flex min-h-[44px] items-center gap-2 border border-border px-3.5 text-sm font-semibold hover:border-primary hover:text-primary';
  return (
    <>
      <Section title="Your design">
        {example && (
          <p className="mb-3 border-l-4 border-primary bg-primary/5 px-3 py-2 text-sm">
            These are still our example sizes.{' '}
            <button type="button" className="font-semibold text-primary underline" onClick={() => goTo(1)}>
              Put yours in
            </button>
            , or send it as it is and we’ll sort out sizes with you.
          </p>
        )}
        {l.missMm ? (
          <p className="mb-3 border-l-4 border-destructive bg-destructive/5 px-3 py-2 text-sm">
            This doesn’t join up. There’s a gap of {Math.round(l.missMm)} mm between the last side and side A.{' '}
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
            {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Link2 className="h-4 w-4" aria-hidden="true" />} {copied ? 'Link copied' : 'Copy the link'}
          </button>
        </div>
      </Section>

      <Section title="Send it to us for a price" hint={`We’ll look it over and get back to you ${replyTime()}. We measure on site before anything is made.`}>
        <form id="send-form" onSubmit={submit} className="scroll-mt-4 space-y-3">
          <Field name="name" label="Name" required autoComplete="name" />
          <Field name="phone" label="Phone" required type="tel" autoComplete="tel" />
          <Field name="email" label="Email" required type="email" autoComplete="email" />
          <Field name="siteAddress" label="Site address" autoComplete="street-address" />
          {/* The steps already say how far down it is. */}
          {d.project === 'balustrade' && !d.stairStart && !d.stairEnd && (
            <div>
              <label htmlFor="ds-off-ground" className="mb-1 block text-sm font-semibold">
                How far is the drop to the ground? <span className="font-normal text-muted-foreground">(optional)</span>
              </label>
              <select id="ds-off-ground" name="offGround" defaultValue="" className={fieldClass}>
                <option value="">Not sure</option>
                {OFF_GROUND.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </div>
          )}
          <div>
            <span className="mb-1 block text-sm font-semibold">
              Photos of where it’s going <span className="font-normal text-muted-foreground">(optional, but they help)</span>
            </span>
            {photos.map((p, i) => (
              <div key={p.src} className="mb-2 flex items-center gap-3 border border-border pr-1">
                <img src={p.src} alt="" className="h-12 w-16 object-cover" />
                <span className="min-w-0 flex-1 truncate text-sm">Photo {i + 1}</span>
                <button
                  type="button"
                  onClick={() => setPhotos((have) => have.filter((_, k) => k !== i))}
                  aria-label={`Remove photo ${i + 1}`}
                  className="flex h-11 w-11 shrink-0 items-center justify-center text-muted-foreground hover:text-destructive"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            ))}
            {photos.length < MAX_PHOTOS && (
              <label className={`${tool} w-full cursor-pointer bg-card focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/30`}>
                <Camera className="h-4 w-4 shrink-0" aria-hidden="true" /> {photos.length ? 'Add another photo' : 'Add a photo'}
                <input type="file" accept="image/*" multiple className="sr-only" onChange={pickPhotos} />
              </label>
            )}
            {photoError && (
              <p role="alert" className="mt-1.5 text-sm font-medium text-destructive">
                We couldn’t open that photo here. Try a JPG or a screenshot of it, or send it to us after.
              </p>
            )}
          </div>
          <div>
            <label htmlFor="ds-notes" className="mb-1 block text-sm font-semibold">
              Anything else? <span className="font-normal text-muted-foreground">(optional)</span>
            </label>
            <textarea id="ds-notes" name="notes" rows={3} maxLength={1500} className={fieldClass} placeholder="When you need it, how we get to the site, anything odd about it" />
          </div>
          <Turnstile ref={turnstile} siteKey={TURNSTILE_SITE_KEY} onSuccess={setToken} onExpire={() => setToken(null)} onError={() => setToken(null)} options={{ size: 'flexible' }} />
          {error && (
            <p role="alert" className="border-l-4 border-destructive bg-destructive/5 px-3 py-2 text-sm font-medium">
              {error}
            </p>
          )}
          <Button type="submit" className="h-12 w-full text-base" disabled={busy}>
            {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />} {busy ? 'Sending' : 'Send my design'}
          </Button>
          <p className="text-sm text-muted-foreground">
            Rather talk? Call{' '}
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

const Field = ({ name, label, required, type = 'text', autoComplete }: { name: string; label: string; required?: boolean; type?: string; autoComplete: string }) => (
  <div>
    <label htmlFor={`ds-${name}`} className="mb-1 block text-sm font-semibold">
      {label} {!required && <span className="font-normal text-muted-foreground">(optional)</span>}
    </label>
    <input id={`ds-${name}`} name={name} type={type} required={required} autoComplete={autoComplete} className={fieldClass} />
  </div>
);

export default SendStep;
