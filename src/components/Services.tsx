import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { SERVICES, type Service } from "@/content/services";

const Photo = ({ s, className }: { s: Service; className: string }) => (
  <Link to={s.href} tabIndex={-1} aria-hidden="true" className={`block overflow-hidden bg-muted ${className}`}>
    <img
      src={s.image}
      alt=""
      width={900}
      height={675}
      loading="lazy"
      decoding="async"
      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
    />
  </Link>
);

/** Home page services: the same list as the Services menu. Balustrades leads, with its types; the rest follow. */
const Services = () => {
  const [lead, ...others] = SERVICES;
  return (
    <section id="services" className="py-16 sm:py-24 bg-secondary scroll-mt-24">
      <div className="container mx-auto px-4 sm:px-6">
        <h2 className="home-heading text-foreground mb-8 sm:mb-12">What we make and install</h2>

        <div className="group grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] bg-background">
          <Photo s={lead} className="aspect-[4/3] lg:aspect-auto lg:h-[460px]" />
          <div className="flex flex-col justify-center p-5 sm:p-10">
            <h3 className="font-display font-bold text-3xl sm:text-4xl">
              <Link to={lead.href} className="hover:text-primary">{lead.label}</Link>
            </h3>
            <p className="mt-3 text-base sm:text-lg text-muted-foreground leading-relaxed">{lead.description}</p>
            <ul className="mt-5 border-b border-border">
              {lead.menuLinks?.map((t) => (
                <li key={t.href} className="border-t border-border">
                  <Link to={t.href} className="flex min-h-[3.25rem] items-center justify-between font-semibold hover:text-primary">
                    {t.label}
                    <ArrowRight className="h-5 w-5 text-primary" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-4 sm:mt-6 grid gap-4 sm:gap-6 md:grid-cols-3">
          {others.map((s) => (
            <div key={s.href} className="group grid grid-cols-[2fr_3fr] md:flex md:flex-col bg-background">
              <Photo s={s} className="h-full md:h-auto md:aspect-[4/3]" />
              <div className="p-4 sm:p-6">
                <h3 className="font-display font-bold text-xl sm:text-2xl">
                  <Link to={s.href} className="inline-flex items-center gap-2 hover:text-primary">
                    {s.label}
                    <ArrowRight className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                  </Link>
                </h3>
                <p className="mt-2 text-sm sm:text-base text-muted-foreground leading-relaxed">{s.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;
