import { useState, useEffect, useRef } from "react";
import { Menu, X, ChevronDown, Fence, Waves, Fan, Grid3x3, PanelTop, DoorOpen } from "lucide-react";
import { Button } from "./ui/button";
import logo from "@/assets/logo.png";
import { Link, useLocation, useNavigate } from "react-router-dom";
import QuoteFormModal from "./QuoteFormModal";
import { OPEN_QUOTE_EVENT } from "@/lib/quoteForm";
import { ownFormForPath, prefillForPath, type QuotePrefill } from "@/content/quoteOptions";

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
    { label: "Contact", href: "/#contact" },
  ];

  const serviceItems = [
    { label: "Balustrades", href: "/balustrades", icon: Fence },
    { label: "Glass Balustrades", href: "/glass-balustrades", icon: PanelTop },
    { label: "Aluminium Balustrades", href: "/aluminium-balustrades", icon: Fence },
    { label: "Mini Post Glass", href: "/mini-post-glass-balustrades", icon: PanelTop },
    { label: "Pool Fences", href: "/pool-fencing", icon: Waves },
    { label: "Fencing", href: "/fencing", icon: Grid3x3 },
    { label: "Gates", href: "/gates", icon: DoorOpen },
    { label: "Heat Pump Covers", href: "/heat-pump-covers", icon: Fan },
  ];

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled ? "bg-background shadow-md" : "bg-background/95 backdrop-blur-sm"
        }`}
      >
        <div className="container mx-auto px-6">
          <div className="flex items-center justify-between h-24">
            {/* Logo */}
            <a href="/" className="flex items-center">
              <img src={logo} alt="Balustrading Concepts NZ Ltd" className="h-16 w-auto" />
            </a>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-8">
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
                className="relative"
                onMouseEnter={() => setIsServicesOpen(true)}
                onMouseLeave={() => setIsServicesOpen(false)}
              >
                <button className="flex items-center gap-1 text-foreground hover:text-primary transition-colors duration-300 font-medium">
                  Services
                  <ChevronDown className="w-4 h-4" />
                </button>

                {isServicesOpen && (
                  <div
                    className="absolute top-full left-1/2 -translate-x-1/2 pt-2 z-50"
                    onMouseEnter={() => setIsServicesOpen(true)}
                    onMouseLeave={() => setIsServicesOpen(false)}
                  >
                    <div className="bg-background border border-border shadow-xl rounded-md">
                      <div className="flex gap-4 p-6">
                        {serviceItems.map((service) => {
                          const Icon = service.icon;
                          return (
                            <Link
                              key={service.label}
                              to={service.href}
                              className="flex flex-col items-center gap-3 px-6 py-4 text-center hover:bg-secondary rounded-md transition-colors duration-200 group min-w-[180px]"
                            >
                              <Icon className="w-10 h-10 text-primary group-hover:scale-110 transition-transform" />
                              <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                                {service.label}
                              </span>
                            </Link>
                          );
                        })}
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

              {/* Services Submenu */}
              <div className="py-3">
                <div className="font-medium text-foreground mb-2">Services</div>
                <div className="pl-4 space-y-2">
                  {serviceItems.map((service) => (
                    <Link
                      key={service.label}
                      to={service.href}
                      className="block py-2 text-muted-foreground hover:text-primary transition-colors duration-300"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      {service.label}
                    </Link>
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
