import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import FixedContactButtons from "@/components/FixedContactButtons";
import Seo, { SITE_URL } from "@/components/Seo";
import ArticleCard from "@/components/articles/ArticleCard";
import { CODE_GUIDES, codeGuidePath } from "@/content/articles/buildingCode";
import { POSTS, postPath } from "@/content/articles/blog";
import { quoteLink } from "@/lib/quoteForm";
import { keepUnits, longDate } from "@/content/articles/types";

const PATH = "/building-code";
const TITLE = "NZ Building Code Rules for Balustrades, Pool Fences & More";
const DESCRIPTION =
  "Plain guides to the New Zealand Building Code for balustrades, handrails, pool fences, boundary fences and heat pump covers, checked against the current documents.";

/** The sizes people look up most, each linking to the guide that explains it. */
const AT_A_GLANCE = [
  {
    heading: "Minimum height",
    rows: [
      { what: "Deck or balcony balustrade at a house", rule: "1000 mm", slug: "balustrades" },
      { what: "Stair balustrade", rule: "900 mm", slug: "balustrades" },
      { what: "Balustrade in a commercial building", rule: "1100 mm", slug: "balustrades" },
      { what: "Stair handrail (1000 mm at most)", rule: "900 mm", slug: "handrails" },
      { what: "Pool fence", rule: "1200 mm", slug: "pool-fences" },
      { what: "Pool fence on the boundary", rule: "1800 mm", slug: "pool-fences" },
    ],
  },
  {
    heading: "Maximum height",
    rows: [
      { what: "Side or back fence in Auckland's main housing zones", rule: "2 m", slug: "fences" },
      { what: "Solid front fence in the same zones", rule: "1.4 m", slug: "fences" },
      { what: "Any fence without a building consent", rule: "2.5 m", slug: "fences" },
    ],
  },
];

const checked = CODE_GUIDES.map((g) => g.updated).sort()[0];

const BuildingCode = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <Seo
        title={TITLE}
        description={DESCRIPTION}
        path={PATH}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: TITLE,
          description: DESCRIPTION,
          url: `${SITE_URL}${PATH}`,
          hasPart: CODE_GUIDES.map((g) => ({ "@type": "Article", headline: g.h1, url: `${SITE_URL}${codeGuidePath(g.slug)}` })),
        }}
      />
      <Navigation />
      <FixedContactButtons />
      <main className="bg-background text-foreground">
        <section className="container mx-auto px-6 pb-16 pt-32">
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-16 lg:pr-12">
            <div>
              <h1 className="mb-5 text-balance font-display text-4xl font-bold leading-tight md:text-5xl">The Building Code, in plain words</h1>
              <p className="mb-4 text-xl leading-relaxed">
                How high, how wide and when you need consent, for everything we make.
              </p>
              <p className="mb-4 max-w-xl text-lg leading-relaxed text-muted-foreground">
                The Building Code says what a building has to do, such as stop people falling off a deck. It mostly doesn't give sizes.
                Those are in documents called Acceptable Solutions. Follow one and your council has to accept that part as meeting the
                Code.
              </p>
              <p className="max-w-xl text-lg leading-relaxed text-muted-foreground">
                Something different can still comply, but you have to prove it, usually with an engineer.
              </p>
              <p className="mt-4 max-w-xl text-lg leading-relaxed">
                We supply and install all of these across Auckland.{" "}
                <a {...quoteLink} className="font-semibold text-primary underline underline-offset-2 hover:no-underline">Send us a photo</a> and
                we'll tell you what yours needs.
              </p>
            </div>
            <div className="border border-border">
              <table className="w-full border-collapse text-left">
                <caption className="sr-only">The sizes people ask about most</caption>
                {AT_A_GLANCE.map((group) => (
                  <tbody key={group.heading} className="border-t border-border first-of-type:border-t-0">
                    <tr className="bg-muted">
                      <th scope="rowgroup" colSpan={2} className="px-4 py-3 font-bold">{group.heading}</th>
                    </tr>
                    {group.rows.map((r) => (
                      <tr key={r.what} className="border-t border-border">
                        <th scope="row" className="px-4 py-2.5 font-normal">
                          <Link to={codeGuidePath(r.slug)} className="text-primary underline-offset-2 hover:underline">{keepUnits(r.what)}</Link>
                        </th>
                        <td className="whitespace-nowrap px-4 py-2.5 text-right font-semibold">{keepUnits(r.rule)}</td>
                      </tr>
                    ))}
                  </tbody>
                ))}
              </table>
              <p className="border-t border-border px-4 py-3 text-sm text-muted-foreground">
                Each one links to the full guide. Checked {longDate(checked)}.
              </p>
            </div>
          </div>
        </section>

        <section className="bg-muted/40 py-16">
          <div className="container mx-auto px-6">
            <h2 className="mb-8 font-display text-3xl font-bold">Pick what you're building</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {CODE_GUIDES.map((g) => (
                <ArticleCard key={g.slug} article={g} href={codeGuidePath(g.slug)} />
              ))}
              <div className="flex flex-col items-start justify-center bg-primary p-6 text-primary-foreground sm:p-8">
                <h3 className="mb-3 font-display text-2xl font-bold">Not sure which rules apply?</h3>
                <p className="mb-6 leading-relaxed text-primary-foreground/95">Send us a photo and rough sizes and we'll tell you what it has to meet.</p>
                <Button variant="outline" size="lg" className="bg-white text-foreground hover:bg-white/90" asChild>
                  <a {...quoteLink}>Send us an enquiry</a>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section className="py-16">
          <div className="container mx-auto px-6">
            <h2 className="mb-8 font-display text-3xl font-bold">From the blog</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {POSTS.slice(0, 3).map((p) => (
                <ArticleCard key={p.slug} article={p} href={postPath(p.slug)} dated />
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
};

export default BuildingCode;
