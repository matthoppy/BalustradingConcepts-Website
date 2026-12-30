import { Fragment, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { keepUnits } from "@/content/articles/types";

const TOKEN = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)]+)\)/g;

/** Text with **bold** and [links](/path): the only markup the guides and posts use. */
const RichText = ({ text: raw }: { text: string }) => {
  const text = keepUnits(raw);
  const parts: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(TOKEN)) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const [whole, bold, label, href] = m;
    if (bold) parts.push(<strong key={m.index} className="font-semibold text-foreground">{bold}</strong>);
    else if (href.startsWith("/"))
      parts.push(<Link key={m.index} to={href} className="text-primary underline underline-offset-2 hover:no-underline">{label}</Link>);
    else
      parts.push(<a key={m.index} href={href} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2 hover:no-underline">{label}</a>);
    last = m.index + whole.length;
  }
  parts.push(text.slice(last));
  return <>{parts.map((p, i) => <Fragment key={i}>{p}</Fragment>)}</>;
};

export default RichText;
