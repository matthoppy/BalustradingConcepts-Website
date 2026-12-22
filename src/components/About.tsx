import { imageUrl, siteImages } from "@/content/siteImages";

// The three pictures come from the site manifest (changed from /admin → Projects → Page pictures).
const [main, ...small] = siteImages.about;

const About = () => (
  <section id="about" className="bg-footer-bg text-white scroll-mt-24">
    <div className="grid lg:grid-cols-2">
      <img
        src={imageUrl(main)}
        alt={main.alt}
        loading="lazy"
        decoding="async"
        className="w-full h-72 sm:h-96 lg:h-full lg:max-h-[760px] object-cover"
      />
      <div className="px-4 sm:px-6 lg:px-16 py-12 lg:py-20">
        <h2 className="home-heading">A family business on Rosebank Road</h2>
        <div className="mt-6 max-w-xl space-y-4 text-base sm:text-lg leading-relaxed text-white/85">
          <p>
            Balustrading Concepts NZ designs, makes and installs glass and aluminium balustrades, fencing and gates
            throughout Auckland.
          </p>
          <p>
            We have worked with hundreds of residential and commercial clients, from a single balcony to large
            developments. Every job is made to suit the site and to meet NZ building standards.
          </p>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 max-w-xl">
          {small.map((image) => (
            <img
              key={image.src}
              src={imageUrl(image)}
              alt={image.alt}
              loading="lazy"
              decoding="async"
              className="w-full aspect-[4/3] object-cover"
            />
          ))}
        </div>
      </div>
    </div>
  </section>
);

export default About;
