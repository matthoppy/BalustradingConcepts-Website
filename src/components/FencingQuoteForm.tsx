import { useEffect, useRef, useState } from "react";
import { Button } from "./ui/button";
import { Turnstile, type TurnstileInstance } from "@marsidev/react-turnstile";
import { useToast } from "./ui/use-toast";
import { useNavigate } from "react-router-dom";
import { FENCE_RANGES, USE_LABEL, type FenceUse } from "@/data/fencing";

const TURNSTILE_SITE_KEY = "0x4AAAAAADOAJJhmHWvuf7PX";
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

/** Reads a file as base64 (no data: prefix), the shape /api/submit-contact-form expects. */
const readBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

interface FencingQuoteFormProps {
  selectedRange?: string;
  selectedUse?: FenceUse;
  selectedHeight?: string;
  selectedLength?: string;
  estimate?: string;
}

const FencingQuoteForm = ({ selectedRange, selectedUse, selectedHeight, selectedLength, estimate }: FencingQuoteFormProps) => {
  const [captchaValue, setCaptchaValue] = useState<string | null>(null);
  const [range, setRange] = useState(selectedRange ?? "");
  const [use, setUse] = useState<string>(selectedUse ? USE_LABEL[selectedUse] : "");
  const [height, setHeight] = useState(selectedHeight ?? "");
  const [length, setLength] = useState(selectedLength ?? "");
  const turnstileRef = useRef<TurnstileInstance>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const { toast } = useToast();
  const navigate = useNavigate();

  // Keep the form in step with the estimator above it.
  useEffect(() => {
    if (selectedRange) setRange(selectedRange);
  }, [selectedRange]);
  useEffect(() => {
    if (selectedUse) setUse(USE_LABEL[selectedUse]);
  }, [selectedUse]);
  useEffect(() => {
    if (selectedHeight) setHeight(selectedHeight);
  }, [selectedHeight]);
  useEffect(() => {
    if (selectedLength) setLength(selectedLength);
  }, [selectedLength]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!captchaValue) {
      toast({ title: "Verification required", description: "Please complete the CAPTCHA", variant: "destructive" });
      return;
    }

    const fd = new FormData(e.currentTarget);
    const get = (k: string) => ((fd.get(k) as string | null) ?? "").trim();
    const data = {
      name: get("name"),
      phone: get("phone"),
      email: get("email"),
      fenceRange: get("fenceRange"),
      fenceUse: get("fenceUse"),
      fenceHeight: get("fenceHeight"),
      totalLinealMetres: get("totalLinealMetres"),
      gates: get("gates"),
      requirement: get("requirement"),
      siteAddress: get("siteAddress"),
      siteSuburb: get("siteSuburb"),
      sitePostcode: get("sitePostcode"),
      otherNotes: get("otherNotes"),
    };

    const message = `
FENCING ENQUIRY

Name: ${data.name}
Phone: ${data.phone}
Email: ${data.email}

Fence: ${data.fenceRange || "Not sure"}
Use: ${data.fenceUse || "N/A"}
Height: ${data.fenceHeight ? `${data.fenceHeight} mm` : "N/A"}
Length: ${data.totalLinealMetres ? `${data.totalLinealMetres} m` : "N/A"}
Gates: ${data.gates || "0"}
Supply or install: ${data.requirement || "Supply and install"}
${estimate ? `Estimator: ${estimate}\n` : ""}
Site Address: ${data.siteAddress || "N/A"}
Site Suburb: ${data.siteSuburb || "N/A"}
Postcode: ${data.sitePostcode || "N/A"}

Other Notes: ${data.otherNotes || "N/A"}
    `.trim();

    const file = fd.get("photo");
    const photoFile = file instanceof File && file.size > 0 ? file : null;
    if (photoFile && photoFile.size > MAX_PHOTO_BYTES) {
      toast({ title: "Photo too large", description: "Please choose a photo under 5 MB.", variant: "destructive" });
      return;
    }

    try {
      const photo = photoFile
        ? { filename: photoFile.name, type: photoFile.type || "image/jpeg", content: await readBase64(photoFile) }
        : undefined;
      const response = await fetch("/api/submit-contact-form", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.name,
          phone: data.phone,
          email: data.email,
          message,
          captchaToken: captchaValue,
          kind: "fencing",
          source: "fencing-form",
          photo,
          fields: {
            fenceRange: data.fenceRange,
            fenceUse: data.fenceUse,
            fenceHeight: data.fenceHeight,
            totalLinealMetres: data.totalLinealMetres,
            gates: data.gates,
            requirement: data.requirement,
            estimate: estimate ?? "",
            siteAddress: data.siteAddress,
            siteSuburb: data.siteSuburb,
            sitePostcode: data.sitePostcode,
            otherNotes: data.otherNotes,
          },
        }),
      });

      let result: { error?: string } | null = null;
      try {
        result = await response.json();
      } catch {
        // ignore JSON parse issues
      }

      if (!response.ok) {
        toast({
          title: "Couldn't send your request",
          description: result?.error || "Please try again, or call us directly.",
          variant: "destructive",
        });
        setCaptchaValue(null);
        turnstileRef.current?.reset();
        return;
      }

      toast({ title: "Quote request sent!", description: "We'll be in touch to talk through your fence." });
      formRef.current?.reset();
      setCaptchaValue(null);
      turnstileRef.current?.reset();
      navigate("/thank-you");
    } catch {
      toast({
        title: "Couldn't send your request",
        description: "Please check your connection and try again.",
        variant: "destructive",
      });
      setCaptchaValue(null);
      turnstileRef.current?.reset();
    }
  };

  const inputClass =
    "w-full px-4 py-2 bg-background border border-input focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors duration-300";
  const label = "block text-sm font-medium text-foreground mb-1";

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="fe-name" className={label}>
            Your Name <span className="text-red-500">*</span>
          </label>
          <input type="text" id="fe-name" name="name" required className={inputClass} placeholder="Your full name" />
        </div>
        <div>
          <label htmlFor="fe-phone" className={label}>
            Phone <span className="text-red-500">*</span>
          </label>
          <input type="tel" id="fe-phone" name="phone" required className={inputClass} placeholder="Your phone number" />
        </div>
      </div>

      <div>
        <label htmlFor="fe-email" className={label}>
          Email <span className="text-red-500">*</span>
        </label>
        <input type="email" id="fe-email" name="email" required className={inputClass} placeholder="your@email.com" />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="fe-range" className={label}>
            Fence style
          </label>
          <select id="fe-range" name="fenceRange" className={inputClass} value={range} onChange={(e) => setRange(e.target.value)}>
            <option value="">Not sure, please advise</option>
            {FENCE_RANGES.map((r) => (
              <option key={r.id} value={r.name}>
                {r.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="fe-use" className={label}>
            What is it for?
          </label>
          <select id="fe-use" name="fenceUse" className={inputClass} value={use} onChange={(e) => setUse(e.target.value)}>
            <option value="">Select</option>
            {(["boundary", "pool"] as FenceUse[]).map((u) => (
              <option key={u} value={USE_LABEL[u]}>
                {USE_LABEL[u]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="fe-height" className={label}>
            Height (mm)
          </label>
          <input type="number" min="0" id="fe-height" name="fenceHeight" className={inputClass} value={height} onChange={(e) => setHeight(e.target.value)} placeholder="e.g. 1800" />
        </div>
        <div>
          <label htmlFor="fe-length" className={label}>
            Total length (m)
          </label>
          <input type="number" min="0" step="0.1" id="fe-length" name="totalLinealMetres" className={inputClass} value={length} onChange={(e) => setLength(e.target.value)} placeholder="e.g. 24" />
        </div>
        <div>
          <label htmlFor="fe-gates" className={label}>
            Gates
          </label>
          <input type="number" min="0" id="fe-gates" name="gates" className={inputClass} placeholder="0" />
        </div>
      </div>

      <div>
        <label htmlFor="fe-requirement" className={label}>
          Supply only, or supply and install?
        </label>
        <select id="fe-requirement" name="requirement" className={inputClass} defaultValue="Supply and install">
          <option value="Supply and install">Supply and install</option>
          <option value="Supply only">Supply only</option>
          <option value="Not sure">Not sure, please advise</option>
        </select>
      </div>

      <div>
        <label htmlFor="fe-address" className={label}>
          Site Address
        </label>
        <input type="text" id="fe-address" name="siteAddress" className={inputClass} placeholder="Number & Street Name" />
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="fe-suburb" className={label}>
            Site Suburb
          </label>
          <input type="text" id="fe-suburb" name="siteSuburb" className={inputClass} placeholder="Suburb" />
        </div>
        <div>
          <label htmlFor="fe-postcode" className={label}>
            Postcode
          </label>
          <input type="text" id="fe-postcode" name="sitePostcode" className={inputClass} placeholder="Postcode" />
        </div>
      </div>

      <div>
        <label htmlFor="fe-notes" className={label}>
          Other Notes
        </label>
        <textarea
          id="fe-notes"
          name="otherNotes"
          rows={3}
          className={`${inputClass} resize-none`}
          placeholder="Slope, retaining walls, sharing the fence with a neighbour, timeframe..."
        ></textarea>
      </div>

      <div>
        <label htmlFor="fe-photo" className={label}>
          Photo (optional)
        </label>
        <input type="file" id="fe-photo" name="photo" accept="image/*" className={inputClass} />
        <p className="text-xs text-muted-foreground mt-1">
          A photo of your existing fence line, retaining wall or the area to be fenced helps us quote. Max 5 MB.
        </p>
      </div>

      <div className="flex justify-center">
        <Turnstile
          ref={turnstileRef}
          siteKey={TURNSTILE_SITE_KEY}
          onSuccess={setCaptchaValue}
          onError={() => setCaptchaValue(null)}
          onExpire={() => setCaptchaValue(null)}
        />
      </div>

      <Button type="submit" className="w-full">
        Request a Fencing Quote
      </Button>
    </form>
  );
};

export default FencingQuoteForm;
