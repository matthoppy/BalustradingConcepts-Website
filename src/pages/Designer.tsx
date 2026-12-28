import { lazy, Suspense } from "react";
import { Phone } from "lucide-react";
import { Link } from "react-router-dom";
import logo from "@/assets/logo.png";
import Seo from "@/components/Seo";

// The designer is its own bundle: nobody else on the site downloads it.
const DesignerApp = lazy(() => import("@/components/designer/DesignerApp"));

const Designer = () => (
  <>
    <Seo
      title="Design Your Balustrade, Pool Fence or Fence Online | Balustrading Concepts NZ"
      description="Draw your deck, stairs, pool or boundary, pick a balustrade or fence style and colour, see it in 3D and send it to us for a price."
      path="/designer"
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
      {/* This is also what search engines read, as the designer itself only runs in a browser. */}
      <Suspense
        fallback={
          <div className="max-w-2xl p-6 text-muted-foreground">
            <p className="font-semibold text-foreground">Loading the designer</p>
            <p className="mt-3">
              Draw your balustrade, pool fence or boundary fence in four steps. Put in your lengths, stairs and gates, pick a glass or aluminium style and a
              powder coat colour, and see it in 3D. Then send it to us for a price. We measure on site before anything is made.
            </p>
          </div>
        }
      >
        <DesignerApp />
      </Suspense>
    </main>
  </>
);

export default Designer;
