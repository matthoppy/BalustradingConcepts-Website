import { site } from "../data/site";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div>
          <Logo />
          <p className="footer-tag">
            {site.descriptor}.
            <br />
            {site.tagline}
          </p>
        </div>
        <address>
          <a href={`mailto:${site.email}`}>{site.email}</a>
          <span>{site.location}</span>
        </address>
        <nav aria-label="Footer">
          <a href="/louvre">Leeside Louvre</a>
          <a href="/slat">Leeside Slat</a>
          <a href="/fit">Find my size</a>
          <a href="/privacy">Privacy</a>
        </nav>
      </div>
      <div className="wrap footer-note">
        <p>Pictures on this site are computer illustrations of the designs, shown with a plain heat pump. Colours on screen are a guide.</p>
      </div>
    </footer>
  );
}
