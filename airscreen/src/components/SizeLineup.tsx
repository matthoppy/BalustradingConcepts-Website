import { FOOTPRINTS, LOUVRE_PITCH, louvres, sizes, type CoverSize, type Footprint } from "../data/covers";
import { site } from "../data/site";
import { maxInPlace } from "../lib/fit";

/** The table is not for data-sheet sizes: the gap behind the unit counts too. */
export const MEASURED_IN_PLACE =
  "Count the pipes, the feet and the gap behind the unit: one that's 285 deep on the maker's sheet usually comes out about 385 from the wall. The cover stands about 100 off the wall as well.";

const widest = Math.max(...sizes.map((s) => s.cover.w));

/** One cover from the front: lid, two posts, and 70 mm louvres up from 60 mm off the ground. */
function Front({ cover: { w, h }, toOrder }: CoverSize) {
  const line = toOrder ? { fill: "none", stroke: "var(--ink)", strokeWidth: 9, strokeDasharray: "30 20" } : { fill: "var(--ink)" };
  return (
    <svg viewBox={`-20 ${-h - 10} ${widest + 40} ${h + 30}`} aria-hidden="true">
      <g transform={`translate(${(widest - w) / 2} 0)`} {...line}>
        <rect x={-4} y={-h} width={w + 8} height={30} />
        {[0, w - 40].map((x) => (
          <rect key={x} x={x} y={30 - h} width={40} height={h - 30} />
        ))}
        {Array.from({ length: louvres(h) }, (_, i) => (
          <rect key={i} x={48} y={-(130 + i * LOUVRE_PITCH)} width={w - 96} height={70} opacity={toOrder ? 0.7 : 0.82} />
        ))}
      </g>
      <path d={`M-20 6H${widest + 20}`} stroke="var(--line-strong)" strokeWidth={8} />
    </svg>
  );
}

export function SizeTable() {
  return (
    <table className="sizes">
      <thead>
        <tr>
          <th scope="col">Size</th>
          <th scope="col">Cover, outside</th>
          <th scope="col">Fits, measured in place, up to</th>
        </tr>
      </thead>
      <tbody>
        {sizes.map((s) => (
          <tr key={s.name}>
            <th scope="row">
              {s.name}
              {s.toOrder && <small> to order</small>}
            </th>
            <td>
              {s.cover.w} × {s.cover.d} × {s.cover.h}
            </td>
            <td>
              {s.max.w} × {maxInPlace(s).d} × {s.max.h}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Every cover side by side from the front, all at one scale. */
export function SizeLineup() {
  return (
    <>
      <p className="lead">
        The letter is the height, and Wide is the same height on a wider cover. You don't have to work it out: <a href="/fit">the size finder</a> tells you which one is
        yours.
      </p>
      <div className="lineups">
        {(Object.keys(FOOTPRINTS) as Footprint[]).map((footprint) => (
          <div key={footprint} className={`lineup lineup-${footprint.toLowerCase()}`}>
            <h3>
              {FOOTPRINTS[footprint].w} mm wide <span>and {FOOTPRINTS[footprint].d} deep</span>
            </h3>
            <ul>
              {sizes
                .filter((s) => s.footprint === footprint)
                .map((s) => (
                  <li key={s.name}>
                    <Front {...s} />
                    {s.name}
                    <small>
                      {s.cover.w} × {s.cover.h}
                    </small>
                    {/* Every caption keeps this line, so the covers all stand on the same ground. */}
                    <small>{s.toOrder ? "To order" : "\u00a0"}</small>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="table-scroll">
        <SizeTable />
      </div>
      <p className="small">
        Side to side × out from the house × ground to the top, in mm. {MEASURED_IN_PLACE} Bigger than these, or a tricky spot?{" "}
        <a href={`mailto:${site.email}`}>Email us</a> or <a href="#enquire">send a photo</a>, and we'll make one to measure.
      </p>
    </>
  );
}
