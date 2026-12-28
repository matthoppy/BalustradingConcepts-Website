import { useState } from "react";
import { Facebook, Instagram } from "lucide-react";
import { Link } from "react-router-dom";
import { activeSocialLinks } from "@/content/social";
import sitewiseBadge from "@/assets/sitewise-green-2026.jpg";
import unexBadge from "@/assets/unex-authorised-fabricator.jpg";
import PrivacyPolicyModal from "./PrivacyPolicyModal";
import TermsOfTradeModal from "./TermsOfTradeModal";

const GoogleIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M21.35 11.1H12v2.98h5.35c-.23 1.4-1.66 4.1-5.35 4.1-3.22 0-5.85-2.67-5.85-5.96S8.78 6.26 12 6.26c1.83 0 3.06.78 3.76 1.45l2.57-2.47C16.68 3.7 14.55 2.75 12 2.75 6.89 2.75 2.75 6.89 2.75 12S6.89 21.25 12 21.25c5.34 0 8.88-3.75 8.88-9.04 0-.61-.07-1.07-.15-1.53z" />
  </svg>
);

const socialIcons = { Instagram, Facebook, Google: GoogleIcon } as const;

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);

  return (
    <>
      <footer className="bg-footer-bg text-footer-text">
        {/* Certification Badges */}
        <div className="container mx-auto px-6 py-8">
          <div className="flex justify-center items-center gap-4 md:gap-10">
            <img
              src={unexBadge}
              alt="UNEX Authorised Fabricator"
              className="h-14 sm:h-20 md:h-24 w-auto"
            />
            <img
              src={sitewiseBadge}
              alt="SiteWise Green 2026/27 - Powered by Site Safe"
              className="h-14 sm:h-20 md:h-24 w-auto"
            />
          </div>
        </div>
        {/* Bottom Bar */}
        <div className="border-t border-footer-text/20">
          <div className="container mx-auto px-6 py-6">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-footer-text/60">
              <p>&copy; {currentYear} Balustrading Concepts. All rights reserved.</p>
              <div className="flex flex-wrap justify-center items-center gap-6">
                {activeSocialLinks().length > 0 && (
                  <div className="flex items-center gap-4">
                    {activeSocialLinks().map(({ name, url }) => {
                      const Icon = socialIcons[name];
                      return (
                        <a
                          key={name}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Balustrading Concepts on ${name}`}
                          title={name}
                          className="hover:text-primary transition-colors duration-300"
                        >
                          <Icon className="h-5 w-5" />
                        </a>
                      );
                    })}
                  </div>
                )}
                <Link to="/building-code" className="hover:text-primary transition-colors duration-300">
                  Building Code
                </Link>
                <Link to="/blog" className="hover:text-primary transition-colors duration-300">
                  Blog
                </Link>
                <button
                  onClick={() => setPrivacyOpen(true)}
                  className="hover:text-primary transition-colors duration-300"
                >
                  Privacy Policy
                </button>
                <button
                  onClick={() => setTermsOpen(true)}
                  className="hover:text-primary transition-colors duration-300"
                >
                  Terms of Trade
                </button>
              </div>
            </div>
          </div>
        </div>
      </footer>

      <PrivacyPolicyModal open={privacyOpen} onOpenChange={setPrivacyOpen} />
      <TermsOfTradeModal open={termsOpen} onOpenChange={setTermsOpen} />
    </>
  );
};

export default Footer;
