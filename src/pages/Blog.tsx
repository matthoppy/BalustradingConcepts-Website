import { useEffect } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import FixedContactButtons from "@/components/FixedContactButtons";
import Seo, { SITE_URL } from "@/components/Seo";
import ArticleCard from "@/components/articles/ArticleCard";
import { quoteLink } from "@/lib/quoteForm";
import { CODE_GUIDES, codeGuidePath } from "@/content/articles/buildingCode";
import { POSTS, postPath } from "@/content/articles/blog";

const PATH = "/blog";
const TITLE = "Blog | Balustrade, Pool Fence & Deck Advice | Balustrading Concepts";
const DESCRIPTION = "Straight answers on balustrades, pool fences, decks and glass from the Auckland team that makes and installs them.";

/** Guides that live outside the blog and the Building Code pages. */
const OTHER_GUIDES = [{ href: "/heat-pump-cover-guide", label: "Heat pump cover guide: sizes and clearances" }];

const Blog = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const guides = [...CODE_GUIDES.map((g) => ({ href: codeGuidePath(g.slug), label: g.h1 })), ...OTHER_GUIDES];

  return (
    <>
      <Seo
        title={TITLE}
        description={DESCRIPTION}
        path={PATH}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Blog",
          name: "Balustrading Concepts blog",
          description: DESCRIPTION,
          url: `${SITE_URL}${PATH}`,
          blogPost: POSTS.map((p) => ({
            "@type": "BlogPosting",
            headline: p.h1,
            url: `${SITE_URL}${postPath(p.slug)}`,
            datePublished: p.published,
            image: `${SITE_URL}${p.image.src}`,
          })),
        }}
      />
      <Navigation />
      <FixedContactButtons />
      <main className="bg-background text-foreground">
        <section className="container mx-auto px-6 pb-16 pt-32">
          <h1 className="mb-4 font-display text-4xl font-bold leading-tight md:text-5xl">Blog</h1>
          <p className="mb-10 max-w-2xl text-xl leading-relaxed text-muted-foreground">
            Straight answers on balustrades, pool fences, decks and glass, from the team that makes and installs them. Got a question
            of your own?{" "}
            <a {...quoteLink} className="font-semibold text-primary underline underline-offset-2 hover:no-underline">Ask us</a>.
          </p>
          {/* Two across when three would leave the last post on its own. */}
          <div className={`grid gap-6 sm:grid-cols-2 ${POSTS.length % 3 === 1 ? "" : "lg:grid-cols-3"}`}>
            {POSTS.map((p) => (
              <ArticleCard key={p.slug} article={p} href={postPath(p.slug)} dated />
            ))}
          </div>
        </section>
        <section className="bg-muted/40 py-16">
          <div className="container mx-auto px-6">
            <h2 className="mb-6 font-display text-3xl font-bold">
              <Link to="/building-code" className="hover:text-primary">Building Code guides</Link>
            </h2>
            <ul className="grid gap-x-10 md:grid-cols-2">
              {guides.map((g) => (
                <li key={g.href} className="border-b border-border">
                  <Link to={g.href} className="flex items-center justify-between gap-4 py-4 font-semibold transition-colors hover:text-primary">
                    {g.label} <ArrowRight className="h-4 w-4 flex-shrink-0 text-primary" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
};

export default Blog;
