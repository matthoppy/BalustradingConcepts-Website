import { useEffect } from "react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import Seo from "@/components/Seo";
import HandrailDesigner from "@/components/HandrailDesigner";

/**
 * The handrail designer: pick a rail, enter the stair, see it drawn and priced, then order it.
 * The page is the tool, so there is no hero above it.
 *
 * Not launched yet: it is left out of the menu, the sitemap and the prerender, and asks search
 * engines not to index it. Launching means adding it to src/content/services.ts and
 * STATIC_ROUTES in src/entry-server.tsx, and dropping `noindex` here.
 * Then point the handrail guide's `product` in src/content/articles/buildingCode.ts at /handrails.
 */
const Handrails = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <Seo
        title="Handrails Auckland | Design and Price Your Stair Handrail Online"
        description="Design a stair handrail online: wall rails and post rails in stainless or powder coated aluminium. Enter your stair, see it drawn to scale and priced, then order it cut and ready to fit, or installed across Auckland."
        path="/handrails"
        noindex
      />
      <Navigation />
      <main className="bg-background text-foreground">
        <HandrailDesigner />
      </main>
      <Footer />
    </>
  );
};

export default Handrails;
