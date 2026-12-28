import { Link } from "react-router-dom";
import { longDate, type Article } from "@/content/articles/types";

/** A guide or post in a list. Posts carry their date; guides don't. */
const ArticleCard = ({ article, href, dated = false }: { article: Article; href: string; dated?: boolean }) => (
  <Link to={href} className="group flex flex-col border border-border bg-card transition-shadow hover:shadow-xl">
    <div className="aspect-[3/2] overflow-hidden bg-muted">
      <img src={article.image.src} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
    </div>
    <div className="flex flex-grow flex-col p-6">
      {dated && <p className="mb-2 text-sm text-muted-foreground">{longDate(article.published)}</p>}
      <h3 className="mb-2 text-balance font-display text-xl font-bold text-card-foreground transition-colors group-hover:text-primary">{article.name}</h3>
      <p className="leading-relaxed text-muted-foreground">{article.description}</p>
    </div>
  </Link>
);

export default ArticleCard;
