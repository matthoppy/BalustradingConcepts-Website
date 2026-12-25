// Only what we actually offer: no prices, warranties, lead times or test claims.
export interface Faq {
  q: string;
  a: string;
}

export const faqs: Faq[] = [
  {
    q: "Will it stop my heat pump working properly?",
    a: "Air has to get in and out, so the size and the gaps matter. The louvres and slats leave open gaps, the back stays open, and we check your model's clearances before we make anything. If a cover won't suit your unit, or where it sits, we'll tell you.",
  },
  {
    q: "Can it still be serviced?",
    a: "Yes. The front panel and the lid lift off without moving the rest of the cover, so a technician can get to the unit, the valves and the pipes, then put it all back.",
  },
  {
    q: "Will it rust?",
    a: "The cover is powder-coated aluminium with stainless steel fixings. It won't rot, and it doesn't need painting the way timber does.",
  },
  {
    q: "Can you match my joinery?",
    a: "Yes. We powder coat in the Dulux colour you choose. The colours on this site are a guide only; we confirm the real one from a swatch.",
  },
  {
    q: "Do you install it, or do I?",
    a: "Either. We can send it flat-packed for you to put together, or measure and install it for you anywhere in Auckland.",
  },
  {
    q: "My unit is on wall brackets, or there are two of them. Can you still do it?",
    a: "Send us a photo and we'll look at it. We make covers to measure, including for units side by side.",
  },
  {
    q: "What does it cost?",
    a: "It depends on the size, the design and whether we install it. Send your sizes or a photo and we'll come back with a written price.",
  },
];
