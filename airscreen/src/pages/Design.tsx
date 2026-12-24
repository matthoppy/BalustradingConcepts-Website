import { ColourPicker } from "../components/ColourPicker";
import { Mark } from "../components/Logo";
import { srcSet } from "../components/Picture";
import { MEASURED_IN_PLACE } from "../components/SizeLineup";
import { maxInPlace } from "../lib/fit";
import { sizes, type DesignName } from "../data/covers";
import { Built, Enquire } from "./Home";

const copy = {
  Louvre: {
    lead: "Angled aluminium blades, right across the front and both sides.",
    points: [
      ["Level lines", "The blades run the same way as weatherboards and decking, so the cover sits quietly beside them."],
      ["Sheds the rain", "Water runs off the lid and down the blades to the ground."],
      ["The wider gaps", "There's more space between the blades than between the slats. Up close, you'll see a little of the unit through them."],
    ],
    facts: ["70 mm angled blades, about 90 mm apart", "Lid slopes slightly so water runs off", "Open underneath, no bottom rail"],
    other: { href: "/slat", label: "Slat", text: "Want it more closed in? Have a look at" },
    alt: "A black AirScreen Louvre over a heat pump beside a white weatherboard house",
  },
  Slat: {
    lead: "Upright slats with slim, even gaps, in the same sizes and colours as the Louvre.",
    points: [
      ["Hides the most", "The gaps are slim, so from the path you mostly see slats."],
      ["Goes with battens", "Upright lines sit well beside batten screens, fencing and vertical cladding."],
      ["Gaps set for your unit", "Slat is the newer of the two. We settle the final gap with your heat pump in mind before we make it."],
    ],
    facts: ["Flat slats on the front and both sides", "Lid slopes slightly so water runs off", "Same lift-off front and lid as the Louvre"],
    other: { href: "/louvre", label: "Louvre", text: "Prefer level lines and wider gaps? Have a look at" },
    alt: "A black AirScreen Slat over a heat pump beside a white weatherboard house",
  },
} as const;

export function Design({ name }: { name: DesignName }) {
  const c = copy[name];
  const slug = name.toLowerCase();
  return (
    <>
      <section className="hero hero-design">
        <div className="hero-pictures">
          <picture className="is-on">
            <source media="(min-width: 800px)" srcSet={srcSet(`wide-${slug}`, [1400, 2240])} sizes="100vw" width={2240} height={1260} />
            <img src={`/images/tall-${slug}-1080.webp`} srcSet={srcSet(`tall-${slug}`, [720, 1080])} sizes="135vw" width={1080} height={1620} alt={c.alt} />
          </picture>
        </div>
        <div className="wrap hero-text">
          <h1>
            <Mark kind={slug as "louvre" | "slat"} className="hero-mark" />
            AirScreen {name}
          </h1>
          <p>{c.lead}</p>
          <div className="hero-actions">
            <a className="button" href="/fit">
              Find my size
            </a>
          </div>
        </div>
      </section>

      <section className="section section-white">
        <div className="wrap split">
          <h2>What you get</h2>
          <div>
            <dl className="points">
              {c.points.map(([title, text]) => (
                <div key={title}>
                  <dt>{title}</dt>
                  <dd>{text}</dd>
                </div>
              ))}
            </dl>
            <ul className="facts">
              <li>Powder-coated aluminium</li>
              {c.facts.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>{name} in your colour</h2>
          <ColourPicker only={name} />
        </div>
      </section>

      <Built design={name} />

      <section className="section">
        <div className="wrap split">
          <div>
            <h2>Sizes</h2>
            <p>Side to side × out from the house × ground to the top, in mm. {MEASURED_IN_PLACE} Anything else is made to measure.</p>
            <p>
              <a href="/fit">Work out which one is yours</a>
            </p>
          </div>
          <div className="table-scroll">
            <table className="sizes">
              <thead>
                <tr>
                  <th scope="col">Size</th>
                  <th scope="col">Fits, measured in place, up to</th>
                  <th scope="col">Cover, outside</th>
                </tr>
              </thead>
              <tbody>
                {sizes.map((s) => (
                  <tr key={s.name}>
                    <th scope="row">{s.name}</th>
                    <td>
                      {s.max.w} × {maxInPlace(s).d} × {s.max.h}
                    </td>
                    <td>
                      {s.cover.w} × {s.cover.d} × {s.cover.h}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p>
              {c.other.text} <a href={c.other.href}>AirScreen {c.other.label}</a>.
            </p>
          </div>
        </div>
      </section>

      <Enquire />
    </>
  );
}
