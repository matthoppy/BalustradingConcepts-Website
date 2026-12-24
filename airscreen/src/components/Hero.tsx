import { useEffect, useState } from "react";
import { site } from "../data/site";
import { srcSet } from "./Picture";
import { Segmented } from "./Segmented";

type View = "bare" | "louvre" | "slat";

const views: { value: View; label: string; alt: string }[] = [
  { value: "bare", label: "No cover", alt: "A bare white heat pump against a weatherboard wall" },
  { value: "louvre", label: "Louvre", alt: "The same heat pump inside a black AirScreen Louvre cover" },
  { value: "slat", label: "Slat", alt: "The same heat pump inside a black AirScreen Slat cover" },
];

export function Hero() {
  const [view, setView] = useState<View>("louvre");
  // The one being covered stays underneath while the new one comes down over it.
  const [under, setUnder] = useState<View | null>(null);
  const [ready, setReady] = useState(false);

  // The other two pictures load once the page has settled.
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 1200);
    return () => clearTimeout(t);
  }, []);

  const change = (next: View) => {
    setReady(true);
    setUnder(view);
    setView(next);
  };

  return (
    <section className="hero" aria-label="AirScreen">
      <div className="hero-pictures">
        {views.map((v) =>
          v.value === view || ready ? (
            <picture key={v.value} className={v.value === view ? "is-on" : v.value === under ? "is-under" : "is-off"}>
              <source media="(min-width: 800px)" srcSet={srcSet(`wide-${v.value}`, [1400, 2240])} sizes="100vw" width={2240} height={1260} />
              <img
                src={`/images/tall-${v.value}-1080.webp`}
                srcSet={srcSet(`tall-${v.value}`, [720, 1080])}
                sizes="135vw"
                width={1080}
                height={1620}
                alt={v.value === view ? v.alt : ""}
              />
            </picture>
          ) : null,
        )}
      </div>
      <div className="wrap hero-text">
        <h1>
          Designed to conceal. <span>Engineered to breathe.</span>
        </h1>
        <p>AirScreen is a powder-coated aluminium cover for your outdoor heat pump. Two designs, six standard sizes, or made to fit yours.</p>
        <div className="hero-actions">
          <a className="button" href="#fit">
            Find my size
          </a>
          <a className="button button-plain" href="#designs">
            See both designs
          </a>
        </div>
      </div>
      <div className="wrap hero-switch">
        <Segmented legend="Show the heat pump with" name="hero-view" value={view} options={views} onChange={change} />
        <a className="button" href="#fit">
          Find my size
        </a>
      </div>
      <p className="sr-only">By {site.company}</p>
    </section>
  );
}
