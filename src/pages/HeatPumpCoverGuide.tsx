import { useEffect } from "react";
import { Link } from "react-router-dom";
import { CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import FixedContactButtons from "@/components/FixedContactButtons";
import Seo, { SITE_URL } from "@/components/Seo";
import { sizesByStyle, RANGE_NAME } from "@/data/heatPumpCovers";

// Long-form buying guide for heat pump covers (the kind of information
// people search for before they buy). Keep it to what we actually build and
// offer: no prices, warranties or test results we can't back up.

const PATH = "/heat-pump-cover-guide";
const sizes = sizesByStyle.Louvre;

const materials = [
  {
    name: "Powder coated aluminium",
    notes: "Won't rot or rust, holds its colour, and only needs a rinse now and then. Our choice for every cover we make.",
  },
  {
    name: "Timber",
    notes: "Looks warm when new but needs oiling or painting, and the gaps between slats close up as it swells.",
  },
  {
    name: "Steel mesh or cages",
    notes: "Strong, but heavy and industrial looking. Mild steel rusts quickly near the coast once the coating is chipped.",
  },
  {
    name: "Plastic clip-on covers",
    notes: "Cheap, but sunlight makes them brittle and fade, and many sit tight against the unit.",
  },
];

const careSteps = [
  "Hose the cover down with fresh water every few months, and more often within a kilometre or so of the sea, where salt builds up.",
  "Wash any marks off with mild soapy water and a soft cloth or sponge.",
  "Don't use solvents, scourers or a water blaster close up: they damage the powder coat.",
  "Clear leaves from around the base and under the lid so the unit can breathe.",
];

const HeatPumpCoverGuide = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <Seo
        title="Heat Pump Cover Guide NZ | Sizes, Clearances & Installation"
        description="How to choose a heat pump cover in New Zealand: how to measure your outdoor unit, the clearances it needs, aluminium vs timber vs plastic, louvre or slat, installation, servicing and care. From the Auckland team that builds them."
        path={PATH}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: "Heat pump cover guide: sizes, clearances and installation",
          description:
            "How to measure for a heat pump cover, what clearances the unit needs, which material to choose, and how covers are installed, serviced and cared for.",
          url: `${SITE_URL}${PATH}`,
          image: `${SITE_URL}/images/heatpump/louvre.webp`,
          author: { "@type": "Organization", name: "Balustrading Concepts NZ Ltd", url: SITE_URL },
          publisher: { "@type": "Organization", name: "Balustrading Concepts NZ Ltd", url: SITE_URL },
          about: { "@type": "Thing", name: "Heat pump cover" },
        }}
      />
      <Navigation />
      <FixedContactButtons />

      <main className="bg-background text-foreground">
        <article className="container mx-auto px-6 pt-32 pb-16 max-w-3xl">
          <p className="text-sm uppercase tracking-wider text-primary mb-3">
            <Link to="/heat-pump-covers" className="hover:underline">Heat pump covers</Link> · Guide
          </p>
          <h1 className="text-4xl md:text-5xl font-bold mb-6">Heat pump cover guide: sizes, clearances and installation</h1>
          <p className="text-lg text-muted-foreground leading-relaxed mb-4">
            A good heat pump cover hides the outdoor unit, keeps sun, leaves and knocks off it, and lets it
            breathe exactly as it would in the open. A bad one traps hot air and makes the unit work harder.
            This guide covers what we check before we build an {RANGE_NAME} cover for an Auckland home.
          </p>
          <img
            src="/images/heatpump/louvre.webp"
            alt="Black aluminium louvre heat pump cover beside a house"
            className="w-full rounded-md my-8"
            loading="lazy"
          />

          <h2 className="text-2xl font-bold mt-10 mb-4">Will a cover affect how my heat pump runs?</h2>
          <p className="text-muted-foreground leading-relaxed mb-4">
            Not if it is sized and built properly. The outdoor unit pulls air in through the back and sides
            and blows it out of the fan at the front. A cover has to leave that path open:
          </p>
          <ul className="space-y-3 mb-4">
            {[
              "An open back, so the unit draws air straight from the gap against the wall.",
              "Louvre blades or slats on the front and sides with open gaps between them, not solid panels or fine mesh.",
              "Room around the unit inside the cover, so warm air leaving the fan isn't pulled straight back in.",
              "A lid that sits clear of the top of the unit.",
            ].map((t) => (
              <li key={t} className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <span className="text-muted-foreground">{t}</span>
              </li>
            ))}
          </ul>
          <p className="text-muted-foreground leading-relaxed mb-4">
            Every heat pump maker publishes clearances in the installation manual for each model. We size our
            covers to keep those clearances, so check your model number before you order, or send it to us
            and we will check it for you.
          </p>

          <h2 className="text-2xl font-bold mt-10 mb-4">How to measure for a heat pump cover</h2>
          <ol className="list-decimal pl-5 space-y-3 mb-4 text-muted-foreground leading-relaxed">
            <li>
              <strong className="text-foreground">Height:</strong> from the ground, or wherever the cover will
              sit, to the top of the unit, including any mounting blocks or feet.
            </li>
            <li>
              <strong className="text-foreground">Width:</strong> across the widest points, including the
              pipework and valves at the side.
            </li>
            <li>
              <strong className="text-foreground">Depth:</strong> from the wall to the front-most point of the
              unit, including the fan guard.
            </li>
            <li>
              <strong className="text-foreground">Look around it:</strong> note downpipes, taps, meter boxes,
              windows and anything else the cover has to clear, and whether the unit sits on a concrete pad,
              pavers, a deck or a wall bracket.
            </li>
          </ol>
          <p className="text-muted-foreground leading-relaxed mb-4">
            Then add room for air and access: at least 130 mm to the width, 90 mm to the depth and 20 mm to
            the height, plus about 100 mm between the back of the cover and the wall, or more if your unit's
            manual asks for it. Compare the result with our standard sizes below.
          </p>

          <h2 className="text-2xl font-bold mt-10 mb-4">Standard heat pump cover sizes</h2>
          <div className="overflow-x-auto mb-4">
            <table className="w-full text-sm border border-border">
              <thead className="bg-secondary">
                <tr>
                  <th className="text-left p-3">Size</th>
                  <th className="text-left p-3">Cover (W x D x H, mm)</th>
                  <th className="text-left p-3">Largest unit (W x D x H, mm)</th>
                </tr>
              </thead>
              <tbody>
                {sizes.map((s) => (
                  <tr key={s.name} className="border-t border-border">
                    <td className="p-3 font-medium">{s.name}</td>
                    <td className="p-3">{s.width} x {s.depth} x {s.height}</td>
                    <td className="p-3">{s.maxUnit.width} x {s.maxUnit.depth} x {s.maxUnit.height}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-muted-foreground leading-relaxed mb-4">
            The same sizes are available in both styles. Twin-fan units, ducted systems, banks of several
            units and tight spots are made to measure.
          </p>

          <h2 className="text-2xl font-bold mt-10 mb-4">Which material is best?</h2>
          <div className="space-y-4 mb-4">
            {materials.map((m) => (
              <div key={m.name}>
                <h3 className="font-semibold">{m.name}</h3>
                <p className="text-muted-foreground leading-relaxed">{m.notes}</p>
              </div>
            ))}
          </div>

          <h2 className="text-2xl font-bold mt-10 mb-4">Louvre or slat?</h2>
          <p className="text-muted-foreground leading-relaxed mb-4">
            Our <strong className="text-foreground">{RANGE_NAME} Louvre</strong> cover uses sloped horizontal blades that hide
            the unit well from the front and shed the rain. The <strong className="text-foreground">Slat</strong>{" "}
            cover uses vertical slats for a lighter, more modern look that sits well beside slat fences and
            vertical cladding. Both are built on the same aluminium frame with the same hidden fixings.
          </p>

          <h2 className="text-2xl font-bold mt-10 mb-4">Colours</h2>
          <p className="text-muted-foreground leading-relaxed mb-4">
            We powder coat in the Dulux colour of your choice. Most people match the window joinery, the roof or
            a dark tone like black or Ironsand so the cover disappears against the house. We confirm the colour
            from a real swatch when we quote.
          </p>

          <h2 className="text-2xl font-bold mt-10 mb-4">How our covers are installed</h2>
          <p className="text-muted-foreground leading-relaxed mb-4">
            Our covers are three-sided: a front panel, two side panels and a lid, with the back open to the
            wall. They are fixed down from the inside to a concrete pad or slab with stainless rods and dome
            nuts, so no screws or brackets show on the outside. If your unit sits on pavers or a deck, tell us
            and we will work out the right fixing. We install across Auckland, or supply the cover flat-packed
            for your own builder.
          </p>

          <h2 className="text-2xl font-bold mt-10 mb-4">Servicing the heat pump</h2>
          <p className="text-muted-foreground leading-relaxed mb-4">
            Heat pumps need servicing, so a cover must not get in the way. On our covers the front panel and the
            lid come off without moving the cover, which gives your technician full access to the unit, the
            valves and the pipework. They go back on in a couple of minutes.
          </p>

          <h2 className="text-2xl font-bold mt-10 mb-4">Looking after your cover</h2>
          <ul className="space-y-3 mb-4">
            {careSteps.map((t) => (
              <li key={t} className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <span className="text-muted-foreground">{t}</span>
              </li>
            ))}
          </ul>

          <div className="rounded-lg bg-primary text-primary-foreground p-8 mt-12 text-center">
            <h2 className="text-2xl font-bold mb-3">Get a heat pump cover quote</h2>
            <p className="mb-6 opacity-90">
              Send us your unit's measurements or model number and a photo, and we'll recommend a size and quote
              it for free.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="outline" size="lg" className="bg-white text-foreground hover:bg-white/90" asChild>
                <Link to="/heat-pump-covers#quote">Request a quote</Link>
              </Button>
              <Button variant="outline" size="lg" className="bg-white text-foreground hover:bg-white/90" asChild>
                <a href="/downloads/heat-pump-covers-brochure.pdf">Download the brochure (PDF)</a>
              </Button>
            </div>
          </div>
        </article>
      </main>

      <Footer />
    </>
  );
};

export default HeatPumpCoverGuide;
