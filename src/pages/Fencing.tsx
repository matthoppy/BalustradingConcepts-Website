import { useEffect, useMemo, useState } from "react";
import { CheckCircle, Info } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import FixedContactButtons from "@/components/FixedContactButtons";
import FencingQuoteForm from "@/components/FencingQuoteForm";
import Seo, { serviceJsonLd } from "@/components/Seo";
import StyleSwitcher from "@/components/StyleSwitcher";
import { FENCE_PHOTOS, POOL_PHOTOS } from "@/data/fencingPhotos";
import { imageUrl, siteImages } from "@/content/siteImages";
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

const POOL_STYLES = FENCE_RANGES.filter((r) => r.uses.includes("pool") && POOL_PHOTOS[r.id]).map((r) => {
  const photo = POOL_PHOTOS[r.id];
  return {
    id: r.id,
    name: photo.short,
    label: r.name,
    caption: r.look,
    image: photo.image,
    alt: `Boundaryline ${r.name} pool fence fixed to a timber deck around a pool`,
  };
});
// Glass is our own pool fencing (see /pool-fencing), not a Boundaryline range.
POOL_STYLES.push({
  id: "glass",
  name: "Glass",
  label: "Frameless Glass",
  caption: "Clear toughened glass held on black mini posts, with a glass gate",
  image: "/images/fencing/pool-glass.webp",
  alt: "Frameless glass pool fence on black mini posts fixed to a timber deck around a pool",
});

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
  const [poolId, setPoolId] = useState(POOL_STYLES[0]?.id ?? "");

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
        description="Aluminium and steel boundary, privacy and pool fences with matching gates. Supplied and installed across Auckland."
        path="/fencing"
        jsonLd={serviceJsonLd(
          "Fencing",
          "Boundary, privacy and pool fencing in aluminium and steel, supplied and installed across Auckland.",
          "/fencing",
        )}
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
                Fencing
              </h1>
              <p className="text-xl md:text-2xl text-primary-foreground/90 mb-8 max-w-3xl mx-auto font-light">
                Boundary, privacy and pool fences in aluminium and steel, with gates made to match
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
                We supply and install the Boundaryline fencing systems: DuraPanel, ModePanel and PicketPanel aluminium,
                SleekWall slat and solid screens, and ColourPanel, ColourSlat and SmartWall steel fences. Gates are
                made to match.
              </p>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                We can carry one look and one colour from the street boundary to the pool.
              </p>
              <div className="bg-primary/10 border-l-4 border-primary p-6">
                <h3 className="font-bold text-foreground mb-2 flex items-center gap-2">
                  <Info className="w-4 h-4" /> Good to know
                </h3>
                <ul className="text-muted-foreground text-sm space-y-2 list-disc pl-5">
                  <li>Most fences up to 2.5 m high do not need a building consent, but your district plan may limit height on a boundary or the road front.</li>
                  <li>Under the Fencing Act 1978 a neighbour can be asked to share the cost of an adequate boundary fence. Give them notice before you start.</li>
                  <li>A pool fence must be at least 1.2 m high with self-closing, self-latching gates (NZBC F9).</li>
                </ul>
              </div>
            </div>

            <div className="bg-card p-8 border border-border">
              <h3 className="text-2xl font-bold text-card-foreground mb-6">Why fence with us</h3>
              <ul className="space-y-4">
                {[
                  "Aluminium that will not rot, warp or rust, powder coated to suit",
                  "Steel privacy panels that look the same on both sides",
                  "Posts set in-ground or fixed to concrete and retaining walls",
                  "Matching pedestrian and driveway gates",
                  "Fencing and balustrades from one team, one colour",
                  "Supply only, or supplied and installed across Auckland",
                ].map((f) => (
                  <li key={f} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span className="text-muted-foreground">{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="py-16 bg-muted/40" id="ranges">
          <div className="container mx-auto px-6">
            <h2 className="text-3xl font-bold text-foreground mb-6">Fence styles</h2>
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

        <section className="py-16 bg-background" id="pool">
          <div className="container mx-auto px-6">
            <h2 className="text-3xl font-bold text-foreground mb-4">Pool fencing</h2>
            <p className="text-muted-foreground mb-8 leading-relaxed max-w-3xl">
              A pool fence has to be at least 1.2 m high, with a gate that closes and latches by itself (NZBC F9). Our
              aluminium fences and frameless glass do that without closing in the pool, and both can be fixed to a
              timber deck, to concrete or set in the ground. Pick a style to see it around the same pool.
            </p>
            {POOL_STYLES.length > 0 && (
              <StyleSwitcher
                styles={POOL_STYLES}
                pickedId={poolId}
                onPick={setPoolId}
                note="Illustrations of each pool fence style, fixed to the same timber deck. Other colours are available."
              />
            )}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="hero" asChild>
                <a href="#quote">Request a Quote</a>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <a href="#ranges" onClick={() => setFilter("pool")}>
                  See the pool fence details
                </a>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link to="/pool-fencing">More on glass pool fencing</Link>
              </Button>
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
