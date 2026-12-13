import { useEffect } from "react";
import { Link } from "react-router-dom";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import FixedContactButtons from "@/components/FixedContactButtons";
import Seo from "@/components/Seo";
import { PROJECT_TYPES, projectAlt, projectPages } from "@/content/siteImages";

const pages = projectPages();

const Projects = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <Seo
        title="Our Projects | Balustrades, Pool Fences & Commercial Work in Auckland"
        description="Completed glass and aluminium balustrade, pool fence and commercial projects by Balustrading Concepts across Auckland, with photos and the system used on each job."
        path="/projects"
      />
      <Navigation />
      <FixedContactButtons />
      <main className="bg-background text-foreground">
        <div className="container mx-auto px-6 pt-32 pb-20">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Our projects</h1>
          <p className="text-lg text-muted-foreground max-w-3xl mb-12">
            A selection of jobs we've designed, fabricated and installed. Open any project for more photos and the
            system we used.
          </p>
          {PROJECT_TYPES.map((t) => {
            const list = pages.filter((p) => p.type === t.id);
            if (!list.length) return null;
            return (
              <section key={t.id} className="mb-16">
                <h2 className="text-2xl font-bold mb-6">{t.name}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {list.map((p) => (
                    <Link key={p.slug} to={`/projects/${p.slug}`} className="group block">
                      <div className="aspect-[4/3] overflow-hidden rounded-md mb-3">
                        <img
                          src={p.project.photos[0]}
                          alt={projectAlt(p.project)}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <h3 className="font-semibold group-hover:text-primary transition-colors">{p.project.title}</h3>
                      {p.project.style && <p className="text-sm text-muted-foreground">{p.project.style}</p>}
                    </Link>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </main>
      <Footer />
    </>
  );
};

export default Projects;
