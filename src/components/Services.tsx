import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { SERVICES } from "@/content/services";

/** Home page services: the same list as the Services menu, each a photo card linking to its page. */
const Services = () => (
  <section id="services" className="py-16 sm:py-24 bg-background">
    <div className="container mx-auto px-4 sm:px-6">
      <div className="text-center mb-12 sm:mb-16">
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-4 uppercase">Our Services</h2>
        <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto px-4">
          Designed, made and installed by our own Auckland team
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {SERVICES.map((s) => (
          <div
            key={s.href}
            className="group flex flex-col h-full bg-card border border-border overflow-hidden transition-shadow duration-300 hover:shadow-xl"
          >
            <Link to={s.href} className="relative block aspect-[4/3] overflow-hidden bg-muted">
              <img
                src={s.image}
                alt={s.alt}
                width={900}
                height={675}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent" />
              <h3 className="absolute left-5 bottom-4 right-5 text-2xl font-bold text-white drop-shadow">{s.label}</h3>
            </Link>
            <div className="p-6 flex flex-col flex-grow">
              <p className="text-muted-foreground leading-relaxed flex-grow">{s.description}</p>
              {s.types && (
                <ul className="mt-4 flex flex-wrap gap-2 text-sm">
                  {s.types.map((t) => (
                    <li key={t.href}>
                      <Link
                        to={t.href}
                        className="inline-block rounded-full border border-border px-3 py-1 text-foreground hover:border-primary hover:text-primary transition-colors"
                        aria-label={t.label}
                      >
                        {t.label.replace(/ Balustrades$/, "")}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              <Link
                to={s.href}
                className="mt-4 inline-flex items-center gap-1 text-primary font-medium hover:underline"
                aria-label={`Learn more about ${s.label.toLowerCase()}`}
              >
                Learn more <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default Services;
