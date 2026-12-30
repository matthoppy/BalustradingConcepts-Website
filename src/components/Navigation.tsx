import { useState, useEffect, useRef } from "react";
import { Menu, X, ChevronDown } from "lucide-react";
import { Button } from "./ui/button";
import logo from "@/assets/logo.png";
import { Link, useLocation, useNavigate } from "react-router-dom";
import HolidayBanner from "./HolidayBanner";
import QuoteFormModal from "./QuoteFormModal";
import { OPEN_QUOTE_EVENT } from "@/lib/quoteForm";
import { ownFormForPath, prefillForPath, type QuotePrefill } from "@/content/quoteOptions";
import { SERVICES, serviceThumb } from "@/content/services";
import { CODE_GUIDES, codeGuidePath } from "@/content/articles/buildingCode";

const Navigation = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isServicesOpen, setIsServicesOpen] = useState(false);
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [quotePrefill, setQuotePrefill] = useState<QuotePrefill>({});
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const openQuote = (extra: QuotePrefill = {}) => {
    const ownForm = ownFormForPath(pathname);
    if (ownForm) {
      const [path, hash] = ownForm.split("#");
      if (path === pathname) document.getElementById(hash)?.scrollIntoView({ behavior: "smooth" });
      else navigate(ownForm);
      return;
    }
    setQuotePrefill({ ...prefillForPath(pathname), ...extra });
    setQuoteModalOpen(true);
  };
  const openQuoteRef = useRef(openQuote);
  openQuoteRef.current = openQuote;

  useEffect(() => {
    const open = (e: Event) => openQuoteRef.current((e as CustomEvent<QuotePrefill>).detail ?? {});
    window.addEventListener(OPEN_QUOTE_EVENT, open);
    return () => window.removeEventListener(OPEN_QUOTE_EVENT, open);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const menuItems = [
    { label: "Home", href: "/" },
    { label: "About", href: "/#about" },
    { label: "Gallery", href: "/#gallery" },
    { label: "Blog", href: "/blog" },
    { label: "Contact", href: "/#contact" },
    { label: "Design Yours", href: "/designer" },
  ];

  const serviceItems = SERVICES;

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled ? "bg-background shadow-md" : "bg-background/95 backdrop-blur-sm"
        }`}
      >
        <HolidayBanner />
        {/* `relative`: the Services panel lines up with this row's right edge, so it always fits the window. */}
        <div className="container relative mx-auto px-6">
          <div className="flex items-center justify-between h-24">
            {/* Logo */}
            <a href="/" className="flex items-center">
              <img src={logo} alt="Balustrading Concepts NZ Ltd" className="h-16 w-auto" />
            </a>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-5 xl:gap-8 whitespace-nowrap">
              {menuItems.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className="text-foreground hover:text-primary transition-colors duration-300 font-medium"
                >
                  {item.label}
                </a>
              ))}

              {/* Services Dropdown */}
              <div
                onMouseEnter={() => setIsServicesOpen(true)}
                onMouseLeave={() => setIsServicesOpen(false)}
              >
                <button className="flex items-center gap-1 text-foreground hover:text-primary transition-colors duration-300 font-medium">
                  Services
                  <ChevronDown className="w-4 h-4" />
                </button>

                {isServicesOpen && (
                  <div
                    className="absolute right-6 top-[60px] pt-4 z-50"
                    onMouseEnter={() => setIsServicesOpen(true)}
                    onMouseLeave={() => setIsServicesOpen(false)}
                  >
                    <div className="bg-background border border-border shadow-xl rounded-md">
                      <div className="grid grid-cols-[repeat(4,190px)] gap-3 p-4">
                        {serviceItems.map((service) => (
                          <div key={service.label}>
                            <Link
                              to={service.href}
                              onClick={() => setIsServicesOpen(false)}
                              className="group relative block aspect-[4/3] overflow-hidden rounded-md bg-muted"
                            >
                              <img
                                src={serviceThumb(service)}
                                alt=""
                                width={400}
                                height={300}
                                decoding="async"
                                className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent transition-colors group-hover:from-primary/85" />
                              <span className="absolute left-3 right-3 bottom-2.5 text-sm font-semibold text-white leading-tight drop-shadow">
                                {service.label}
                              </span>
                            </Link>
                          </div>
                        ))}
                      </div>
                      {serviceItems
                        .filter((service) => service.menuLinks)
                        .map((service) => (
                          <div
                            key={service.href}
                            className="flex flex-wrap items-center gap-2 border-t border-border px-4 py-3 text-sm"
                          >
                            <span className="font-medium text-foreground mr-1">{service.label}:</span>
                            {service.menuLinks?.map((t) => (
                              <Link
                                key={t.href}
                                to={t.href}
                                onClick={() => setIsServicesOpen(false)}
                                className="rounded-full border border-border px-3 py-1 text-muted-foreground hover:border-primary hover:text-primary transition-colors"
                              >
                                {t.label}
                              </Link>
                            ))}
                          </div>
                        ))}
                      <div className="flex flex-wrap items-center gap-2 border-t border-border px-4 py-3 text-sm">
                        <Link to="/building-code" onClick={() => setIsServicesOpen(false)} className="font-medium text-foreground mr-1 hover:text-primary">
                          Building Code rules:
                        </Link>
                        {CODE_GUIDES.map((g) => (
                          <Link
                            key={g.slug}
                            to={codeGuidePath(g.slug)}
                            onClick={() => setIsServicesOpen(false)}
                            className="rounded-full border border-border px-3 py-1 text-muted-foreground hover:border-primary hover:text-primary transition-colors"
                          >
                            {g.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </nav>

            {/* Get Quote Button */}
            <div className="hidden md:flex items-center gap-4">
              <Button onClick={() => openQuote()}>
                Request a Quote
              </Button>
            </div>

            {/* Mobile Menu Button */}
            <button
              className="lg:hidden p-2"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6 text-foreground" />
              ) : (
                <Menu className="w-6 h-6 text-foreground" />
              )}
            </button>
          </div>

          {/* Mobile Menu */}
          {isMobileMenuOpen && (
            <nav className="lg:hidden py-6 border-t border-border">
              {menuItems.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className="block py-3 text-foreground hover:text-primary transition-colors duration-300 font-medium"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {item.label}
                </a>
              ))}

              <Link
                to="/building-code"
                className="block py-3 text-foreground hover:text-primary transition-colors duration-300 font-medium"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Building Code Rules
              </Link>

              {/* Services Submenu */}
              <div className="py-3">
                <div className="font-medium text-foreground mb-2">Services</div>
                <div className="pl-4 space-y-1">
                  {serviceItems.map((service) => (
                    <div key={service.label}>
                      <Link
                        to={service.href}
                        className="flex items-center gap-3 py-1.5 text-muted-foreground hover:text-primary transition-colors duration-300"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        <img
                          src={serviceThumb(service)}
                          alt=""
                          width={64}
                          height={48}
                          loading="lazy"
                          className="w-16 h-12 rounded object-cover flex-shrink-0"
                        />
                        {service.label}
                      </Link>
                      {service.menuLinks && (
                        <div className="ml-[4.75rem] mb-1">
                          {service.menuLinks.map((t) => (
                            <Link
                              key={t.href}
                              to={t.href}
                              className="block py-1.5 text-sm text-muted-foreground hover:text-primary transition-colors duration-300"
                              onClick={() => setIsMobileMenuOpen(false)}
                            >
                              {t.label}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <Button
                className="mt-3"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  openQuote();
                }}
              >
                Request a Quote
              </Button>
            </nav>
          )}
        </div>
      </header>

      <QuoteFormModal open={quoteModalOpen} onOpenChange={setQuoteModalOpen} prefill={quotePrefill} />
    </>
  );
};

export default Navigation;
