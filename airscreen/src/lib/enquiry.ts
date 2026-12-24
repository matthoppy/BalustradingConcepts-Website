import { sizeCode } from "../data/covers";
import { AXIS_NAMES, dimsText, fitCover } from "./fit";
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

/** Where the heat pump's size came from, so nobody takes a data-sheet guess for a measurement. */
export function sizeSource({ measured }: Selection): string {
  if (measured.length === 3) return "Measured by you";
  if (!measured.length) return "From the maker's size, with room for pipes and feet";
  return `From the maker's size, with room for pipes and feet. You measured ${measured.map((a) => AXIS_NAMES[a]).join(" and ")}`;
}

/** The cover in words. The office also gets our size code. */
export function coverText(selection: Selection, withCode = false): string {
  if (!selection.unit) return "To be worked out";
  const fit = fitCover(selection.unit);
  if (fit.kind === "custom") return `Made to measure, about ${dimsText(fit.cover)}`;
  const code = !withCode || selection.design === "Not sure" ? "" : ` (${sizeCode(fit.size, selection.design)})`;
  return `Size ${fit.size.name}${code}, ${dimsText(fit.cover)}${fit.size.toOrder ? ", made to order" : ""}`;
}

/** The enquiry in the shape the office dashboard already understands (kind "heatpump"). */
export function buildEnquiry(selection: Selection, contact: Contact, photoCount: number) {
  const { unit } = selection;
  const notes = [
    selection.model && `Heat pump model: ${selection.model}`,
    unit && `Sizes: ${sizeSource(selection).replace(/\byou\b/gi, "the customer")}. Depth is from the wall to the front of the unit.`,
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
    knownSize: coverText(selection, true),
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
    unit ? `Heat pump as it sits: ${dimsText(unit)}` : "Heat pump size: not given",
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
