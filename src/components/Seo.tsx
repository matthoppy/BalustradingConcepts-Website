import { createContext, useContext, useEffect } from "react";
import { useLocation } from "react-router-dom";

export const SITE_URL = "https://www.balustrading.co.nz";
const SITE_NAME = "Balustrading Concepts NZ";
/** Shared-link picture for pages without their own, as in index.html. */
const DEFAULT_IMAGE = "https://balustrading.co.nz/logo.png";

interface SeoProps {
  title: string;
  description: string;
  /** Path for the canonical URL, e.g. "/balustrades". Defaults to current path. */
  path?: string;
  noindex?: boolean;
  /** Site path of the picture shown when the link is shared, e.g. "/images/site/hero.jpg". */
  image?: string;
  /** Optional page-specific JSON-LD structured data */
  jsonLd?: object;
}

const upsertMeta = (attr: "name" | "property", key: string, content: string) => {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
};

export interface SeoHead {
  title: string;
  description: string;
  canonicalUrl: string;
  noindex?: boolean;
  imageUrl?: string;
  jsonLd?: object;
}

/** Set only by the build-time prerender: collects the page's head tags while it renders to HTML. */
export const SeoCollectorContext = createContext<((head: SeoHead) => void) | null>(null);

const Seo = ({ title, description, path, noindex, image, jsonLd }: SeoProps) => {
  const location = useLocation();
  const canonicalUrl = `${SITE_URL}${path ?? location.pathname}`;
  const imageUrl = image && `${SITE_URL}${image}`;
  const collect = useContext(SeoCollectorContext);
  if (collect) collect({ title, description, canonicalUrl, noindex, imageUrl, jsonLd });

  useEffect(() => {
    document.title = title;
    upsertMeta("name", "description", description);
    upsertMeta("property", "og:title", title);
    upsertMeta("property", "og:description", description);
    upsertMeta("property", "og:url", canonicalUrl);
    upsertMeta("property", "og:site_name", SITE_NAME);
    upsertMeta("name", "twitter:title", title);
    upsertMeta("name", "twitter:description", description);
    upsertMeta("property", "og:image", imageUrl ?? DEFAULT_IMAGE);
    upsertMeta("name", "twitter:image", imageUrl ?? DEFAULT_IMAGE);
    upsertMeta("name", "robots", noindex ? "noindex, nofollow" : "index, follow");

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", canonicalUrl);

    let script: HTMLScriptElement | null = null;
    if (jsonLd) {
      script = document.createElement("script");
      script.type = "application/ld+json";
      script.id = "page-jsonld";
      document.getElementById("page-jsonld")?.remove();
      script.textContent = JSON.stringify(jsonLd);
      document.head.appendChild(script);
    }

    return () => {
      script?.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, description, canonicalUrl, noindex, imageUrl, JSON.stringify(jsonLd)]);

  return null;
};

export const serviceJsonLd = (name: string, description: string, path: string) => ({
  "@context": "https://schema.org",
  "@type": "Service",
  name,
  description,
  url: `${SITE_URL}${path}`,
  areaServed: { "@type": "City", name: "Auckland" },
  provider: {
    "@type": "HomeAndConstructionBusiness",
    name: "Balustrading Concepts NZ Ltd",
    url: SITE_URL,
    telephone: "+64-9-828-8858",
  },
});

export default Seo;
