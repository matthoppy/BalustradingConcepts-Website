import { useEffect, useMemo, useState } from "react";
import { CheckCircle, Info } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Navigation from "@/components/Navigation";
import DesignerBanner from "@/components/DesignerBanner";
import Footer from "@/components/Footer";
import FixedContactButtons from "@/components/FixedContactButtons";
import BuildingCodeNote from "@/components/articles/BuildingCodeNote";
import FencingQuoteForm from "@/components/FencingQuoteForm";
import Seo, { serviceJsonLd } from "@/components/Seo";
import StyleSwitcher from "@/components/StyleSwitcher";
import FenceColourSwatches from "@/components/FenceColourSwatches";
import { FENCE_PHOTOS } from "@/data/fencingPhotos";
import { imageUrl, projectPages, siteImages } from "@/content/siteImages";
import {
  FENCE_RANGES,
  USE_LABEL,
  estimateRun,
  maxCentresMm,
  type FenceUse,
} from "@/data/fencing";

const heroImage = imageUrl(siteImages.fencingHero);

const USES: FenceUse[] = ["boundary", "pool"];

/** The panel-and-post estimator beside the quote form. Hidden for now (Matt, 13 Dec 2026): set to true to bring it back. */
const SHOW_QUICK_ESTIMATE = false;

/** Card picture: the range's switcher photo (Delta 35 looks like Delta). */
const cardImage = (id: string) => (FENCE_PHOTOS[id] ?? (id === "delta35" ? FENCE_PHOTOS.delta : undefined))?.image;

const SWITCHER_STYLES = FENCE_RANGES.filter((r) => FENCE_PHOTOS[r.id]).map((r) => {
  const photo = FENCE_PHOTOS[r.id];
  return {
    id: r.id,
    name: photo.short,
    label: photo.label ?? r.name,
    caption: r.look,
    image: photo.image,
    alt: `Boundaryline ${photo.label ?? r.name} fence on top of a retaining wall`,
  };
});

/** Real finished jobs from the gallery, matched by title, with what each one shows. */
const EXAMPLES: { title: string; caption: string }[] = [
  { title: "Millwater Project", caption: "Boundary fence and matching gate on a block retaining wall" },
  { title: "Commercial Fencing", caption: "Aluminium boundary fencing on a commercial site" },
  { title: "Millwater Pool Fence", caption: "Pool fencing" },
  { title: "Grey Lynn Project", caption: "Pool fencing with matching balustrade" },
  { title: "Balustrade and Privacy Screen", caption: "Slat privacy screening" },
];
const EXAMPLE_PROJECTS = EXAMPLES.flatMap((e) => {
  const page = projectPages().find((p) => p.project.title === e.title);
  return page ? [{ ...e, page }] : [];
});

const FENCING_FAQS = [
  {
    q: "How much does aluminium fencing cost?",
    a: "The cost depends on the fence style, height, total length, site conditions and installation requirements. Get in touch for a tailored quote.",
  },
  {
    q: "Can aluminium fencing be installed on retaining walls?",
    a: "Yes. Our fencing systems can be configured for installation on suitable concrete, masonry and retaining wall structures.",
  },
  {
    q: "Can fencing be installed on sloping ground?",
    a: "Yes. Selected fencing systems can be raked to follow the slope of your property.",
  },
  {
    q: "Do you supply matching gates?",
    a: "Yes. We can supply pedestrian and driveway gates to match your chosen fencing style and colour.",
  },
  {
    q: "Do you offer supply-only fencing?",
    a: "Yes. We offer both supply-only and supply-and-install options across Auckland.",
  },
  {
    q: "What colours are available?",
    a: "Our fencing systems are available in a range of powder-coated finishes. Contact us to discuss the available colours.",
  },
];

const Fencing = () => {
  useEffect(() => {
    // Links to "#quote" land on the form; otherwise start at the top.
    const target = window.location.hash ? document.getElementById(window.location.hash.slice(1)) : null;
    if (target) setTimeout(() => target.scrollIntoView(), 50);
    else window.scrollTo(0, 0);
  }, []);

  const [filter, setFilter] = useState<FenceUse | "all">("all");
  const [use, setUse] = useState<FenceUse>("boundary");
  const [rangeId, setRangeId] = useState(FENCE_RANGES[0].id);
  const [height, setHeight] = useState(FENCE_RANGES[0].heights[0]);
  const [lengthM, setLengthM] = useState("20");
  const [photoId, setPhotoId] = useState(SWITCHER_STYLES[0]?.id ?? "");

  const shown = filter === "all" ? FENCE_RANGES : FENCE_RANGES.filter((r) => r.uses.includes(filter));
  const forUse = FENCE_RANGES.filter((r) => r.uses.includes(use) && maxCentresMm(r, use) != null);
  const range = forUse.find((r) => r.id === rangeId) ?? forUse[0];
  const heightOk = range && range.heights.includes(height) ? height : range?.heights[0];
  const centres = range ? maxCentresMm(range, use, undefined, heightOk) : null;
  const est = centres ? estimateRun(Number(lengthM), centres) : null;
  const estimateText = useMemo(
    () =>
      range && est
        ? `${range.name}, ${heightOk} high, ${lengthM} m as ${USE_LABEL[use].toLowerCase()}: about ${est.bays} bays and ${est.posts} posts at ${est.centresMm} mm centres`
        : undefined,
    [range, est, heightOk, lengthM, use],
  );

  const chip = (active: boolean) =>
    `px-4 py-2 text-sm font-medium border transition-colors ${active ? "bg-primary text-primary-foreground border-primary" : "bg-background text-foreground border-border hover:border-primary"}`;
  const inputClass = "w-full px-3 py-2 bg-background border border-input focus:border-primary outline-none";

  return (
    <>
      <Seo
        title="Aluminium Fencing Auckland | Boundary & Pool Fences | Balustrading Concepts"
        description="Aluminium fencing in Auckland: aluminium boundary fencing, privacy and slat fencing, pool fencing and matching driveway gates. Supply only or installed."
        path="/fencing"
        jsonLd={{
          "@context": "https://schema.org",
          "@graph": [
            serviceJsonLd(
              "Fencing",
              "Boundary, privacy and pool fencing in aluminium, supplied and installed across Auckland.",
              "/fencing",
            ),
            {
              "@type": "FAQPage",
              mainEntity: FENCING_FAQS.map((f) => ({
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
          <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${heroImage})` }}>
            <div className="absolute inset-0 bg-overlay/50" />
          </div>
          <div className="relative h-full flex items-center justify-center text-center px-6">
            <div className="max-w-5xl">
              <h1 className="text-5xl md:text-7xl font-black text-primary-foreground uppercase tracking-wider mb-6 animate-fade-in">
                Aluminium Fencing Auckland
              </h1>
              <p className="text-xl md:text-2xl text-primary-foreground/90 mb-8 max-w-3xl mx-auto font-light">
                Modern aluminium fencing, designed to complement your home.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button variant="hero" asChild>
                  <a href="#quote">{SHOW_QUICK_ESTIMATE ? "Estimate & Request a Quote" : "Request a Quote"}</a>
                </Button>
                <Button variant="outline" size="lg" className="bg-white text-foreground hover:bg-white/90" asChild>
                  <a href="#ranges">See the fence styles</a>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 bg-background">
          <div className="container mx-auto px-6 grid md:grid-cols-2 gap-12 items-start">
            <div>
              <h2 className="text-3xl font-bold text-foreground mb-6">One fence line, front to back</h2>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                From boundary and privacy fencing to pool enclosures, Balustrading Concepts supplies quality aluminium
                fencing solutions built to look great and stand the test of time.
              </p>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                Choose from a range of contemporary styles, profiles and powder-coated finishes, with matching gates
                available for a seamless finish throughout your property.
              </p>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                Whether you're fencing a new build, upgrading an existing boundary or securing your pool area, we can
                help you find the right solution.
              </p>
              <p className="text-foreground font-semibold mb-6">Supply only or professionally installed across Auckland.</p>
              <div className="bg-primary/10 border-l-4 border-primary p-6">
                <h3 className="font-bold text-foreground mb-2 flex items-center gap-2">
                  <Info className="w-4 h-4" /> Planning your fence
                </h3>
                <ul className="text-muted-foreground text-sm space-y-2 list-disc pl-5">
                  <li>
                    Most fences up to 2.5 m high don't need a building consent, but your district plan may limit the
                    height.{" "}
                    <a
                      href="https://building.govt.nz/projects-and-consents/planning-a-successful-build/scope-and-design/check-if-you-need-consents/building-work-that-doesnt-need-a-building-consent/technical-requirements-for-exempt-building-work/9-fencing-and-restrictions/9-1-fences-hoardings"
                      className="text-primary hover:underline"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Building Performance guidance
                    </a>
                  </li>
                  <li>
                    A pool fence is different: it needs a building consent.{" "}
                    <a
                      href="https://www.building.govt.nz/building-code-compliance/f-safety-of-users/pool-safety/residential-pool-provisions-of-the-building-act-2004-guidance-for-territorial-authorities/building-work-involving-residential-pools"
                      className="text-primary hover:underline"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Pool safety guidance
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            <div className="bg-card p-8 border border-border">
              <h3 className="text-2xl font-bold text-card-foreground mb-1">Why choose Balustrading Concepts</h3>
              <p className="text-primary font-semibold mb-4">Fencing that combines style and durability</p>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                The right fence does more than define a boundary. It adds privacy, security and a finished look to your
                property.
              </p>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                At Balustrading Concepts, we offer aluminium fencing systems designed to suit a variety of homes,
                landscapes and applications.
              </p>
              <ul className="space-y-4 mb-6">
                {[
                  ["Built to last", "Quality aluminium construction that won't rot, warp or rust."],
                  ["Low maintenance", "Durable powder-coated finishes designed for New Zealand conditions."],
                  ["Styles to suit", "From traditional vertical bars to contemporary slat and privacy designs."],
                  ["Matching gates", "Pedestrian and driveway gates designed to complement your fence."],
                  ["Flexible installation", "Suitable for in-ground, concrete and retaining wall installations."],
                  ["One consistent finish", "Coordinate your fencing, gates and balustrades using matching styles and colours."],
                ].map(([title, text]) => (
                  <li key={title} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span className="text-muted-foreground">
                      <strong className="text-foreground">{title}:</strong> {text}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="text-foreground font-semibold">
                Available supply only or with professional installation throughout Auckland.
              </p>
            </div>
          </div>
        </section>

        <section className="py-16 bg-muted/40" id="ranges">
          <div className="container mx-auto px-6">
            <h2 className="text-3xl font-bold text-foreground mb-4">Explore our aluminium fencing range</h2>
            <p className="text-muted-foreground mb-4 leading-relaxed max-w-3xl">
              We offer a selection of Boundaryline aluminium fencing systems, each designed with its own style and
              features.
            </p>
            <p className="text-muted-foreground mb-8 leading-relaxed max-w-3xl">
              Whether you prefer a classic vertical bar design, a modern architectural look or additional privacy,
              there's a solution to suit your property.
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[
                ["DuraPanel", "Strong, versatile aluminium bar fencing with a range of profiles and designs to suit different applications."],
                ["ModePanel", "Contemporary aluminium fin fencing with clean lines and a modern architectural appearance."],
                ["PicketPanel", "A modern take on traditional picket fencing, available in five distinctive styles."],
                ["SleekWall", "A stylish privacy solution featuring horizontal or vertical aluminium slats, or solid screening panels."],
              ].map(([name, text]) => (
                <div key={name} className="bg-card border border-border p-6">
                  <h3 className="text-xl font-bold text-card-foreground mb-2">{name}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{text}</p>
                </div>
              ))}
            </div>
            <p className="text-foreground font-semibold mb-10">
              All systems are available in a selection of powder-coated colours, with matching gates to complete the look.
            </p>
            {SWITCHER_STYLES.length > 0 && (
              <StyleSwitcher
                styles={SWITCHER_STYLES}
                pickedId={photoId}
                onPick={setPhotoId}
                note="Illustrations of each fence style on the same retaining wall. Other colours are available."
              />
            )}
            <div className="flex flex-wrap gap-2 mb-8" role="tablist" aria-label="Filter fence styles">
              <button type="button" className={chip(filter === "all")} onClick={() => setFilter("all")}>
                All
              </button>
              {USES.map((u) => (
                <button key={u} type="button" className={chip(filter === u)} onClick={() => setFilter(u)}>
                  {USE_LABEL[u]}
                </button>
              ))}
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {shown.map((r) => (
                <article key={r.id} className="bg-card border border-border flex flex-col">
                  {cardImage(r.id) && (
                    <img
                      src={cardImage(r.id)}
                      alt={`Boundaryline ${r.name} in black on a retaining wall`}
                      loading="lazy"
                      className="w-full aspect-video object-cover"
                    />
                  )}
                  <div className="p-6 flex flex-col flex-1">
                  <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">{r.material}</p>
                  <h3 className="text-xl font-bold text-card-foreground mb-2">{r.name}</h3>
                  <p className="text-muted-foreground text-sm mb-3">{r.look}</p>
                  <p className="text-sm text-foreground mb-3">Heights: {r.heights.join(", ")} mm</p>
                  <div className="flex flex-wrap gap-1 mb-3">
                    {r.uses.filter((u) => USES.includes(u)).map((u) => (
                      <span key={u} className="text-xs px-2 py-0.5 border border-border text-muted-foreground">
                        {USE_LABEL[u]}
                      </span>
                    ))}
                  </div>
                  {r.notes.length > 0 && (
                    <ul className="text-xs text-muted-foreground list-disc pl-4 space-y-1 mt-auto">
                      {r.notes.map((n) => (
                        <li key={n}>{n}</li>
                      ))}
                    </ul>
                  )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <DesignerBanner project="boundary" />

        <section className="py-16 bg-background" id="colours">
          <div className="container mx-auto px-6 max-w-3xl text-center">
            <h2 className="text-3xl font-bold text-foreground mb-4">Colours to complement your home</h2>
            <p className="text-muted-foreground mb-4 leading-relaxed">
              Choose from a range of durable powder-coated finishes to suit your home's exterior.
            </p>
            <p className="text-muted-foreground mb-4 leading-relaxed">
              Whether you're after classic black, a contemporary architectural finish or a colour that matches your
              existing joinery, we'll help you find the right finish.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              With matching fencing, gates and balustrades available, you can create a consistent look throughout your
              property.
            </p>
          </div>
          <div className="container mx-auto px-6 max-w-5xl mt-10">
            <FenceColourSwatches />
          </div>
        </section>

        {EXAMPLE_PROJECTS.length > 0 && (
          <section className="py-16 bg-muted/40" id="projects">
            <div className="container mx-auto px-6">
              <h2 className="text-3xl font-bold text-foreground mb-4">Recent projects</h2>
              <p className="text-muted-foreground mb-8 leading-relaxed max-w-3xl">
                Fencing, pool fencing, privacy screens and gates we have installed around Auckland.
              </p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {EXAMPLE_PROJECTS.map(({ title, caption, page }) => (
                  <Link key={title} to={`/projects/${page.slug}`} className="group bg-card border border-border block">
                    <img
                      src={page.project.photos[0]}
                      alt={`${caption}, ${title}`}
                      loading="lazy"
                      className="w-full aspect-[4/3] object-cover"
                    />
                    <div className="p-4">
                      <h3 className="font-bold text-card-foreground group-hover:text-primary">{title}</h3>
                      <p className="text-sm text-muted-foreground">{caption}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="py-16 bg-background" id="gates">
          <div className="container mx-auto px-6 grid md:grid-cols-2 gap-12 items-center">
            <img
              src="/images/site/gallery-46.jpg"
              alt="Black aluminium fence and matching gate in front of a new Millwater home"
              className="w-full aspect-[4/3] object-cover border border-border"
              loading="lazy"
            />
            <div>
              <h2 className="text-3xl font-bold text-foreground mb-4">Complete the look with matching gates</h2>
              <p className="text-foreground font-semibold mb-4">A great fence deserves a matching gate.</p>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                We can supply pedestrian and driveway gates designed to complement your chosen fencing style, creating a
                consistent appearance across your property.
              </p>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                From simple pedestrian access to wider driveway entrances, our matching gate solutions combine
                practicality, security and style.
              </p>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Pool gates can also be incorporated into your fencing design, with compliant self-closing and
                self-latching hardware.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button variant="hero" asChild>
                  <a href="#quote">Request a Quote</a>
                </Button>
                <Button variant="outline" size="lg" asChild>
                  <Link to="/gates">More about gates</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section className="py-12 bg-muted/40" id="pool">
          <div className="container mx-auto px-6 text-center">
            <h2 className="text-3xl font-bold text-foreground mb-4">Aluminium pool fencing</h2>
            <p className="text-muted-foreground mb-6 leading-relaxed max-w-3xl mx-auto">
              Our aluminium pool fencing uses the same DuraPanel and ModePanel ranges as our boundary fencing, so your
              pool fence, boundary fence and gates can share one style and colour. Frameless glass pool fencing is also
              available. See every pool fence style around the same pool on our pool fencing page.
            </p>
            <Button variant="hero" asChild>
              <Link to="/pool-fencing#styles">See pool fencing</Link>
            </Button>
          </div>
        </section>

        <BuildingCodeNote path="/fencing" className="bg-background pb-0" />

        <section className="py-16 bg-background" id="faq">
          <div className="container mx-auto px-6 max-w-3xl">
            <h2 className="text-3xl font-bold text-foreground mb-8 text-center">Frequently asked questions</h2>
            <div className="space-y-6">
              {FENCING_FAQS.map((f) => (
                <div key={f.q} className="border-b border-border pb-6">
                  <h3 className="font-bold text-foreground mb-2">{f.q}</h3>
                  <p className="text-muted-foreground leading-relaxed">{f.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16 bg-muted/40" id="quote">
          <div className={`container mx-auto px-6 ${SHOW_QUICK_ESTIMATE ? "grid lg:grid-cols-2 gap-12 items-start" : "max-w-3xl"}`}>
            {SHOW_QUICK_ESTIMATE && (
            <div className="bg-card border border-border p-8">
              <h2 className="text-2xl font-bold text-card-foreground mb-2">Quick estimate</h2>
              <p className="text-muted-foreground text-sm mb-6">
                Counts the panels and posts for a straight run. We confirm corners, gates, slope and price after a site
                measure.
              </p>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1" htmlFor="est-use">
                    What is it for?
                  </label>
                  <select id="est-use" className={inputClass} value={use} onChange={(e) => setUse(e.target.value as FenceUse)}>
                    {USES.map((u) => (
                      <option key={u} value={u}>
                        {USE_LABEL[u]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1" htmlFor="est-range">
                    Fence style
                  </label>
                  <select id="est-range" className={inputClass} value={range?.id} onChange={(e) => setRangeId(e.target.value)}>
                    {forUse.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1" htmlFor="est-height">
                    Height (mm)
                  </label>
                  <select id="est-height" className={inputClass} value={heightOk} onChange={(e) => setHeight(Number(e.target.value))}>
                    {range?.heights.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1" htmlFor="est-length">
                    Length (m)
                  </label>
                  <input id="est-length" type="number" min="0" step="0.1" className={inputClass} value={lengthM} onChange={(e) => setLengthM(e.target.value)} />
                </div>
              </div>
              <div className="mt-6 p-4 bg-primary/10 border-l-4 border-primary" aria-live="polite">
                {est && range ? (
                  <>
                    <p className="text-2xl font-bold text-foreground">
                      {est.bays} panels · {est.posts} posts
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {range.name}, posts at about {est.centresMm} mm centres (max {centres} mm for this use).
                    </p>
                    {use === "pool" && heightOk < 1200 && <p className="text-sm text-red-600 mt-2">A pool fence must be at least 1200 mm high.</p>}
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground">Enter a length to see the panel and post count.</p>
                )}
              </div>
            </div>
            )}

            {!SHOW_QUICK_ESTIMATE && (
              <div className="text-center mb-10">
                <h2 className="text-3xl font-bold text-foreground mb-4">Ready to get started?</h2>
                <p className="text-muted-foreground mb-4 leading-relaxed">
                  Whether you have a complete project planned or are just exploring your options, we'd be happy to help.
                </p>
                <p className="text-muted-foreground mb-4 leading-relaxed">
                  Get in touch with the Balustrading Concepts team to discuss your fencing requirements. We can help you
                  choose the right style, colour and configuration for your property.
                </p>
                <p className="text-foreground font-semibold">Request a quote today.</p>
              </div>
            )}
            <div className="bg-card border border-border p-8">
              <h2 className="text-2xl font-bold text-card-foreground mb-6">Request a fencing quote</h2>
              {SHOW_QUICK_ESTIMATE ? (
                <FencingQuoteForm
                  selectedRange={range?.name}
                  selectedUse={use}
                  selectedHeight={heightOk ? String(heightOk) : undefined}
                  selectedLength={lengthM}
                  estimate={estimateText}
                />
              ) : (
                <FencingQuoteForm />
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
};

export default Fencing;
