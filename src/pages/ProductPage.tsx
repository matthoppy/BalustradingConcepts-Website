import { useEffect } from "react";
import { quoteLink } from "@/lib/quoteForm";
import TopRailOptions from "@/components/TopRailOptions";
import SystemCards from "@/components/SystemCards";
import BuildingCodeNote from "@/components/articles/BuildingCodeNote";
import { Link, useLocation } from "react-router-dom";
import { CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import FixedContactButtons from "@/components/FixedContactButtons";
import Seo, { SITE_URL, serviceJsonLd } from "@/components/Seo";
import { BALUSTRADE_TYPES } from "@/content/services";
import { UNEX_GROUP_LABEL, type UnexGroup } from "@/data/unexRange";
import { PRODUCT_PAGES, type ProductPageContent } from "@/content/productPages";
import { projectAlt, projectPages } from "@/content/siteImages";

const projects = projectPages();

const ProductPage = ({ page }: { page: ProductPageContent }) => {
  const { search, hash } = useLocation();
  // ?type=<Unex group id> opens the systems filtered to that group (menu links such as Framed Glass).
  const typeParam = new URLSearchParams(search).get("type");
  const initialGroup = typeParam && typeParam in UNEX_GROUP_LABEL ? UNEX_GROUP_LABEL[typeParam as UnexGroup] : null;

  useEffect(() => {
    const target = hash ? document.getElementById(hash.slice(1)) : null;
    if (target) setTimeout(() => target.scrollIntoView({ behavior: "smooth" }), 50);
    else window.scrollTo(0, 0);
  }, [page.path, search, hash]);

  const examples = projects
    .filter((p) => {
      const text = `${p.project.style} ${p.project.title}`.toLowerCase();
      return page.projectMatch.some((w) => text.includes(w));
    })
    .slice(0, 8);
  const others = PRODUCT_PAGES.filter((p) => p.path !== page.path && !p.hidden);
  // Glass, Aluminium and Mini Post sit under the Balustrades overview page.
  const isBalustradeType = BALUSTRADE_TYPES.some((t) => t.href === page.path);

  return (
    <>
      <Seo
        title={page.title}
        description={page.description}
        path={page.path}
        jsonLd={{
          "@context": "https://schema.org",
          "@graph": [
            serviceJsonLd(page.h1, page.description, page.path),
            ...(isBalustradeType
              ? [
                  {
                    "@type": "BreadcrumbList",
                    itemListElement: [
                      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
                      { "@type": "ListItem", position: 2, name: "Balustrades", item: `${SITE_URL}/balustrades` },
                      { "@type": "ListItem", position: 3, name: page.h1, item: `${SITE_URL}${page.path}` },
                    ],
                  },
                ]
              : []),
            {
              "@type": "FAQPage",
              mainEntity: page.faqs.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
          ],
        }}
      />
      <Navigation />
      <FixedContactButtons />
      <main className="bg-background text-foreground">
        <section className="relative h-screen w-full overflow-hidden">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${page.heroImage})` }}
            role="img"
            aria-label={page.heroAlt}
          >
            <div className="absolute inset-0 bg-overlay/50" />
          </div>
          <div className="relative h-full flex items-center justify-center text-center px-6">
            <div className="max-w-5xl">
              <h1 className="text-5xl md:text-7xl font-black text-primary-foreground uppercase tracking-wider mb-6 animate-fade-in">
                {page.h1}
              </h1>
              <p className="text-xl md:text-2xl text-primary-foreground/90 mb-8 max-w-3xl mx-auto font-light">
                {page.tagline}
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button variant="hero" asChild>
                  <a {...quoteLink}>Request A Quote</a>
                </Button>
                <Button variant="outline" size="lg" className="bg-white text-foreground hover:bg-white/90" asChild>
                  <a href="tel:+6498288858">Call 09 828 8858</a>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-6 py-16">
          <div className="grid lg:grid-cols-5 gap-10 items-start">
            <div className="lg:col-span-3">
              {page.intro.map((p) => (
                <p key={p} className="text-lg text-muted-foreground leading-relaxed mb-4">
                  {p}
                </p>
              ))}
            </div>
            <div className="lg:col-span-2 bg-card border border-border p-8">
              <h2 className="text-2xl font-bold text-card-foreground mb-6">What you get</h2>
              <ul className="space-y-4">
                {page.points.map((p) => (
                  <li key={p} className="flex items-start gap-3">
                    <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span className="text-muted-foreground">{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {page.systems && page.systems.length > 0 && (
          <section id="systems" className="py-16 bg-muted/40 scroll-mt-24">
            <div className="container mx-auto px-6">
              <h2 className="text-3xl font-bold mb-8 text-center">{page.systemsHeading}</h2>
              <SystemCards systems={page.systems} initialGroup={initialGroup} />
            </div>
          </section>
        )}

        {page.topRails && page.topRails.length > 0 && (
          <TopRailOptions codes={page.topRails} intro={page.topRailsIntro} />
        )}

        <BuildingCodeNote path={page.path} />

        {examples.length > 0 && (
          <section className="py-16 bg-muted/40">
            <div className="container mx-auto px-6">
              <h2 className="text-3xl font-bold mb-8">Recent projects</h2>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                {examples.map((p) => (
                  <Link key={p.slug} to={`/projects/${p.slug}`} className="group block">
                    <div className="aspect-[4/3] overflow-hidden rounded-md mb-2">
                      <img src={p.project.photos[0]} alt={projectAlt(p.project)} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    </div>
                    <p className="font-semibold group-hover:text-primary">{p.project.title}</p>
                    {p.project.style && <p className="text-sm text-muted-foreground">{p.project.style}</p>}
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="py-16">
          <div className="container mx-auto px-6 max-w-3xl">
            <h2 className="text-3xl font-bold mb-8">Common questions</h2>
            <div className="space-y-6">
              {page.faqs.map((f) => (
                <div key={f.q}>
                  <h3 className="font-bold text-lg mb-2">{f.q}</h3>
                  <p className="text-muted-foreground leading-relaxed">{f.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="pb-20">
          <div className="container mx-auto px-6">
            <div className="rounded-lg bg-primary text-primary-foreground p-8 md:p-12 text-center">
              <h2 className="text-2xl md:text-3xl font-bold mb-3">Ready to talk about your project?</h2>
              <p className="mb-6 opacity-90">Send us your plans or photos and we'll come back with options and a quote.</p>
              <Button variant="outline" size="lg" className="bg-white text-foreground hover:bg-white/90" asChild>
                <a {...quoteLink}>Request a quote</a>
              </Button>
            </div>
            <p className="text-center text-muted-foreground mt-8">
              Also see:{" "}
              {isBalustradeType && (
                <>
                  <Link to="/balustrades" className="text-primary hover:underline">All balustrades</Link>
                  {" · "}
                </>
              )}
              {others.map((o, i) => (
                <span key={o.path}>
                  <Link to={o.path} className="text-primary hover:underline">{o.navLabel}</Link>
                  {i < others.length - 1 ? " · " : ""}
                </span>
              ))}
              {" · "}
              <Link to="/pool-fencing" className="text-primary hover:underline">Pool Fences</Link>
              {" · "}
              <Link to="/heat-pump-covers" className="text-primary hover:underline">Heat Pump Covers</Link>
              {" · "}
              <Link to="/projects" className="text-primary hover:underline">All projects</Link>
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
};

export default ProductPage;
