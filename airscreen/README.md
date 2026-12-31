# Leeside website

The Leeside heat pump cover site, on its own for now. It was first called AirScreen, so the folder, the Cloudflare project and the preview address still are. It shares nothing with the balustrading.co.nz site at build time, so it can be moved or merged later.

```
npm install
npm run dev        # http://127.0.0.1:8090
npm run check      # types, tests, build
```

Vite, React and plain CSS (`src/styles.css`). Every page is written out as finished HTML by `scripts/prerender.mjs`; pages and their titles are in `src/routes.tsx`.

## Pages

`/`, `/louvre`, `/slat`, `/fit` (size finder), `/privacy`, plus `/thanks` and `/brand` (brand guide), which are reachable by link only.

## Finding a size

- `src/lib/fit.ts` picks the smallest standard cover whose largest heat pump still fits, or gives a guide size for one made to measure. People measure depth from the wall to the front of the unit; the cover itself stands `OFF_WALL` (100 mm) off the wall, so that much is taken off before comparing.
- `src/data/models.ts` holds outdoor unit sizes read from the makers' NZ documents. Add a unit only from a maker's document. `INSTALLED_ROOM` in `fit.ts` is what we add for pipes, the gap behind and feet.
- `functions/api/read-label.ts` reads the model number off a photo with Workers AI. If it can't, the visitor carries on and the office reads the photo.
- `src/data/covers.ts` holds the sizes: S, M and L are heights on the 1100 × 500 cover, and M Wide to XXL Wide on the 1240 × 570 one. Every height is a whole number of louvres. balustrading.co.nz still lists the older six until Matt changes it over; the colours must match and `src/test/covers.test.ts` checks them.

## Hosting

Cloudflare Pages project `airscreen`, root directory `airscreen`, build `npm run build`, output `dist`.

## Going live

Until `VITE_LIVE=1` is set the form sends nothing and search engines are told to stay away. To go live:

1. Add the site's address to the Turnstile widget the main site uses (Cloudflare, Turnstile).
2. Set `VITE_LIVE=1` and `VITE_SITE_URL=https://<the domain>` on the Pages project and redeploy.
3. Send a test enquiry and check it arrives in the dashboard and the office email. Enquiries go to `https://www.balustrading.co.nz/api/submit-contact-form` with `source: "leeside"`.

## Pictures and logos

Pictures in `public/images` are computer renders of the designs, not photos of finished jobs. Swap in real ones when there are some, and change the note in `src/components/Footer.tsx`. Logos are in `public/brand`.
