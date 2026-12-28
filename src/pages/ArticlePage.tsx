import { useEffect } from "react";
import { ArrowRight } from "lucide-react";
import { Link, Navigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import FixedContactButtons from "@/components/FixedContactButtons";
import Seo, { SITE_URL } from "@/components/Seo";
import ArticleBody from "@/components/articles/ArticleBody";
import FactTiles from "@/components/articles/FactTiles";
import { quoteLink } from "@/lib/quoteForm";
import { codeGuide, codeGuidePath } from "@/content/articles/buildingCode";
import { post, postPath } from "@/content/articles/blog";
import { keepUnits, longDate, type Article } from "@/content/articles/types";

const COMPANY = { "@type": "Organization", name: "Balustrading Concepts NZ Ltd", url: SITE_URL };

const SECTIONS = {
  guide: { name: "Building Code", home: "/building-code", find: codeGuide, path: codeGuidePath },
  post: { name: "Blog", home: "/blog", find: post, path: postPath },
} as const;

const jsonLd = (article: Article, kind: keyof typeof SECTIONS) => {
  const section = SECTIONS[kind];
  const url = `${SITE_URL}${section.path(article.slug)}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": kind === "post" ? "BlogPosting" : "Article",
        headline: article.h1,
        description: article.description,
        url,
        mainEntityOfPage: url,
        image: `${SITE_URL}${article.image.src}`,
        datePublished: article.published,
        dateModified: article.updated,
        inLanguage: "en-NZ",
        author: COMPANY,
        publisher: { ...COMPANY, logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.png` } },
        citation: article.sources.map((s) => s.url),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: section.name, item: `${SITE_URL}${section.home}` },
          { "@type": "ListItem", position: 3, name: article.h1, item: url },
        ],
      },
      ...(article.faqs
        ? [
            {
              "@type": "FAQPage",
              mainEntity: article.faqs.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
          ]
        : []),
    ],
  };
};

/** One Building Code guide (/building-code/<slug>) or one blog post (/blog/<slug>). */
const ArticlePage = ({ kind }: { kind: keyof typeof SECTIONS }) => {
  const { slug = "" } = useParams();
  const section = SECTIONS[kind];
  const article = section.find(slug);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!article) return <Navigate to={section.home} replace />;

  return (
    <>
      <Seo title={article.title} description={article.description} path={section.path(article.slug)} image={article.image.src} jsonLd={jsonLd(article, kind)} />
      <Navigation />
      <FixedContactButtons />
      <main className="bg-background text-foreground">
        <article className="container mx-auto max-w-3xl px-6 pb-16 pt-32">
          <p className="mb-3 text-sm font-semibold text-primary">
            <Link to={section.home} className="hover:underline">{section.name}</Link>
          </p>
          <h1 className="mb-5 text-balance font-display text-4xl font-bold leading-tight md:text-5xl">{article.h1}</h1>
          <p className="mb-4 text-xl leading-relaxed">{keepUnits(article.answer)}</p>
          <p className="mb-8 text-sm text-muted-foreground">
            {kind === "guide" ? `Rules checked ${longDate(article.updated)}` : longDate(article.published)}
            {kind === "post" && article.updated !== article.published && `. Rules checked again ${longDate(article.updated)}`}
          </p>
          <figure className="mb-8">
            <img src={article.image.src} alt={article.image.alt} className="aspect-[3/2] w-full object-cover" />
            {article.image.caption && <figcaption className="mt-2 text-sm text-muted-foreground">{article.image.caption}</figcaption>}
          </figure>
          {article.facts && <FactTiles facts={article.facts} className="mb-8" />}
          <p className="mb-8 text-lg leading-relaxed">
            We supply and install {article.product.label.toLowerCase()} across Auckland.{" "}
            <a {...quoteLink} className="font-semibold text-primary underline underline-offset-2 hover:no-underline">Send us a photo</a> and
            we'll tell you what yours needs.
          </p>

          <ArticleBody blocks={article.blocks} />

          {article.faqs && (
            <section>
              <h2 className="mb-6 mt-12 font-display text-2xl font-bold sm:text-3xl">Common questions</h2>
              <div className="space-y-6">
                {article.faqs.map((f) => (
                  <div key={f.q}>
                    <h3 className="mb-2 text-lg font-bold">{f.q}</h3>
                    <p className="text-lg leading-relaxed text-muted-foreground">{keepUnits(f.a)}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="mt-12 bg-primary p-6 text-primary-foreground sm:p-10">
            <h2 className="mb-3 text-balance font-display text-2xl font-bold sm:text-3xl">Not sure what yours needs?</h2>
            <p className="mb-6 max-w-xl leading-relaxed text-primary-foreground/95">
              Send us a photo and rough sizes. We'll tell you what suits and what it has to meet, and put a quote together.
            </p>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <Button variant="outline" size="lg" className="bg-white text-foreground hover:bg-white/90" asChild>
                <a {...quoteLink}>Send us an enquiry</a>
              </Button>
              <Link to={article.product.href} className="inline-flex items-center gap-2 py-2 font-semibold underline-offset-4 hover:underline">
                See our {article.product.label.toLowerCase()} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </section>

          {article.related.length > 0 && (
            <section className="mt-12">
              <h2 className="mb-4 font-display text-xl font-bold">Read next</h2>
              <ul className="space-y-2">
                {article.related.map((r) => (
                  <li key={r.href}>
                    <Link to={r.href} className="inline-flex items-center gap-2 py-1 font-semibold text-primary hover:underline">
                      {r.label} <ArrowRight className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="mt-12 border-t border-border pt-8 text-sm leading-relaxed text-muted-foreground">
            <h2 className="mb-3 text-base font-bold text-foreground">Where this comes from</h2>
            <ul className="mb-4 space-y-2">
              {article.sources.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2 hover:no-underline">{s.label}</a>
                  {s.edition && <>. {s.edition}.</>}
                </li>
              ))}
            </ul>
            <p>
              This is a general guide, not advice on your job. Sites and council plans differ, so check with your council or designer
              before you build. <Link to="/building-code" className="text-primary underline underline-offset-2 hover:no-underline">How the Building Code works</Link>
            </p>
          </section>
        </article>
      </main>
      <Footer />
    </>
  );
};

export default ArticlePage;
