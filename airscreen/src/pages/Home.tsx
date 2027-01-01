import { ColourPicker } from "../components/ColourPicker";
import { EnquiryForm } from "../components/EnquiryForm";
import { Faq } from "../components/Faq";
import { Finder } from "../components/Finder";
import { Hero } from "../components/Hero";
import { Mark } from "../components/Logo";
import { Picture } from "../components/Picture";
import { SizeLineup } from "../components/SizeLineup";
import type { DesignName } from "../data/covers";

const detail = { width: 1400, height: 1050, widths: [800, 1400], sizes: "(min-width: 800px) 50vw, 100vw" };

export function Home() {
  return (
    <>
      <Hero />

      <section className="section" id="fit">
        <div className="wrap">
          <h2>Find your size</h2>
          <p className="lead">Three ways to do it. Start with whichever is easiest.</p>
          <Finder />
        </div>
      </section>

      <section className="section section-white" id="designs">
        <div className="wrap">
          <h2>Two designs</h2>
          <div className="designs">
            <article>
              <a href="/louvre" className="designs-picture">
                <Picture {...detail} name="detail-louvre" alt="Close view of the angled louvre blades and lid of a Leeside Louvre" />
              </a>
              <h3>
                <Mark kind="louvre" className="inline-mark" />
                Louvre
              </h3>
              <p>Angled blades run right across the front and sides. They shed the rain, and the gaps between them are the wider of the two.</p>
              <a href="/louvre">More about Louvre</a>
            </article>
            <article>
              <a href="/slat" className="designs-picture">
                <Picture {...detail} name="detail-slat" alt="Close view of the upright slats and lid of a Leeside Slat" />
              </a>
              <h3>
                <Mark kind="slat" className="inline-mark" />
                Slat
              </h3>
              <p>Upright slats with slim, even gaps. The more closed-in look, and a good match for battens, fencing and vertical cladding.</p>
              <a href="/slat">More about Slat</a>
            </article>
          </div>
        </div>
      </section>

      <section className="section" id="coming-soon">
        <div className="wrap">
          <h2>Coming soon</h2>
          <div className="soon">
            <article>
              <h3>Gas bottle covers</h3>
              <p>Coming soon.</p>
            </article>
            <article>
              <h3>Storage boxes</h3>
              <p>Coming soon.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="section" id="colours">
        <div className="wrap">
          <h2>Match your joinery</h2>
          <ColourPicker />
        </div>
      </section>

      <Built />

      <section className="section" id="sizes">
        <div className="wrap">
          <h2>Five standard sizes</h2>
          <SizeLineup />
        </div>
      </section>

      <section className="section section-white">
        <div className="wrap">
          <h2>What happens next</h2>
          <ol className="steps">
            <li>
              <h3>You send a photo or three sizes</h3>
              <p>From your phone, standing next to the unit. It only takes a couple of minutes.</p>
            </li>
            <li>
              <h3>We check it and price it</h3>
              <p>We look up your model, confirm the size and colour with you, and send a written price.</p>
            </li>
            <li>
              <h3>It goes over your heat pump</h3>
              <p>Flat-packed for you to put together, or installed by us anywhere in Auckland.</p>
            </li>
          </ol>
        </div>
      </section>

      <section className="section" id="questions">
        <div className="wrap split">
          <h2>Questions</h2>
          <Faq />
        </div>
      </section>

      <Enquire />
    </>
  );
}

export function Built({ design = "Louvre" }: { design?: DesignName }) {
  const slat = design === "Slat";
  return (
    <section className="section section-ink">
      <div className="wrap built">
        <div className="built-main">
          <Picture {...detail} name={slat ? "service-slat" : "service"} alt="The front panel lifted away from the cover, with the heat pump behind it" />
          <h2>The front lifts off for a service</h2>
          <p>The front panel comes away without shifting the rest of the cover, so your technician can get straight to the unit. The lid comes off too when they need it.</p>
        </div>
        <div className="built-side">
          <Picture {...detail} name={slat ? "foot-slat" : "detail-foot"} alt="A corner post of the cover on its concrete pad, with a domed nut tucked behind it" />
          <h3>Fixings on the inside</h3>
          <p>Each post bolts down with a domed nut on its inside edge, and the joins are fixed from behind. The faces you look at stay clean.</p>
        </div>
      </div>
    </section>
  );
}

export function Enquire() {
  return (
    <section className="section section-white" id="enquire">
      <div className="wrap split">
        <div>
          <h2>Ask for a price</h2>
          <p className="lead">Send what you've got. If something's missing, we'll ask.</p>
        </div>
        <EnquiryForm />
      </div>
    </section>
  );
}
