import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { CODE_NOTES, codeGuide, codeGuidePath } from "@/content/articles/buildingCode";
import FactTiles from "./FactTiles";

/** The Building Code strip on a product page: the main numbers and a link to the full guide. */
const BuildingCodeNote = ({ path, className = "bg-background" }: { path: string; className?: string }) => {
  const note = CODE_NOTES[path];
  const guide = note && codeGuide(note.guide);
  if (!guide) return null;
  const link = "inline-flex items-center gap-2 font-semibold text-primary hover:underline";
  return (
    <section id="building-code" className={`scroll-mt-24 py-16 ${className}`}>
      <div className="container mx-auto px-6">
        <h2 className="mb-6 text-balance text-3xl font-bold text-foreground">{note.heading}</h2>
        <FactTiles facts={note.facts} />
        <p className="mt-3 text-sm text-muted-foreground">{note.basis}</p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-x-8">
          <Link to={codeGuidePath(guide.slug)} className={link}>
            {guide.h1} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          {note.more && (
            <Link to={note.more.href} className={link}>
              {note.more.label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
};

export default BuildingCodeNote;
