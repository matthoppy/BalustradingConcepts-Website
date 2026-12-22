import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { projectAlt, projectPages, type ProjectPage } from "@/content/siteImages";

/**
 * The jobs shown on the home page, first one largest, by their address under /projects/.
 * If one is renamed or removed in the dashboard, the next project in the gallery takes its place.
 */
const FEATURED = ["glass-balustrade", "parnell-project", "taupo-bay-bach", "evril-orr-retirement-home", "aluminium-balustrade"];

export function featuredProjects(pages: ProjectPage[] = projectPages()): ProjectPage[] {
  const chosen = FEATURED.map((slug) => pages.find((p) => p.slug === slug)).filter((p): p is ProjectPage => !!p);
  const rest = pages.filter((p) => !chosen.includes(p));
  return [...chosen, ...rest].slice(0, FEATURED.length);
}

const HomeProjects = () => (
  <section id="gallery" className="py-16 sm:py-24 bg-background scroll-mt-24">
    <div className="container mx-auto px-4 sm:px-6">
      <div className="mb-8 sm:mb-12 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <h2 className="home-heading text-foreground">Our work</h2>
        <Link to="/projects" className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary hover:underline underline-offset-4">
          See all {projectPages().length} projects <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </Link>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-6 sm:gap-x-6 sm:gap-y-8">
        {featuredProjects().map((p, i) => (
          <Link
            key={p.slug}
            to={`/projects/${p.slug}`}
            className={`group flex flex-col ${i === 0 ? "col-span-2 lg:row-span-2" : ""}`}
          >
            <div className={`overflow-hidden bg-muted ${i === 0 ? "aspect-[4/3] lg:aspect-auto lg:flex-1 lg:min-h-0 lg:basis-0" : "aspect-[4/3]"}`}>
              <img
                src={p.project.photos[0]}
                alt={projectAlt(p.project)}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <h3 className="mt-3 font-semibold leading-snug group-hover:text-primary">{p.project.title}</h3>
            {p.project.style && <p className="text-sm text-muted-foreground">{p.project.style}</p>}
          </Link>
        ))}
      </div>
    </div>
  </section>
);

export default HomeProjects;
