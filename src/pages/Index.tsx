import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Navigation from "@/components/Navigation";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Services from "@/components/Services";
import DesignerBanner from "@/components/DesignerBanner";
import HomeProjects from "@/components/HomeProjects";
import MobileActionBar from "@/components/MobileActionBar";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import FixedContactButtons from "@/components/FixedContactButtons";
import Seo from "@/components/Seo";

const Index = () => {
  const location = useLocation();

  useEffect(() => {
    // Handle hash navigation (e.g., /#about, /#gallery, /#contact)
    if (location.hash) {
      const element = document.querySelector(location.hash);
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 100);
      }
    }
  }, [location]);

  return (
    <div className="min-h-screen bg-footer-bg pb-16 md:pb-0">
      <Seo
        title="Glass Balustrades Auckland | Balustrading Concepts NZ"
        description="Auckland's glass balustrade, pool fence & heat pump cover specialists. Custom design, NZ Building Code compliant, professional installation. Send us an enquiry or call 09 828 8858."
        path="/"
      />
      <Navigation />
      <Hero />
      <Services />
      <DesignerBanner project="balustrade" />
      <HomeProjects />
      <About />
      <Contact />
      <Footer />
      <FixedContactButtons className="hidden md:flex" />
      <MobileActionBar />
    </div>
  );
};

export default Index;
