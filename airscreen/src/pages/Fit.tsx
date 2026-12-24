import { Finder } from "../components/Finder";
import { Enquire } from "./Home";

export function Fit() {
  return (
    <>
      <section className="section section-first" id="fit">
        <div className="wrap">
          <h1>Find your size</h1>
          <p className="lead">Stand by your heat pump with your phone. Snap the label, type the model number, or measure it.</p>
          <Finder />
        </div>
      </section>
      <section className="section section-white">
        <div className="wrap split">
          <h2>If you're measuring</h2>
          <dl className="points">
            <div>
              <dt>Side to side</dt>
              <dd>Widest point to widest point. Count the pipes and the plastic valve cover, usually on the right.</dd>
            </div>
            <div>
              <dt>Out from the house</dt>
              <dd>Hook the tape on the wall, not on the back of the unit, and read it at the very front.</dd>
            </div>
            <div>
              <dt>Ground to the top</dt>
              <dd>Start at the concrete, so the feet or blocks underneath are counted.</dd>
            </div>
            <div>
              <dt>On wall brackets, or two together?</dt>
              <dd>
                Skip the measuring and <a href="#enquire">send a photo</a> from further back. We'll come back to you with what we need.
              </dd>
            </div>
          </dl>
        </div>
      </section>
      <Enquire />
    </>
  );
}
