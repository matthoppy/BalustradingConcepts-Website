# Leeside website

The Leeside heat pump cover site. It has its own `package.json` and Cloudflare Pages project, so it can move to its own repo later. The Pages project, folder and preview address still use the old name `airscreen`.

```
npm install
npm run dev        # http://127.0.0.1:8090
npm run check      # types, tests, build
```

Vite, React and plain CSS (`src/styles.css`). Every page is written out as finished HTML by `scripts/prerender.mjs`; pages and their titles are in `src/routes.tsx`. Canonical URLs, the sitemap and Open Graph tags use `https://leeside.co.nz`.

## Pages

`/`, `/louvre`, `/slat`, `/fit` (size finder), `/privacy`, plus `/thanks` and `/brand` (brand guide), which are reachable by link only.

## Finding a size

- `src/lib/fit.ts` picks the smallest standard cover whose largest heat pump still fits, or gives a guide size for one made to measure. People measure depth from the wall to the front of the unit; the cover itself stands `OFF_WALL` (100 mm) off the wall, so that much is taken off before comparing.
- `src/data/models.ts` holds outdoor unit sizes read from the makers' NZ documents. Add a unit only from a maker's document. `INSTALLED_ROOM` in `fit.ts` is what we add for pipes, the gap behind and feet.
- `functions/api/read-label.ts` reads the model number off a photo with Workers AI. If it can't, the visitor carries on and the office reads the photo.
- `src/data/covers.ts` holds the sizes: S, M and L are heights on the 1100 × 500 cover, and M Wide to XXL Wide on the 1240 × 570 one. Every height is a whole number of louvres. Colours are listed in `src/data/covers.ts` and `src/data/powdercoatColours.ts`; `src/test/covers.test.ts` checks they match.

## Hosting

Cloudflare Pages project `airscreen`, root directory `airscreen`, build `npm run build`, output `dist`. Do not rename the Pages project: deploys are already tied to it.

## Going live

Until `VITE_LIVE=1` is set the form sends nothing and search engines are told to stay away (`noindex`). Keep `noindex` until launch is approved. Do not attach `leeside.co.nz` as a custom domain until then.

Enquiries go to a Pages Function at `/api/enquiry`, which emails `sales@leeside.co.nz` through Cloudflare Email Sending. Pages Functions cannot use a `send_email` binding, so the function calls the Email Sending REST API.

### What to set in Cloudflare

Leave Microsoft 365 mail alone: the MX on `leeside.co.nz` stays pointed at Outlook. Email Sending uses `cf-bounce.leeside.co.nz`, not the apex MX.

1. Cloudflare dashboard → Compute → Email Service → Email Sending → Onboard Domain → `leeside.co.nz`. Do **not** onboard Email Routing: that would replace the Microsoft 365 MX. Cloudflare adds MX, SPF and DKIM on `cf-bounce.leeside.co.nz`. If the zone has no DMARC record, it also adds `_dmarc` with `p=reject`. Microsoft 365 already sends from this domain, so set that DMARC record to `p=none` until Outlook mail is confirmed to pass, then tighten it. Wait until Email Sending shows the domain as ready.
2. Create an API token with **Email Sending Write**. On the Pages project `airscreen`, add secrets (Production, and Preview if you want previews to send later):
   - `EMAIL_API_TOKEN` — that token
   - `TURNSTILE_SECRET_KEY` — optional; only if you also set the site key below
3. Optional spam check: create a Turnstile widget for `leeside.co.nz` and `*.airscreen-yjk.pages.dev`. Set build variable `VITE_TURNSTILE_SITE_KEY` to the site key, and secret `TURNSTILE_SECRET_KEY` to the secret. If the site key is missing, the form uses a honeypot only.
4. When you are ready to send: set `VITE_LIVE=1` (build) and `ENQUIRY_LIVE=1` (runtime) on Production, then redeploy. Preview stays off unless you set those there too.
5. Send a test enquiry and check it arrives at `sales@leeside.co.nz`. Reply-To is the customer's email. From is `Leeside <noreply@leeside.co.nz>`. On the Workers Free plan, first add `sales@leeside.co.nz` as a verified destination address.

`ACCOUNT_ID` is already in `wrangler.toml`. After changing env vars, retry the deployment. Pages Functions cannot bind `send_email`; the function calls the Email Sending REST API instead.

## Pictures and logos

Pictures in `public/images` are computer renders of the designs, not photos of finished jobs. Swap in real ones when there are some, and change the note in `src/components/Footer.tsx`. Logos are in `public/brand`.
