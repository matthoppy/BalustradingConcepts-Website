import { Phone } from "lucide-react";
import { quoteLink } from "@/lib/quoteForm";

/** Call and quote buttons kept at the bottom of the screen on a phone (home page). */
const MobileActionBar = () => (
  <div className="md:hidden fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 bg-background border-t border-border pb-[env(safe-area-inset-bottom)]">
    <a href="tel:+6498288858" className="flex h-16 items-center justify-center gap-2 font-bold text-primary">
      <Phone className="h-5 w-5" aria-hidden="true" /> Call us
    </a>
    <a {...quoteLink} className="flex h-16 items-center justify-center bg-primary font-bold text-primary-foreground">
      Request a quote
    </a>
  </div>
);

export default MobileActionBar;
