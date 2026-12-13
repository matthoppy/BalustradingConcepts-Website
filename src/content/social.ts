// Social profiles linked from the footer. Keep in step with "sameAs" in index.html.
// Leave a url empty to hide that icon until the profile address is known.
export type SocialLink = { name: "Instagram" | "Facebook" | "Google"; url: string };

export const socialLinks: SocialLink[] = [
  { name: "Instagram", url: "https://www.instagram.com/balustradingconcepts/" },
  { name: "Facebook", url: "" },
  { name: "Google", url: "" },
];

export const activeSocialLinks = () => socialLinks.filter((l) => l.url.trim() !== "");
