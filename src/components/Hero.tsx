import { Phone } from "lucide-react";
import { imageUrl, siteImages } from "@/content/siteImages";
import { quoteLink } from "@/lib/quoteForm";

const FACTS = [
  { figure: "15+ years", label: "in the industry" },
  { figure: "10 years", label: "warranty on materials" },
  { figure: "5 years", label: "warranty on workmanship" },
  { figure: "Family owned", label: "and operated" },
];

/** Home page opening: the job photo left clear, with the words on their own panel beside it. */
const Hero = () => (
  <section id="home" className="pt-24 bg-background">
    <div className="flex flex-col-reverse lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:h-[calc(100svh-13.5rem)] lg:min-h-[520px]">
      <div className="relative flex flex-col bg-primary text-primary-foreground">
        <div className="flex flex-1 flex-col justify-center px-4 sm:px-6 lg:pl-[max(1.5rem,calc((100vw-1400px)/2+1.5rem))] lg:pr-10 pt-8 pb-8 lg:py-10">
          <h1
            className="font-display font-bold text-[2.5rem] sm:text-5xl xl:text-6xl leading-[1.02] tracking-[-0.02em] text-balance"
            style={{ fontStretch: "86%" }}
          >
            Glass and aluminium balustrades, made in Auckland
          </h1>
          <p className="mt-4 lg:mt-6 max-w-md text-base sm:text-lg leading-relaxed text-primary-foreground/95">
            Balustrades, pool fences, fencing and heat pump covers for homes and commercial buildings, designed and installed by our own team.
          </p>
          {/* On a phone the same two actions sit in the bar at the bottom of the screen. */}
          <div className="mt-6 lg:mt-8 hidden md:flex flex-wrap items-center gap-x-7 gap-y-4">
            <a
              {...quoteLink}
              className="inline-flex h-14 items-center bg-white px-8 text-base font-bold text-primary transition-colors hover:bg-footer-bg hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              Request a quote
            </a>
            <a href="tel:+6498288858" className="inline-flex h-14 items-center gap-2 text-lg font-semibold hover:underline underline-offset-4">
              <Phone className="h-5 w-5" aria-hidden="true" />
              09 828 8858
            </a>
          </div>
        </div>
        <div className="baluster-rail hidden lg:block h-16 text-white/35" aria-hidden="true" />
      </div>
      <img
        src={imageUrl(siteImages.hero)}
        alt={siteImages.hero.alt}
        width={1600}
        height={1200}
        className="w-full h-[38svh] min-h-[260px] lg:h-full lg:min-h-0 object-cover object-[50%_75%]"
      />
    </div>

    <dl className="container mx-auto grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-5 px-4 sm:px-6 py-7 lg:h-[7.5rem] lg:py-0 lg:items-center">
      {FACTS.map((f) => (
        <div key={f.label} className="flex flex-col">
          <dt className="order-2 text-sm sm:text-base text-muted-foreground">{f.label}</dt>
          <dd className="font-display font-bold text-2xl lg:text-3xl text-foreground" style={{ fontStretch: "88%" }}>
            {f.figure}
          </dd>
        </div>
      ))}
    </dl>
  </section>
);

export default Hero;
