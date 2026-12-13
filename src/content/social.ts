// Social profiles linked from the footer. Keep in step with "sameAs" in index.html.
// Leave a url empty to hide that icon until the profile address is known.
export type SocialLink = { name: "Instagram" | "Facebook" | "Google"; url: string };

export const socialLinks: SocialLink[] = [
  { name: "Facebook", url: "https://www.facebook.com/profile.php?id=100063033322045" },
  { name: "Instagram", url: "https://www.instagram.com/balustradingconcepts/" },
  { name: "Google", url: "https://maps.google.com/?cid=2843453306251800440" },
];

export const activeSocialLinks = () => socialLinks.filter((l) => l.url.trim() !== "");
