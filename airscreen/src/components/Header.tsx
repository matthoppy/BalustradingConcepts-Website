import { useEffect, useRef } from "react";
import { site } from "../data/site";

const links = [
  { href: "/louvre", label: "Louvre" },
  { href: "/slat", label: "Slat" },
  { href: "/#sizes", label: "Sizes" },
  { href: "/#questions", label: "Questions" },
];

export function Header({ path, over }: { path: string; over?: boolean }) {
  const menu = useRef<HTMLDetailsElement>(null);

  // A link to a section of this page leaves the menu open over it otherwise.
  useEffect(() => {
    const close = (e: Event) => {
      const el = menu.current;
      if (!el?.open) return;
      const outside = !el.contains(e.target as Node);
      const followed = (e.target as Element).closest?.("a");
      if (outside || followed || (e as KeyboardEvent).key === "Escape") el.open = false;
    };
    document.addEventListener("click", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", close);
    };
  }, []);

  const current = (href: string) => (href === path ? "page" : undefined);
  return (
    <header className={over ? "header header-over" : "header"}>
      <div className="wrap header-row">
        <a className="header-logo" href="/" aria-label={`${site.name} by ${site.company}, home`}>
          <img src="/brand/airscreen-logo-endorsed-ink.svg" alt="" width={236} height={40} />
        </a>
        <nav className="header-links" aria-label="Main">
          {links.map((l) => (
            <a key={l.href} href={l.href} aria-current={current(l.href)}>
              {l.label}
            </a>
          ))}
          <a className="button button-small" href="/fit">
            Find my size
          </a>
        </nav>
        <details className="menu" ref={menu}>
          <summary>Menu</summary>
          <nav aria-label="Main">
            {links.map((l) => (
              <a key={l.href} href={l.href} aria-current={current(l.href)}>
                {l.label}
              </a>
            ))}
            <a href="/fit">Find my size</a>
            <a href="/#enquire">Ask for a price</a>
          </nav>
        </details>
      </div>
    </header>
  );
}
