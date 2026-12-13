import { useEffect } from "react";
import { quoteLink } from "@/lib/quoteForm";
import { Link, Navigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import FixedContactButtons from "@/components/FixedContactButtons";
import Seo from "@/components/Seo";
import { projectAlt, projectPages, projectTypeName } from "@/content/siteImages";

const pages = projectPages();

const ProjectDetail = () => {
  const { slug } = useParams();
  const page = pages.find((p) => p.slug === slug);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!page) return <Navigate to="/projects" replace />;

  const { project, type } = page;
  const typeName = projectTypeName(type);
  const where = project.location ? ` in ${project.location}` : "";
  const description =
    project.summary ||
    `${project.style ? `${project.style} ` : ""}${typeName.toLowerCase()} project${where} by Balustrading Concepts: designed, fabricated and installed by our Auckland team.`;
  const related = pages.filter((p) => p.type === type && p.slug !== page.slug).slice(0, 4);

  return (
    <>
      <Seo
        title={`${project.title}${project.style ? ` | ${project.style}` : ""} | Balustrading Concepts`}
        description={description.slice(0, 160)}
        path={`/projects/${page.slug}`}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: project.title,
          about: project.style || typeName,
          image: project.photos.map((src) => `https://www.balustrading.co.nz${src}`),
          creator: { "@type": "HomeAndConstructionBusiness", name: "Balustrading Concepts NZ Ltd", url: "https://www.balustrading.co.nz" },
          ...(project.location ? { locationCreated: { "@type": "Place", name: project.location } } : {}),
        }}
      />
      <Navigation />
      <FixedContactButtons />
      <main className="bg-background text-foreground">
        <div className="container mx-auto px-6 pt-32 pb-20 max-w-5xl">
          <p className="text-sm text-muted-foreground mb-2">
            <Link to="/projects" className="hover:text-primary">Projects</Link> / {typeName}
          </p>
          <h1 className="text-3xl md:text-4xl font-bold mb-6">{project.title}</h1>
          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            {project.style && (
              <div className="rounded-md border p-4">
                <dt className="text-sm text-muted-foreground">System</dt>
                <dd className="font-semibold">{project.style}</dd>
              </div>
            )}
            <div className="rounded-md border p-4">
              <dt className="text-sm text-muted-foreground">Type of work</dt>
              <dd className="font-semibold">{typeName}</dd>
            </div>
            {project.location && (
              <div className="rounded-md border p-4">
                <dt className="text-sm text-muted-foreground">Location</dt>
                <dd className="font-semibold">{project.location}</dd>
              </div>
            )}
          </dl>
          {project.summary && <p className="text-lg text-muted-foreground leading-relaxed mb-10">{project.summary}</p>}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12">
            {project.photos.map((src, i) => (
              <img
                key={src}
                src={src}
                alt={`${projectAlt(project)}, photo ${i + 1}`}
                loading={i < 2 ? "eager" : "lazy"}
                decoding="async"
                className={`w-full rounded-md object-cover ${i === 0 && project.photos.length % 2 === 1 ? "md:col-span-2" : ""}`}
              />
            ))}
          </div>
          <div className="rounded-lg bg-muted p-8 text-center mb-16">
            <h2 className="text-2xl font-bold mb-2">Want something similar?</h2>
            <p className="text-muted-foreground mb-6">Tell us about your project and we'll get back to you with a quote.</p>
            <Button variant="hero" asChild>
              <a {...quoteLink}>Request a quote</a>
            </Button>
          </div>
          {related.length > 0 && (
            <section>
              <h2 className="text-xl font-bold mb-4">More {typeName.toLowerCase()}</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {related.map((p) => (
                  <Link key={p.slug} to={`/projects/${p.slug}`} className="group block">
                    <div className="aspect-[4/3] overflow-hidden rounded-md mb-2">
                      <img src={p.project.photos[0]} alt={projectAlt(p.project)} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    </div>
                    <p className="text-sm font-semibold group-hover:text-primary">{p.project.title}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
};

export default ProjectDetail;
