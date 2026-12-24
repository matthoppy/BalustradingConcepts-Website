import type { ReactNode } from "react";
import { faqs } from "./data/faqs";
import { site } from "./data/site";
import type { Selection } from "./lib/store";
import { Brand } from "./pages/Brand";
import { Design } from "./pages/Design";
import { Fit } from "./pages/Fit";
import { Home } from "./pages/Home";
import { NotFound, Privacy, Thanks } from "./pages/Simple";

export interface Route {
  title: string;
  description: string;
  page: ReactNode;
  /** The header sits over the picture at the top. */
  overPicture?: boolean;
  /** Reachable by link only: kept out of search and the sitemap. */
  unlisted?: boolean;
  jsonLd?: unknown;
  /** What this page starts the visitor on. */
  start?: Partial<Selection>;
}

export const routes: Record<string, Route> = {
  "/": {
    title: "AirScreen | Architectural heat pump screens",
    description: `${site.tagline} Powder-coated aluminium covers for outdoor heat pumps. Snap your unit's label to find your size.`,
    page: <Home />,
    overPicture: true,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  },
  "/louvre": {
    title: "AirScreen Louvre | Louvred heat pump cover",
    description: "Angled aluminium louvres that screen your heat pump, shed the rain and leave gaps for air. Six standard sizes or made to measure.",
    page: <Design name="Louvre" />,
    overPicture: true,
    start: { design: "Louvre" },
  },
  "/slat": {
    title: "AirScreen Slat | Slatted heat pump cover",
    description: "Slim upright aluminium slats with even gaps, on the same lift-off frame as the Louvre. Six standard sizes or made to measure.",
    page: <Design name="Slat" />,
    overPicture: true,
    start: { design: "Slat" },
  },
  "/fit": {
    title: "Find your heat pump cover size | AirScreen",
    description: "Snap the label, type the model number or use a tape measure. We'll show you which AirScreen goes over your heat pump.",
    page: <Fit />,
  },
  "/privacy": { title: "Privacy | AirScreen", description: "What AirScreen does with your details and photos.", page: <Privacy /> },
  "/thanks": { title: "Thanks | AirScreen", description: "We have your enquiry.", page: <Thanks />, unlisted: true },
  "/brand": { title: "AirScreen brand guide", description: "Logo, colours, type and pictures for AirScreen.", page: <Brand />, unlisted: true },
  "/404": { title: "Page not found | AirScreen", description: "That page isn't here.", page: <NotFound />, unlisted: true },
};
