import { CheckCircle } from "lucide-react";

/**
 * Frameless glass on Juralco Edgetec Matador Series II mini posts (Matt, 13 Dec
 * 2026). Facts are from Juralco's Matador Series II flyer. The photo is the same
 * house and deck as the Unex range, generated with Nano Banana 3.
 */
const POINTS = [
  "No holes or cut-outs in the glass: each panel is clamped in two mini posts",
  "2205 duplex stainless steel posts, polished, satin or powder coated to a colour",
  "12 to 15 mm toughened glass or SentryGlas laminated glass",
  "Fixed on top of the deck or slab, or to the face of the edge",
  "Toughened glass balustrades get a slim interlinking top rail",
];

const MiniPostBalustrade = () => (
  <section id="mini-post-balustrade" className="py-16 bg-muted/40">
    <div className="container mx-auto px-6">
      <div className="text-center mb-10">
        <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4 uppercase">Mini Post Glass Balustrade</h2>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Frameless glass held in Juralco Edgetec Matador mini posts, the same look as a frameless pool fence carried
          onto a deck or balcony.
        </p>
      </div>
      <div className="max-w-5xl mx-auto grid lg:grid-cols-5 gap-8 items-center">
        <figure className="lg:col-span-3">
          <img
            src="/images/juralco/mini-post.webp"
            alt="Frameless glass balustrade on black Juralco Matador mini posts with a slim top rail, on a raised deck"
            width={1600}
            height={900}
            loading="lazy"
            className="w-full h-auto border border-border"
          />
          <figcaption className="text-xs text-muted-foreground mt-2">
            Illustration in matt black, on the same house as the Unex range.
          </figcaption>
        </figure>
        <ul className="lg:col-span-2 space-y-4">
          {POINTS.map((p) => (
            <li key={p} className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
              <span className="text-muted-foreground">{p}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  </section>
);

export default MiniPostBalustrade;
