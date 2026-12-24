import { sizeCode } from "../data/covers";
import { dimsText, fitCover } from "./fit";
import { joinPhotos, type Photo } from "./photos";
import type { Selection } from "./store";

/** The Balustrading Concepts enquiry inbox: keeps it in the dashboard and emails the office. */
const ENDPOINT = "https://www.balustrading.co.nz/api/submit-contact-form";

export interface Contact {
  name: string;
  phone: string;
  email: string;
  suburb: string;
  supply: string;
  quantity: string;
  notes: string;
}

const METHOD_TEXT = { photo: "photo of the label", model: "model number", tape: "tape measure" } as const;

export function coverText(selection: Selection): string {
  if (!selection.unit) return "To be worked out";
  const fit = fitCover(selection.unit);
  if (fit.kind === "custom") return `Made to measure, about ${dimsText(fit.cover)} mm`;
  const code = selection.design === "Not sure" ? "" : ` (${sizeCode(fit.size, selection.design)})`;
  return `${fit.size.name}${code}, ${dimsText(fit.cover)} mm`;
}

/** The enquiry in the shape the office dashboard already understands (kind "heatpump"). */
export function buildEnquiry(selection: Selection, contact: Contact, photoCount: number) {
  const { unit } = selection;
  const notes = [
    selection.model && `Heat pump model: ${selection.model}`,
    unit && `Sizes from: ${METHOD_TEXT[selection.method]}. Depth is from the wall to the front of the unit.`,
    photoCount > 1 && `${photoCount} photos joined into one picture.`,
    contact.notes,
  ]
    .filter(Boolean)
    .join("\n");
  const fields = {
    style: selection.design,
    colour: selection.colour,
    requirement: contact.supply,
    quantity: contact.quantity,
    unitWidth: unit ? String(unit.w) : "",
    unitDepth: unit ? String(unit.d) : "",
    unitHeight: unit ? String(unit.h) : "",
    knownSize: coverText(selection),
    siteSuburb: contact.suburb,
    otherNotes: notes,
  };
  const message = [
    "AIRSCREEN ENQUIRY",
    "",
    `Name: ${contact.name}`,
    `Phone: ${contact.phone}`,
    `Email: ${contact.email}`,
    `Suburb: ${contact.suburb || "Not given"}`,
    "",
    `Design: ${fields.style}`,
    `Colour: ${fields.colour}`,
    `Supply: ${fields.requirement}`,
    `How many: ${fields.quantity}`,
    unit ? `Heat pump as it sits: ${dimsText(unit)} mm` : "Heat pump size: not given",
    `Cover: ${fields.knownSize}`,
    "",
    notes || "No other notes",
  ].join("\n");
  return {
    name: contact.name,
    phone: contact.phone,
    email: contact.email,
    message,
    kind: "heatpump" as const,
    source: "airscreen",
    fields,
  };
}

export async function sendEnquiry(selection: Selection, contact: Contact, photos: Photo[], captchaToken: string) {
  const body = { ...buildEnquiry(selection, contact, photos.length), captchaToken, photo: await joinPhotos(photos) };
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const { error } = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(error || "It didn't send.");
  }
}
