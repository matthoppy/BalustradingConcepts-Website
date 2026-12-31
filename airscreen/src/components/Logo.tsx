import { markPaths, wordmark } from "./logoPaths";

export type MarkKind = keyof typeof markPaths;

/** The square mark: a lid over louvres and slats. "louvre" and "slat" are the two product marks. */
export function Mark({ kind = "both", className }: { kind?: MarkKind; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 7 7" aria-hidden="true" fill="currentColor">
      <path d={markPaths[kind]} />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox={`-1 -2 ${wordmark.width + 2} 104`} aria-hidden="true" fill="currentColor">
      <path d={wordmark.path} />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="logo">
      <Mark className="logo-mark" />
      <Wordmark className="logo-word" />
    </span>
  );
}
