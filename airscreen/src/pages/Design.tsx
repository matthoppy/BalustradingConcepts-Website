import { ColourPicker } from "../components/ColourPicker";
import { Mark } from "../components/Logo";
import { srcSet } from "../components/Picture";
import { sizeCode, sizes, type DesignName } from "../data/covers";
import { Built, Enquire } from "./Home";

const copy = {
  Louvre: {
    lead: "Angled aluminium blades, right across the front and both sides.",
    points: [
      ["Hides more", "Each blade slopes down in front of the next gap, so from the path you mostly see cover."],
      ["Sheds the rain", "Water runs off the lid and down the blades to the ground."],
      ["Open to the air", "Gaps between the blades on three sides, open at the back against the house."],
    ],
    facts: ["70 mm blades, about 88 mm apart", "Lid with a slight fall", "Open underneath, no bottom rail"],
    other: { href: "/slat", label: "Slat", text: "Prefer upright lines? Have a look at" },
    alt: "A black AirScreen Louvre over a heat pump beside a white weatherboard house",
  },
  Slat: {
    lead: "Slim upright slats with even gaps, on the same frame as the Louvre.",
    points: [
      ["Lighter to look at", "Upright lines that sit well beside batten screens, fencing and vertical cladding."],
      ["Even gaps all round", "Slats and gaps on the front and both sides, open at the back against the house."],
      ["Honest about it", "You'll catch a little of the unit between the slats. If you want it hidden as much as possible, go for the Louvre."],
    ],
    facts: ["65 mm slats, about 18 mm apart", "Lid with a slight fall", "Same lift-off front and lid as the Louvre"],
    other: { href: "/louvre", label: "Louvre", text: "Want it to hide more? Have a look at" },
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

      <Built />

      <section className="section">
        <div className="wrap split">
          <div>
            <h2>Sizes</h2>
            <p>Width × depth × height in mm, outside. Anything else is made to measure.</p>
            <p>
              <a href="/fit">Work out which one is yours</a>
            </p>
          </div>
          <div className="table-scroll">
            <table className="sizes">
              <thead>
                <tr>
                  <th scope="col">Size</th>
                  <th scope="col">Cover</th>
                  <th scope="col">Code</th>
                </tr>
              </thead>
              <tbody>
                {sizes.map((s) => (
                  <tr key={s.name}>
                    <th scope="row">{s.name}</th>
                    <td>
                      {s.cover.w} × {s.cover.d} × {s.cover.h}
                    </td>
                    <td>{sizeCode(s, name)}</td>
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
