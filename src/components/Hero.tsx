import { Phone } from "lucide-react";
import { imageUrl, siteImages } from "@/content/siteImages";
import { quoteLink } from "@/lib/quoteForm";

/** Home page opening: the job photo left clear, with the words on their own panel beside it. */
const Hero = () => (
  <section id="home" className="pt-24 bg-background">
    <div className="flex flex-col-reverse lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:h-[calc(100svh-11rem)] lg:min-h-[520px]">
      <div className="relative flex flex-col bg-primary text-primary-foreground">
        <div className="flex flex-1 flex-col justify-center px-4 sm:px-6 lg:pl-[max(1.5rem,calc((100vw-1400px)/2+1.5rem))] lg:pr-10 pt-8 pb-8 lg:py-10">
          <h1
            className="font-display font-bold text-[2.5rem] sm:text-5xl xl:text-6xl leading-[1.02] tracking-[-0.02em] text-balance"
            style={{ fontStretch: "86%" }}
          >
            Glass and aluminium balustrades, made in Auckland
          </h1>
          <p className="mt-4 lg:mt-6 max-w-md text-base sm:text-lg leading-relaxed text-primary-foreground/95">
            We measure on site, make your balustrade in our Rosebank Road workshop and fit it ourselves.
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

    <div className="container mx-auto flex flex-col gap-1 px-4 py-5 text-sm leading-relaxed sm:px-6 sm:text-base lg:min-h-20 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
      <p className="font-semibold text-foreground">Family owned and operated · 15+ years in the industry</p>
      <p className="text-muted-foreground">Our warranty covers materials for 10 years and workmanship for 5 years.</p>
    </div>
  </section>
);

export default Hero;
