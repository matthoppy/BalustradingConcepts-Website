import { sizes } from "../data/covers";
import { site } from "../data/site";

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
                {Array.from({ length: Math.round((s.cover.h - 80) / 88) }, (_, i) => (
                  <rect key={i} x={68} y={-s.cover.h + 62 + i * 88} width={s.cover.w - 136} height={58} opacity={0.82} />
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
              <th scope="col">Fits a heat pump up to</th>
              <th scope="col">Cover, outside</th>
            </tr>
          </thead>
          <tbody>
            {sizes.map((s) => (
              <tr key={s.name}>
                <th scope="row">{s.name}</th>
                <td>
                  {s.max.w} × {s.max.d} × {s.max.h}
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
        Side to side × out from the house × ground to the top, in mm, with the pipes and feet counted. Bigger than these, or a tricky spot?{" "}
        <a href={site.phoneHref}>Call us</a> or <a href="#enquire">send a photo</a>, and we'll make one to measure.
      </p>
    </>
  );
}
