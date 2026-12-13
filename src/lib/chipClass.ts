/** Square filter / tab button used by the style switchers and range filters. */
export const chipClass = (active: boolean) =>
  `px-4 py-2 text-sm font-medium border transition-colors ${active ? "bg-primary text-primary-foreground border-primary" : "bg-background text-foreground border-border hover:border-primary"}`;
