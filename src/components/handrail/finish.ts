import { isStainless, type Colour, type HandrailDesign } from "@/data/handrail";

/** Fill and edge of each finish in the drawings. */
export const SATIN: [string, string] = ["#c9cdd3", "#878d96"];
export const COLOUR: Record<Colour, [string, string]> = { black: ["#1c1c1e", "#000"], silver: ["#b4b9c0", "#7d848e"], white: ["#fafaf8", "#9aa0a8"] };
export const finish = (d: HandrailDesign) => (isStainless(d) ? SATIN : COLOUR[d.colour]);

/** Every number in the drawings, like the dimensions on a shop drawing. */
export const NUM_FONT = "Barlow Semi Condensed, Open Sans, sans-serif";

export const metres = (mm: number) => `${(mm / 1000).toFixed(2)} m`;
/** A usual size, not a measured one. */
export const aboutMetres = (mm: number) => `about ${Number((mm / 1000).toFixed(1))} m`;
