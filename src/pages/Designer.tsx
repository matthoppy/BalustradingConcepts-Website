import { Phone } from "lucide-react";
import { Link } from "react-router-dom";
import logo from "@/assets/logo.png";
import DesignerApp from "@/components/designer/DesignerApp";
import Seo from "@/components/Seo";

/**
 * Not launched yet: noindex, and left out of the menu, the sitemap and the prerender
 * (STATIC_ROUTES in src/entry-server.tsx) until Matt says so.
 */
const Designer = () => (
  <>
    <Seo
      title="Design your balustrade or pool fence | Balustrading Concepts NZ"
      description="Draw your deck, stairs or pool, pick a style and colour, see it in 3D and send it to us for a price."
      path="/designer"
      noindex
    />
    {/* A slim bar instead of the full menu, so a phone screen is left for the drawing. */}
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      <div className="flex h-14 items-center gap-3 px-4 lg:h-16 lg:px-6">
        <Link to="/" aria-label="Balustrading Concepts home" className="shrink-0">
          <img src={logo} alt="Balustrading Concepts" className="h-10 w-auto lg:h-12" />
        </Link>
        <h1 className="min-w-0 flex-1 truncate text-sm font-bold uppercase lg:text-lg">Design yours</h1>
        <a href="tel:+6498288858" className="flex min-h-[44px] items-center gap-2 text-sm font-semibold text-primary">
          <Phone className="h-4 w-4" aria-hidden="true" /> <span className="hidden sm:inline">09 828 8858</span>
          <span className="sm:hidden">Call us</span>
        </a>
      </div>
    </header>
    <main>
      <DesignerApp />
    </main>
  </>
);

export default Designer;
