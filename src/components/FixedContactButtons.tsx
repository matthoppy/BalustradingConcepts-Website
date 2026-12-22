import { Phone, Mail } from "lucide-react";

/** `className` lets a page hide the buttons where it has its own (the home page on a phone). */
const FixedContactButtons = ({ className = "" }: { className?: string }) => {
  return (
    <div className={`fixed right-0 top-[80%] md:top-1/2 -translate-y-1/2 z-40 flex flex-col ${className}`}>
      <a
        href="tel:+6498288858"
        className="bg-primary hover:bg-primary-hover text-primary-foreground w-14 h-14 flex items-center justify-center transition-all duration-300 hover:w-16"
        aria-label="Call us"
      >
        <Phone className="w-6 h-6" />
      </a>
      <a
        href="mailto:admin@balustrading.co.nz"
        className="bg-primary hover:bg-primary-hover text-primary-foreground w-14 h-14 flex items-center justify-center transition-all duration-300 hover:w-16"
        aria-label="Email us"
      >
        <Mail className="w-6 h-6" />
      </a>
    </div>
  );
};

export default FixedContactButtons;
