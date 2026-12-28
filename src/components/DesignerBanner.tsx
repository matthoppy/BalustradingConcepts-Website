import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import balustrade from "@/components/designer/samples/for-balustrade.webp";
import boundary from "@/components/designer/samples/for-boundary.webp";
import pool from "@/components/designer/samples/for-pool.webp";

const FOR = {
  balustrade: { picture: balustrade, title: "Design your balustrade in 3D", words: "Put in your deck and stairs, pick a style and colour, and see it before you ask for a price. It draws pool fences and boundary fences too.", alt: "Framed glass balustrade on a timber deck, drawn in the online designer" },
  pool: { picture: pool, title: "Design your pool fence in 3D", words: "Put in your lengths and gate, pick glass or aluminium, and see it before you ask for a price.", alt: "Frameless glass pool fence with a gate, drawn in the online designer" },
  boundary: { picture: boundary, title: "Design your fence in 3D", words: "Put in your lengths and gate, pick a style and colour, and see it before you ask for a price.", alt: "Black aluminium boundary fence with a gate, drawn in the online designer" },
} as const;

/** The way into the online designer, with a picture it drew itself. */
const DesignerBanner = ({ project, className = "bg-background" }: { project: keyof typeof FOR; className?: string }) => {
  const { picture, title, words, alt } = FOR[project];
  return (
    <section className={`py-12 sm:py-16 ${className}`}>
      <div className="container mx-auto px-4 sm:px-6">
        <div className="grid overflow-hidden bg-primary text-primary-foreground md:grid-cols-2">
          <img src={picture} alt={alt} width={640} height={384} loading="lazy" decoding="async" className="h-full max-h-80 w-full object-cover" />
          <div className="flex flex-col items-start justify-center p-6 sm:p-10">
            <h2 className="text-balance font-display text-2xl font-bold sm:text-3xl">{title}</h2>
            <p className="mt-3 max-w-md leading-relaxed text-primary-foreground/95">{words}</p>
            <Link
              to={`/designer?for=${project}`}
              className="mt-6 inline-flex h-12 items-center gap-2 bg-white px-6 font-bold text-primary transition-colors hover:bg-footer-bg hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              Start designing <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DesignerBanner;
