import { isLive, site } from "../data/site";

export function Thanks() {
  return (
    <section className="section section-first simple">
      <div className="wrap">
        <h1>{isLive ? "Got it, thanks" : "That's how it ends"}</h1>
        <p className="lead">
          {isLive
            ? "We'll check your model and size, then come back to you with a written price."
            : "This is a preview, so nothing was sent. Once the site is live, the enquiry goes to the office and the customer gets an email to say we have it."}
        </p>
        <p>
          In a hurry? Call <a href={site.phoneHref}>{site.phone}</a>, {site.hours}.
        </p>
        <p>
          <a href="/">Back to the start</a>
        </p>
      </div>
    </section>
  );
}

export function Privacy() {
  return (
    <section className="section section-first simple">
      <div className="wrap">
        <h1>Privacy</h1>
        <p>AirScreen is by Balustrading Concepts. This is what happens to what you give us.</p>
        <h2>When you send an enquiry</h2>
        <p>
          We get your name, phone, email, suburb, your heat pump's details and any photos you add. We use them to size and price your cover and to get back to you. They're kept in our
          enquiry system and our email. We don't sell them or add you to a mailing list.
        </p>
        <h2>When you snap the label</h2>
        <p>
          The photo goes to a text-reading service run on Cloudflare, which sends back the model number. We don't keep that copy. The photo itself only comes to us if you send the
          enquiry.
        </p>
        <h2>What this site stores on your phone</h2>
        <p>Your size, design and colour, until you close the tab. No advertising cookies.</p>
        <h2>See it, fix it or remove it</h2>
        <p>
          Email <a href={`mailto:${site.email}`}>{site.email}</a> and we'll show you what we hold, correct it or delete it.
        </p>
      </div>
    </section>
  );
}

export function NotFound() {
  return (
    <section className="section section-first simple">
      <div className="wrap">
        <h1>Nothing behind this one</h1>
        <p className="lead">That page isn't here.</p>
        <p>
          <a href="/">Go to the start</a> or <a href="/fit">find your size</a>.
        </p>
      </div>
    </section>
  );
}
