// Questions people search for before buying a heat pump cover. Shown on
// /heat-pump-covers and published as FAQPage structured data for Google
// and AI search. Keep answers to what we actually offer (no prices,
// warranties or test claims we can't back up).
export interface Faq {
  q: string;
  a: string;
}

export const heatPumpFaqs: Faq[] = [
  {
    q: "Will a cover stop my heat pump working properly?",
    a: "Not when it is the right size. The louvre blades or slats leave open gaps for air, the back is open against the wall, and we size every cover to keep the clearance your heat pump maker asks for around the unit. Use the measuring guide above, or send us the model number and we will check it.",
  },
  {
    q: "What size heat pump cover do I need?",
    a: "Measure the outdoor unit's width, depth and height, including pipework, brackets and mounting blocks. Our six standard sizes suit most single-fan and twin-fan outdoor units. If yours is bigger, or the spot is awkward, we make the cover to measure.",
  },
  {
    q: "Can my heat pump still be serviced with a cover on?",
    a: "Yes. The front panel and the lid come off without moving the cover, so a technician can get to the unit, the valves and the pipework, then put it all back.",
  },
  {
    q: "Will an aluminium heat pump cover rust?",
    a: "No. The covers are powder coated aluminium with stainless steel fixings, so they suit coastal Auckland and won't rot or need painting like timber.",
  },
  {
    q: "Do you cover air conditioning units too?",
    a: "Yes. The covers suit the outdoor unit of any heat pump or air conditioner. We also build covers for banks of several units and larger commercial enclosures.",
  },
  {
    q: "Can you match the colour of my house?",
    a: "Yes. We powder coat in the Dulux colour of your choice, so the cover can match your joinery, cladding, fence or roof.",
  },
  {
    q: "Do you install heat pump covers, or can I do it myself?",
    a: "Both. We can supply the cover flat-packed for you to put together, or measure and install it for you anywhere in Auckland, including the North Shore, West, South and East Auckland.",
  },
  {
    q: "How much does a heat pump cover cost?",
    a: "It depends on the size, the style and whether we install it. Send us your unit's measurements, or a photo, through the quote form and we will come back with a free written quote.",
  },
];
