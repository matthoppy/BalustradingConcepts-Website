import { Mark, Wordmark } from "../components/Logo";
import { colours } from "../data/covers";
import { site } from "../data/site";

const says = [
  ["Snap the label and we'll work out your size.", "Leverage our intelligent sizing solution."],
  ["The front lifts off for a service.", "Seamless access for ongoing maintenance needs."],
  ["Up close, you'll see a little of the unit.", "Completely invisible, guaranteed."],
  ["We check your model before we make it.", "Fits every heat pump on the market."],
];

const palette = [
  { name: "Ink", hex: "#1D2123", rgb: "29 33 35", use: "Logo, words, the one thing to press, and big brand backgrounds like the one above. Taken from the powder-coated cover." },
  { name: "Weatherboard", hex: "#EDF0EF", rgb: "237 240 239", use: "The ground everything sits on." },
  { name: "Clean white", hex: "#F8FAF9", rgb: "248 250 249", use: "Panels, and words on dark." },
  { name: "Steel", hex: "#BFC8C5", rgb: "191 200 197", use: "Rulers and measuring, and the odd panel. Never for words." },
];

export function Brand() {
  return (
    <>
      <section className="on-ink">
        <div className="wrap brand-cover">
          <h1>Brand guide</h1>
          <Wordmark className="brand-word" />
          <p>
            {site.descriptor}. {site.tagline} By {site.company}.
          </p>
        </div>
      </section>

      <section className="section section-white">
        <div className="wrap split">
          <div>
            <h2>The mark</h2>
            <p className="lead">It's the product, drawn as simply as it goes.</p>
          </div>
          <div>
            <svg className="construct" viewBox="-0.05 -0.05 7.1 7.1" aria-label="The mark on its seven by seven grid" role="img">
              {Array.from({ length: 8 }, (_, i) => (
                <path key={i} d={`M${i} 0V7M0 ${i}H7`} stroke="#97a19e" strokeWidth={0.02} />
              ))}
              <g transform="scale(1)">
                <path d="M0 0h7v1h-7zM0 2h3v1h-3zM0 4h3v1h-3zM0 6h3v1h-3zM4 2h1v5h-1zM6 2h1v5h-1z" fill="var(--ink)" />
              </g>
            </svg>
            <p>
              A lid, then louvres on the left and slats on the right: the two designs under one roof. Every bar and every gap is one square of a seven by seven grid, so it stays sharp from a
              browser tab to the side of a van.
            </p>
            <p>In the name, the two E's lose their backs and turn into louvres. That's the only trick. Every other letter is plain.</p>
          </div>
        </div>
        <div className="wrap brand-grid">
          <div>
            <div className="brand-tile on-paper">
              <Mark className="brand-mark" />
            </div>
            <h3>AirScreen</h3>
            <p>The range, the website, profile pictures.</p>
          </div>
          <div>
            <div className="brand-tile on-paper">
              <Mark className="brand-mark" kind="louvre" />
            </div>
            <h3>Louvre</h3>
            <p>Two posts, blades between them, lid on top. Always next to the word Louvre.</p>
          </div>
          <div>
            <div className="brand-tile on-paper">
              <Mark className="brand-mark" kind="slat" />
            </div>
            <h3>Slat</h3>
            <p>Upright slats under the same lid. Always next to the word Slat.</p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>The logo</h2>
          <div className="brand-grid">
            <div>
              <div className="brand-tile section-white">
                <img src="/brand/airscreen-logo-ink.svg" alt="AirScreen logo, dark on light" />
              </div>
              <h3>Dark on light</h3>
              <p>Use this one first.</p>
            </div>
            <div>
              <div className="brand-tile on-ink">
                <img src="/brand/airscreen-logo-white.svg" alt="AirScreen logo, white on dark" />
              </div>
              <h3>White on dark</h3>
              <p>On black, or on the cover itself.</p>
            </div>
            <div>
              <div className="brand-tile on-steel">
                <img src="/brand/airscreen-stacked-ink.svg" alt="AirScreen logo, stacked, on steel" style={{ width: "62%" }} />
              </div>
              <h3>Stacked</h3>
              <p>For square spaces, stickers and signs.</p>
            </div>
          </div>
          <div className="brand-grid">
            <div>
              <div className="brand-tile section-white">
                <img src="/brand/airscreen-logo-endorsed-ink.svg" alt="AirScreen by Balustrading Concepts" />
              </div>
              <h3>With the company name</h3>
              <p>Quotes, invoices, signs and ads. At least 40 px high on screen or 14 mm in print, so the small line stays readable.</p>
            </div>
            <div>
              <h3>Give it room</h3>
              <p>Keep a gap around it as tall as two bars of the mark.</p>
              <h3>Smallest size</h3>
              <p>21 px high on screen, 6 mm high in print. Any smaller, use the mark by itself.</p>
            </div>
            <div>
              <h3>Leave it alone</h3>
              <p>No outlines, shadows, tilts or new colours. Dark or white, nothing else. In a sentence, write AirScreen.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-white">
        <div className="wrap">
          <h2>Colours</h2>
          <ul className="chips">
            {palette.map((c) => (
              <li key={c.hex}>
                <span style={{ background: c.hex }} />
                <h3>{c.name}</h3>
                <p>
                  {c.hex}
                  <br />
                  RGB {c.rgb}
                </p>
                <p>{c.use}</p>
              </li>
            ))}
          </ul>
          <p style={{ marginTop: 32 }}>
            There isn't a bright brand colour, on purpose: the cover is what stands out. Any other colour comes from the picture, or from the powder coat: {colours.map((c) => c.name).join(", ")}.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>Type</h2>
          <p className="type-big">Archivo</p>
          <div className="brand-grid">
            <div>
              <h3>Headings</h3>
              <p>Archivo, a little wide (width 112, weight 580). Sentence case. Keep them short.</p>
            </div>
            <div>
              <h3>Everything else</h3>
              <p>Archivo at its normal width, weight 400. Bolder for labels and buttons.</p>
            </div>
            <div>
              <h3>Sizes</h3>
              <p>Always mm. Width × depth × height, in that order: 1100 × 500 × 875.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-white">
        <div className="wrap split">
          <div>
            <h2>How it talks</h2>
            <p className="lead">Like a good tradie on the phone: plain, short and straight up.</p>
          </div>
          <table className="says">
            <thead>
              <tr>
                <th scope="col">Say</th>
                <th scope="col">Don't say</th>
              </tr>
            </thead>
            <tbody>
              {says.map(([yes, no]) => (
                <tr key={yes}>
                  <td>{yes}</td>
                  <td>{no}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <h2>Out in the world</h2>
          <div className="uses">
            <img src="/brand/post-louvre.jpg" alt="Post: Same heat pump, half bare and half covered" loading="lazy" width={1080} height={1350} />
            <img src="/brand/post-measure.jpg" alt="Post: Snap the label, white on ink" loading="lazy" width={1080} height={1350} />
            <img src="/brand/post-slat.jpg" alt="Post: AirScreen Slat" loading="lazy" width={1080} height={1350} />
            <img src="/brand/label.jpg" alt="Label for the inside of the cover, with size, colour and phone number" loading="lazy" width={1080} height={1350} />
          </div>
          <h3 style={{ marginTop: 32 }}>Logo files</h3>
          <div className="downloads">
            <a className="button button-plain" href="/brand/airscreen-logo-pack.zip" download>
              All logos (SVG and PNG)
            </a>
            <a className="button button-plain" href="https://fonts.google.com/specimen/Archivo">
              Archivo, free from Google Fonts
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
