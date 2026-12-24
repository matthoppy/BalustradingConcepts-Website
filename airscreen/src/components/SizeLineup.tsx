import { sizes } from "../data/covers";
import { site } from "../data/site";
import { maxInPlace } from "../lib/fit";

/** The table is not for data-sheet sizes: the gap behind the unit counts too. */
export const MEASURED_IN_PLACE =
  "Count the pipes, the feet and the gap behind the unit: one that's 285 deep on the maker's sheet usually comes out about 385 from the wall. The cover stands about 100 off the wall as well.";

/** Blades as near 88 mm apart as the height allows, from under the lid to just off the ground. */
const bladeTops = (height: number) => {
  const count = Math.round((height - 80) / 88);
  return Array.from({ length: count }, (_, i) => Math.round(62 - height + (i * (height - 160)) / (count - 1)));
};

/** The six covers side by side from the front, all at one scale. */
export function SizeLineup() {
  return (
    <>
      <ul className="lineup">
        {sizes.map((s) => (
          <li key={s.name}>
            <svg viewBox={`-20 ${-s.cover.h - 10} 1215 ${s.cover.h + 30}`} aria-hidden="true">
              <g transform={`translate(${(1175 - s.cover.w) / 2} 0)`} fill="var(--ink)">
                <rect x={0} y={-s.cover.h} width={s.cover.w} height={34} />
                <rect x={8} y={-s.cover.h + 34} width={48} height={s.cover.h - 34} />
                <rect x={s.cover.w - 56} y={-s.cover.h + 34} width={48} height={s.cover.h - 34} />
                {bladeTops(s.cover.h).map((y) => (
                  <rect key={y} x={68} y={y} width={s.cover.w - 136} height={58} opacity={0.82} />
                ))}
              </g>
              <path d="M-20 6H1195" stroke="var(--line-strong)" strokeWidth={8} />
            </svg>
            {s.name}
          </li>
        ))}
      </ul>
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
      </div>
      <p className="small">
        Side to side × out from the house × ground to the top, in mm. {MEASURED_IN_PLACE} Bigger than these, or a tricky spot?{" "}
        <a href={site.phoneHref}>Call us</a> or <a href="#enquire">send a photo</a>, and we'll make one to measure.
      </p>
    </>
  );
}
