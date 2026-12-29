import type { Block } from "@/content/articles/types";
import CodeDiagram from "./CodeDiagrams";
import RichText from "./RichText";

const one = (block: Block) => {
  switch (block.kind) {
    case "h2":
      return <h2 className="mt-12 mb-4 text-balance font-display text-2xl font-bold sm:text-3xl">{block.text}</h2>;
    case "p":
      return (
        <p className="mb-4 text-lg leading-relaxed text-muted-foreground">
          <RichText text={block.text} />
        </p>
      );
    case "list": {
      const List = block.ordered ? "ol" : "ul";
      return (
        <List className={`mb-6 space-y-3 pl-6 text-lg leading-relaxed text-muted-foreground marker:text-primary ${block.ordered ? "list-decimal marker:font-bold" : "list-disc"}`}>
          {block.items.map((item) => (
            <li key={item} className="pl-1">
              <RichText text={item} />
            </li>
          ))}
        </List>
      );
    }
    case "table":
      return (
        <div className="my-6 border border-border">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-muted">
                {block.head.map((h) => (
                  <th key={h} scope="col" className="px-3 py-3 text-sm font-bold sm:px-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row) => (
                <tr key={row[0]} className="border-t border-border align-top">
                  {row.map((cell, i) =>
                    i === 0 ? (
                      <th key={i} scope="row" className="px-3 py-3 font-normal text-muted-foreground sm:px-4"><RichText text={cell} /></th>
                    ) : (
                      <td key={i} className="px-3 py-3 font-semibold sm:px-4"><RichText text={cell} /></td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "diagram":
      return <CodeDiagram id={block.id} caption={block.caption} />;
    case "photo":
      return (
        <figure className="my-8">
          <img src={block.src} alt={block.alt} loading="lazy" decoding="async" className="aspect-[3/2] w-full object-cover" />
          <figcaption className="mt-2 text-sm text-muted-foreground">{block.caption}</figcaption>
        </figure>
      );
    case "note":
      return (
        <aside className="my-8 border-l-4 border-primary bg-primary/10 p-6">
          <p className="mb-2 font-bold">{block.title}</p>
          <p className="leading-relaxed text-muted-foreground">
            <RichText text={block.text} />
          </p>
        </aside>
      );
  }
};

const ArticleBody = ({ blocks }: { blocks: Block[] }) => (
  <>
    {blocks.map((block, i) => (
      <div key={i}>{one(block)}</div>
    ))}
  </>
);

export default ArticleBody;
