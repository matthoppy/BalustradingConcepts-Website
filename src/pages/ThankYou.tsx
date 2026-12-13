import { useEffect } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Phone } from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import FixedContactButtons from "@/components/FixedContactButtons";
import Seo from "@/components/Seo";

// Shown after any quote form is sent. Google Ads / Meta count a lead when this page loads,
// so every form must navigate here on success (see THANK_YOU_PATH).
export const THANK_YOU_PATH = "/thank-you";

const ThankYou = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <Seo
        title="Thanks for your enquiry | Balustrading Concepts NZ"
        description="We've received your quote request and will be in touch soon."
        path={THANK_YOU_PATH}
        noindex
      />
      <Navigation />
      <FixedContactButtons />
      <main className="bg-background text-foreground">
        <div className="container mx-auto px-6 pt-32 pb-24 max-w-2xl text-center">
          <CheckCircle2 className="mx-auto h-16 w-16 text-primary mb-6" aria-hidden="true" />
          <h1 className="text-3xl md:text-4xl font-bold mb-4">Thanks, we've got your request</h1>
          <p className="text-lg text-muted-foreground mb-2">
            Your enquiry is with our team. We'll be in touch soon to talk through your project and arrange a quote.
          </p>
          <p className="text-muted-foreground mb-10">
            We've also emailed you a copy. Office hours are Monday to Friday, 7:00 AM to 2:30 PM.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="tel:+6498288858"
              className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-6 py-3 font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              <Phone className="h-4 w-4" aria-hidden="true" /> Call 09 828 8858
            </a>
            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-md border border-input px-6 py-3 font-semibold hover:bg-accent transition-colors"
            >
              Back to home
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
};

export default ThankYou;
