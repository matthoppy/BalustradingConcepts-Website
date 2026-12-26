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
        width={1600}
        height={1200}
        className="block w-full h-auto self-center"
      />
      <div className="px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 py-12 lg:py-10 2xl:py-20">
        <h2 className="home-heading">A family business on Rosebank Road</h2>
        <div className="mt-6 max-w-xl space-y-4 text-base sm:text-lg leading-relaxed text-white/85">
          <p>
            We work with homeowners and builders across Auckland. Some jobs are a single balcony. Others involve fitting balustrades on every floor of a new building.
          </p>
          <p>
            If you’re replacing an old deck railing, a few photos and rough measurements help us get started.
            For a new build, you can send us your plans for a quote.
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
