import { useEffect, useState } from "react";
import { CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import FixedContactButtons from "@/components/FixedContactButtons";
import HeatPumpQuoteForm from "@/components/HeatPumpQuoteForm";
import HeatPumpCoverConfigurator from "@/components/HeatPumpCoverConfigurator";
import Seo, { serviceJsonLd } from "@/components/Seo";
import { coverStyles, sizesByStyle, sizeLabel, RANGE_NAME, RANGE_TAGLINE, rangeStyleName } from "@/data/heatPumpCovers";
import { imageUrl, siteImages } from "@/content/siteImages";
import { heatPumpFaqs } from "@/content/heatPumpFaqs";
import { Link } from "react-router-dom";
import { SITE_URL } from "@/components/Seo";

const heroImage = imageUrl(siteImages.heatPumpHero);

// Illustrations of our own covers in matt black (public/images/heatpump/).
const styleImages: Record<string, string> = {
  Louvre: "/images/heatpump/louvre.webp",
  Slat: "/images/heatpump/slat.webp",
};

// Drop the per-object @context so the Service can sit inside an @graph.
const withoutContext = ({ "@context": _ctx, ...rest }: Record<string, unknown>) => rest;

const HeatPumpCovers = () => {
  useEffect(() => {
    // Links to "#quote" land on the form; otherwise start at the top.
    const target = window.location.hash ? document.getElementById(window.location.hash.slice(1)) : null;
    if (target) setTimeout(() => target.scrollIntoView(), 50);
    else window.scrollTo(0, 0);
  }, []);

  const [selectedStyle, setSelectedStyle] = useState("Louvre");
  const [selectedSizeIndex, setSelectedSizeIndex] = useState(0);
  const [selectedColour, setSelectedColour] = useState("Black");

  const sizes = sizesByStyle[selectedStyle];
  const selectedSize = sizes[Math.min(selectedSizeIndex, sizes.length - 1)];

  const features = [
    "Designed and built by us in Auckland, from architectural-grade aluminium",
    "Hidden fixings: no screw heads on the front, sides or lid",
    "Front panel and lid come off for servicing without moving the cover",
    "Louvre or vertical slat styles that keep the air moving around your unit",
    "Powder coated aluminium with stainless steel fixings, so nothing rusts",
    "Powder coated in the Dulux colour of your choice",
    "Six standard sizes, plus fully custom builds to your exact measurements",
    "Open back sits against the wall and leaves pipework clear",
    "Flat-packed for easy on-site assembly, or installed for you across Auckland",
  ];

  const customBuilds = [
    "Custom sizes built to your exact measurements",
    "Cutouts for pipework, taps, cables and drainage",
    "Awkward spots — corners, under windows, narrow paths and balconies",
    "Multi-unit banks and large commercial enclosures",
    "Any powdercoat colour to match your joinery, cladding or roof",
    "Site measure, fabrication and installation across Auckland",
  ];

  return (
    <>
      <Seo
        title="Heat Pump Covers Auckland | AirScreen Aluminium Louvre & Slat Covers"
        description="AirScreen aluminium heat pump and air conditioner covers, designed and built in Auckland. Louvre or vertical slat, six standard sizes or made to measure, hidden fixings, removable front for servicing. Free quotes, installed across Auckland."
        path="/heat-pump-covers"
        jsonLd={{
          "@context": "https://schema.org",
          "@graph": [
            {
              ...withoutContext(serviceJsonLd(
                "Aluminium Heat Pump Covers",
                "Aluminium heat pump and air conditioner cover design, fabrication and installation across Auckland. Louvre and vertical slat styles, standard sizes or made to measure.",
                "/heat-pump-covers"
              )),
              serviceType: "Heat pump cover",
              hasOfferCatalog: {
                "@type": "OfferCatalog",
                name: "Heat pump covers",
                itemListElement: coverStyles.map((style) => ({
                  "@type": "Offer",
                  itemOffered: {
                    "@type": "Product",
                    name: `${rangeStyleName(style.name)} aluminium heat pump cover`,
                    description: style.description,
                    image: `${SITE_URL}${styleImages[style.name]}`,
                    brand: { "@type": "Brand", name: RANGE_NAME },
                  },
                })),
              },
            },
            {
              "@type": "FAQPage",
              mainEntity: heatPumpFaqs.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
          ],
        }}
      />
      <Navigation />
      <FixedContactButtons />

      <main>
        {/* Hero Section */}
        <section className="relative h-screen w-full overflow-hidden">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${heroImage})` }}
          >
            <div className="absolute inset-0 bg-overlay/50" />
          </div>

          <div className="relative h-full flex items-center justify-center text-center px-6">
            <div className="max-w-5xl">
              <h1 className="text-5xl md:text-7xl font-black text-primary-foreground uppercase tracking-wider mb-6 animate-fade-in">
                Heat Pump Covers
              </h1>
              <p className="text-2xl md:text-3xl text-primary-foreground font-bold tracking-wide mb-3">
                {RANGE_NAME} by Balustrading Concepts
              </p>
              <p className="text-xl md:text-2xl text-primary-foreground/90 mb-8 max-w-3xl mx-auto font-light">
                {RANGE_TAGLINE} Aluminium covers for heat pumps and air conditioners, designed and built in Auckland.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button variant="hero" asChild>
                  <a href="#quote">Get a Free Quote</a>
                </Button>
                <Button variant="outline" size="lg" className="bg-white text-foreground hover:bg-white/90" asChild>
                  <a href="#styles">View Styles</a>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Intro / Features Section */}
        <section className="py-16 bg-background">
          <div className="container mx-auto px-6">
            <div className="grid md:grid-cols-2 gap-12 items-start">
              <div>
                <h2 className="text-3xl font-bold text-foreground mb-6">
                  Aluminium Heat Pump Covers, Made in Auckland
                </h2>
                <p className="text-muted-foreground mb-6 leading-relaxed">
                  Outdoor heat pump and air-conditioning units are essential, but they don't have to be an
                  eyesore. Our aluminium heat pump covers neatly conceal your unit while allowing the airflow
                  it needs to run efficiently, giving your home or building a clean, considered finish.
                </p>
                <p className="text-muted-foreground mb-6 leading-relaxed">
                  {RANGE_NAME} is our own range: we design and build every cover in our Auckland workshop, from architectural-grade,
                  non-rusting aluminium, finished in the Dulux powdercoat colour of your choice. Choose
                  horizontal louvre blades or vertical slats, in a standard size or made to measure.
                </p>
                <p className="text-muted-foreground mb-6 leading-relaxed">
                  Each cover is a three-sided enclosure — a front panel, two side panels and a lid — that
                  sits over your unit with an open back against the wall. Every fixing is hidden, so no screw
                  heads show on the front, sides or lid. The front panel and lid still come off, so your
                  technician can get to the unit without moving the cover, and generous internal clearances
                  let it breathe freely.
                </p>
                <p className="text-muted-foreground mb-6 leading-relaxed">
                  Every cover is made to order. It can be supplied flat-packed for straightforward on-site
                  assembly, or installed for you across Auckland. Need something out of the ordinary? We
                  also build fully custom covers — see custom builds below.
                </p>
              </div>

              <div className="bg-card p-8 border border-border">
                <h3 className="text-2xl font-bold text-card-foreground mb-6">
                  Why Choose Our Heat Pump Covers
                </h3>
                <ul className="space-y-4">
                  {features.map((feature, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <span className="text-muted-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8">
                  <Button asChild className="w-full">
                    <a href="#quote">Get a Free Quote</a>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Style Photos */}
        <section className="py-16 bg-background">
          <div className="container mx-auto px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4 uppercase">
                Our Styles
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Two designs on the same easy-access frame — tap a style to start building your cover
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 max-w-5xl mx-auto">
              {coverStyles.map((style) => (
                <a
                  key={style.name}
                  href="#styles"
                  onClick={() => setSelectedStyle(style.name)}
                  className="group bg-card border border-border overflow-hidden hover:shadow-xl transition-shadow duration-300"
                >
                  <div className="aspect-[4/3] overflow-hidden">
                    <img
                      src={styleImages[style.name]}
                      alt={`${rangeStyleName(style.name)} aluminium heat pump cover`}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-6">
                    <h3 className="text-2xl font-bold text-card-foreground mb-1 group-hover:text-primary transition-colors">
                      {rangeStyleName(style.name)}
                    </h3>
                    <p className="text-primary font-medium mb-2">{style.tagline}</p>
                    <p className="text-muted-foreground text-sm leading-relaxed">{style.description}</p>
                  </div>
                </a>
              ))}
            </div>
            <p className="text-center text-sm text-muted-foreground mt-6">
              Illustrations of each style in matt black. Any Dulux powdercoat colour is available.
            </p>
          </div>
        </section>

        {/* Interactive Configurator Section */}
        <section id="styles" className="py-16 bg-secondary">
          <div className="container mx-auto px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4 uppercase">
                Build Your Cover
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Pick a style, size and colour to see your cover with its dimensions — your selection carries
                through to the quote form below
              </p>
            </div>

            <HeatPumpCoverConfigurator
              selectedStyle={selectedStyle}
              selectedSizeIndex={selectedSizeIndex}
              selectedColour={selectedColour}
              onStyleChange={(style) => {
                setSelectedStyle(style);
                setSelectedSizeIndex((i) => Math.min(i, sizesByStyle[style].length - 1));
              }}
              onSizeChange={setSelectedSizeIndex}
              onColourChange={setSelectedColour}
            />
          </div>
        </section>

        {/* Sizing & Colours Section */}
        <section className="py-16 bg-background">
          <div className="container mx-auto px-6">
            <div className="grid md:grid-cols-2 gap-12 items-start">
              <div>
                <h2 className="text-3xl font-bold text-foreground mb-6">Measuring Guide</h2>
                <p className="text-muted-foreground mb-4 leading-relaxed">
                  Three measurements of your outdoor unit are all we need:
                </p>
                <ol className="space-y-3 mb-6 list-decimal pl-5">
                  <li className="text-muted-foreground leading-relaxed">
                    <strong className="text-foreground">Height</strong> — from the ground (or wherever the
                    base of the cover will sit) to the top of the unit, including any mounting blocks or
                    feet.
                  </li>
                  <li className="text-muted-foreground leading-relaxed">
                    <strong className="text-foreground">Width</strong> — across the widest points of the
                    unit, including pipework at the sides. Don't count anything on the wall behind the unit
                    that will sit inside the cover.
                  </li>
                  <li className="text-muted-foreground leading-relaxed">
                    <strong className="text-foreground">Depth</strong> — from the wall to the front-most
                    point of the unit, including mounting feet.
                  </li>
                </ol>
                <p className="text-muted-foreground mb-4 leading-relaxed">
                  We then add the clearances the cover needs for airflow and access:
                </p>
                <ul className="space-y-3 mb-6">
                  <li className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span className="text-muted-foreground"><strong>Width:</strong> add a minimum of 130 mm</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span className="text-muted-foreground"><strong>Depth:</strong> add a minimum of 90 mm</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span className="text-muted-foreground"><strong>Height:</strong> add a minimum of 20 mm</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span className="text-muted-foreground">
                      Allow <strong>100 mm</strong> from the back of the cover to the wall (or as recommended
                      by the unit manufacturer)
                    </span>
                  </li>
                </ul>
                <p className="text-muted-foreground leading-relaxed">
                  Not sure which size or style you need? Just send us your unit measurements in the form and
                  we'll recommend the right cover for your equipment. For more detail, read our{" "}
                  <Link to="/heat-pump-cover-guide" className="text-primary hover:underline">heat pump cover guide</Link>{" "}
                  or <a href="/downloads/heat-pump-covers-brochure.pdf" className="text-primary hover:underline">download the brochure (PDF)</a>.
                </p>
              </div>

              <div className="bg-card p-8 border border-border">
                <h3 className="text-2xl font-bold text-card-foreground mb-4">Finishes & Colours</h3>
                <p className="text-muted-foreground mb-6 leading-relaxed">
                  Choose a Dulux powdercoat colour to match or complement your joinery, cladding or roof.
                  The powdercoated architectural aluminium is low-maintenance and made to stand up to New
                  Zealand's coastal and variable weather conditions.
                </p>
                <h3 className="text-2xl font-bold text-card-foreground mb-4">Delivery & Installation</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Every cover is made to order in our workshop, and we confirm the lead time with your
                  quote. Covers can be supplied flat-packed for easy on-site assembly, or our team can
                  handle installation for you across Auckland.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Custom Builds Section */}
        <section id="custom-builds" className="py-16 bg-secondary">
          <div className="container mx-auto px-6">
            <div className="grid md:grid-cols-2 gap-12 items-start">
              <div>
                <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-6 uppercase">
                  {RANGE_NAME} Custom
                </h2>
                <p className="text-muted-foreground mb-6 leading-relaxed">
                  Standard sizes don't fit every situation — and that's where we come in. As fabricators, we
                  build custom aluminium covers to your exact specifications, measurements and needs. From a
                  simple cutout for pipework or an awkward corner installation, right up to large enclosures
                  concealing banks of units on commercial buildings, we can design and build it.
                </p>
                <p className="text-muted-foreground mb-6 leading-relaxed">
                  Every custom cover uses the same architectural-grade aluminium and quality powdercoat as
                  our standard range, so an odd-sized cover never has to look like an afterthought. Tell us
                  what you're working with in the quote form — measurements, photos of the space, or just a
                  description — and we'll come back to you with options.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  Architects, builders and commercial clients: we're happy to work from your drawings and
                  specifications — get in touch to discuss your project.
                </p>
              </div>

              <div className="bg-card p-8 border border-border">
                <h3 className="text-2xl font-bold text-card-foreground mb-6">
                  What We Can Do
                </h3>
                <ul className="space-y-4">
                  {customBuilds.map((item, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <span className="text-muted-foreground">{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8">
                  <Button asChild className="w-full">
                    <a href="#quote">Request a Custom Build Quote</a>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section id="faq" className="py-16 bg-background">
          <div className="container mx-auto px-6">
            <div className="max-w-3xl mx-auto">
              <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-8 uppercase text-center">
                Heat Pump Cover Questions
              </h2>
              <div className="space-y-6">
                {heatPumpFaqs.map((f) => (
                  <div key={f.q}>
                    <h3 className="text-lg font-semibold text-foreground mb-2">{f.q}</h3>
                    <p className="text-muted-foreground leading-relaxed">{f.a}</p>
                  </div>
                ))}
              </div>
              <p className="text-center text-muted-foreground mt-10">
                Also see:{" "}
                <Link to="/aluminium-balustrades" className="text-primary hover:underline">Aluminium Balustrades</Link>
                {" · "}
                <Link to="/fencing" className="text-primary hover:underline">Fencing</Link>
                {" · "}
                <Link to="/gates" className="text-primary hover:underline">Gates</Link>
                {" · "}
                <Link to="/projects" className="text-primary hover:underline">Projects</Link>
              </p>
            </div>
          </div>
        </section>

        {/* Quote Form Section */}
        <section id="quote" className="py-16 bg-secondary">
          <div className="container mx-auto px-6">
            <div className="max-w-3xl mx-auto">
              <div className="text-center mb-10">
                <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4 uppercase">
                  Request a Heat Pump Cover Quote
                </h2>
                <p className="text-lg text-muted-foreground">
                  Tell us your unit dimensions and preferences and we'll get back to you with a free quote.
                </p>
              </div>
              <div className="bg-card p-6 sm:p-8 border border-border">
                <HeatPumpQuoteForm
                  selectedStyle={selectedStyle}
                  selectedSizeLabel={sizeLabel(selectedStyle, selectedSize)}
                  selectedColour={selectedColour}
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
};

export default HeatPumpCovers;
