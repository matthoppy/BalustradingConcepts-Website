# Balustrading Concepts Website

## Stack
Vite + React 18 + TypeScript + Tailwind + shadcn-ui (Radix). Vitest + jsdom for tests.

## Hosting
- **Cloudflare Pages** — project name `balustradingconcepts-website`.
- Production URL: `https://www.balustrading.co.nz`. Apex `balustrading.co.nz` 301-redirects to `www`.
- Auto-deploys from the `main` branch on every push.
- Cloudflare installs from `bun.lock` and CI from `package-lock.json`. After changing a dependency, update both (`bun install --lockfile-only`), or CI passes and the deploy fails.
- The previous GitHub Pages workflow was removed (PR #17). The site is no longer served from GitHub Pages.

## Contact form architecture
- Frontend entry points:
  - `src/components/Contact.tsx` (main contact section)
  - `src/components/QuoteFormModal.tsx` (CTA modal)
  - `src/components/HeatPumpQuoteForm.tsx` (heat pump covers page)
  - `src/components/designer/steps/SendStep.tsx` (online designer, `source: "online-designer"`)
- All POST JSON to `/api/submit-contact-form` (relative URL → same origin): the contact details, a plain-text `message`, `captchaToken`, plus `kind` (`balustrade` | `heatpump`), `source` and a `fields` object with every form field by name.
- Backend: **Cloudflare Pages Function** at `functions/api/submit-contact-form.ts` (logic in `functions/_lib/enquiries.ts`).
  - Verifies Cloudflare Turnstile token via `https://challenges.cloudflare.com/turnstile/v0/siteverify`.
  - Keeps the enquiry in D1 (`DB` binding) with the photo in KV (`FILES_KV`) for the admin dashboard; never fatal if unbound.
  - Emails the office through Cloudflare (enquiry number in the subject, link to the dashboard) and sends the customer an acknowledgement. An online design goes to the Portal first, so the office gets one email with its job number and a link to the job.
- **Supabase is not used.** The form used to call a Supabase Edge Function; that was removed in commit `00bd09c`.

## Admin dashboard (`/admin`)
- Frontend in `src/admin/` (lazy-loaded from `App.tsx`); API is a Pages Function at `/admin-api/*` (`functions/admin-api/[[path]].ts` → `functions/_lib/admin.ts`). Deploys with the site, nothing to paste.
- GitHub sign-in (OAuth app, callback `https://www.balustrading.co.nz/admin-api/auth/github/callback`), allow-list `ALLOWED_LOGINS`, HttpOnly cookie session in D1.
- Pages: Overview, Enquiries (status flow new → contacted → survey → quoted → won/lost/closed, notes, history), Projects (gallery + page pictures, commits to the repo as the signed-in user), Site (Cloudflare), Google profile.
- Bindings in `wrangler.toml`: D1 `balustrading` as `DB`, KV `balustrading-files` as `FILES_KV`. Schema in `db/schema.sql`. Secrets listed in `docs/ADMIN_DASHBOARD.md`.
- `/admin?mock=1` runs on sample data, no server needed.

## Online designer (`/designer`)
- Customers draw a balustrade, pool fence or boundary fence, see it in 3D and send it as an enquiry. Page `src/pages/Designer.tsx`, screens and 3D in `src/components/designer/`, rules in `src/barriers/` (no React or 3D in there).
- It is a copy of the designer in the SetOut repo (`packages/barriers` and `apps/designer/src/barriers`, at d468ff4, SetOut PR 69 and PR 72). `src/barriers/` is the same file for file, except that SetOut's price list part is left out: change a rule in SetOut and here together. The screens differ only in `DesignerApp.tsx`, `StyleStep.tsx`, `SendStep.tsx`, `enquiry.ts` and `photos.ts`.
- Balustrades are Unex only for now (Matt, 28 Dec 2026), grouped as in `src/data/unexRange.ts`. `OFFERED` in `DesignerApp.tsx` hides the rest; designs already sent with them still open. Urban Group is hidden everywhere on the website and stays in the Portal (Matt, 30 Dec 2026: "remove urban from the site keep on portal"); its rules stay in `urban.ts` so old designs open. Pool and boundary fences show Unex and Boundaryline ranges and pool glass, by look (`looks.ts`): pictures of the looks first, then only the styles in that look.
- Six Unex styles also go round a pool at 1200 (Matt, 28 Dec 2026: "unex can be pool fences aswell"): Siena, Spectra, Avon, Ascot, Windsor and Keston. The rest say why not in `unex.ts` (`not.pool`). Unex has no gate drawing for them, so the gate is drawn by eye and the office is told.
- A pool fence can have a different style on each side (Matt, 28 Dec 2026: "mixing in one job it is fairly common", then "just do it for poolfences for now"). Balustrades and boundary fences are one style (`canMix`). `design.style` is always side A's; the others are `sides[].style`, only where they differ. A mixed design is document format 2 and has `styles=` in its link; all others are still format 1. All sides stand on one line, and one post does the corner where the style changes: the fence's post if either is a fence, otherwise the earlier side's. That corner is our figure, and the office is told to settle it.
- `unex.ts`, `boundaryline.ts` and `urban.ts` hold the widest spacing for each range, height and fixing. They come from the Portal, so change them there first. `layout.ts` turns a design into posts, panes and gates; the 3D, the plan and the office's text all read that one layout.
- `facts.ts` is what customers read under the style they pick (glass thickness, how it is held, posts and rails), sized from the Portal and the Unex manuals. A style with no figures there shows none. Glass names follow Glasslines, the supplier. `glass.ts` holds the thickness each style needs, and only offers clear, grey tint or Etchlite where it comes that thick (green and bronze are left out on purpose, Matt, 28 Dec 2026).
- It is a guide for a price, never a cutting list, and it shows no prices.
- The whole design is in the link (`src/barriers/link.ts`), and those links are kept with enquiries, so old links must keep opening. The design is also sent as a document (`src/barriers/document.ts`), checked by the function and kept as `enquiries/<id>/design.json` beside the photo.
- Each design also goes on to the Portal as a job (`functions/_lib/portal.ts`), after the enquiry is kept and before the office is emailed (the email waits 10 s for it at most). Off until the `PORTAL_TOKEN` secret is set. The Portal's side is `src/http/designs.ts` there: change what is sent in both.
- three.js loads only on this page.

## Building Code guides (`/building-code`) and blog (`/blog`)
- Text lives in `src/content/articles/`: `buildingCode.ts` (one guide per product, plus the number strip each product page shows, `CODE_NOTES`), `blog.ts` (posts, newest first). Add an entry and the page, lists, prerender and sitemap follow. Also add a post to `public/llms.txt`, and to `PAGE_PREFILL` in `quoteOptions.ts` if it is about one product.
- Every rule comes from a document in `sources.ts` with its edition. Read the document, never write a rule from memory or copy another company's site. Check https://codehub.building.govt.nz/latest-updates for new editions, then re-read the pages that cite them and move `updated` on.
- Drawings are our own, to scale, in `src/components/articles/CodeDiagrams.tsx`. Photos made for these pages are in `public/images/articles/`; don't show a pool fence with anything climbable beside it.
- `articles.test.ts` checks titles, pictures, links and sources.

## Website photos
- All gallery and page pictures live under `public/images/site/` and are listed in `src/content/site-images.json` (read through `src/content/siteImages.ts`). `Gallery.tsx`, `Hero.tsx`, `About.tsx` and the page heroes read the manifest; do not import gallery photos from `src/assets` any more.
- The dashboard's Projects page edits the manifest and commits it; edit by hand only for bulk changes.

## Leeside site (`airscreen/`)
- The heat pump cover range's own website and brand, separate from this one. Matt picked the name Leeside "for now" (27 Dec 2026); the folder and Pages project keep the old name, AirScreen. It has its own `package.json`, own Cloudflare Pages project (`airscreen`, root directory `airscreen`). Read `airscreen/README.md` before working on it.
- Cover colours in `airscreen/src/data/covers.ts` must match `src/data/heatPumpCovers.ts`; a test checks it. Sizes differ for now: Leeside has the new S, M, L and Wide sizes, this site still has the older six until Matt says to change it over. This site calls the covers just Louvre and Slat, with no range name (Matt, 30 Dec 2026).
- Its form is a preview (sends nothing) until `VITE_LIVE=1` is set on its Pages project.

## CAPTCHA — Cloudflare Turnstile (not Google reCAPTCHA)
- Library: `@marsidev/react-turnstile`.
- Site key (public, safe to commit) hardcoded at `src/components/Contact.tsx:7` and `src/components/QuoteFormModal.tsx`: `0x4AAAAAADOAJJhmHWvuf7PX`.
- Secret key stored as Cloudflare Pages env var **`TURNSTILE_SECRET_KEY`** (type: Secret) on the `balustradingconcepts-website` project, Production environment.
- Allowed hostnames are configured in Cloudflare dashboard → Turnstile → the matching widget.
- **Env var changes require a redeploy**: Pages → Deployments → latest → ⋯ → Retry deployment. They don't apply to existing deployments.

## Email — Cloudflare Email Service
- A Pages project can't have a "Send email" binding, so `functions/_lib/email.ts` hands each email to a small Worker, **`balustrading-mailer`** (`mailer/`), over the `MAILER` service binding in `wrangler.toml`. It has no web address and only sends as `noreply@balustrading.co.nz`.
- The Worker does **not** deploy with the site: after changing `mailer/`, run `npx wrangler deploy -c mailer/wrangler.toml` (or put it live through the Cloudflare connector).
- Previews use the real database but have no `MAILER`, so a test on a preview emails nobody (`[env.preview]` in `wrangler.toml`). A new binding goes in both places.
- Resend is only a spare, tried when Cloudflare doesn't take an email, while the `RESEND_API_KEY` secret is still set. Delete the secret when Resend is closed; no code change needed.
- From: `Balustrading Concepts NZ <noreply@balustrading.co.nz>`
- To: `admin@balustrading.co.nz`
- `balustrading.co.nz` is switched on for sending in Cloudflare → Email Service → Email Sending. Its records are on `cf-bounce.balustrading.co.nz`; the office's Microsoft 365 records are separate, leave them alone.

## Working with deployments
- Cloudflare Pages deploys `main` automatically. Merging a PR to `main` is what ships changes.
- Direct `.pages.dev` URL for inspecting the latest production build: `https://balustradingconcepts-website.pages.dev` (Cloudflare bot challenge will 403 most automated fetchers; test in a real browser).

## Office details (rendered on contact page)
- Address: 661a Rosebank Road, Auckland, New Zealand.
- Map: embedded via simple `https://www.google.com/maps?q=...&output=embed` iframe (no API key needed). Hidden on mobile (`hidden md:block`).
- Hours: Mon–Fri 7:00 AM – 2:30 PM, Weekends Closed.

## Working with Matt
Matt writes short messages from his phone, often one-handed on site. Filling in the brief is your job, not his.

- **Start:** before real work, post three lines and carry on without waiting: what you are making, what it will be judged on, how you will check it. Skip this for a quick question or a small edit.
- **Look first:** check project memory, project files, the Portal and email for the job, drawing or photo before asking. If one picture or size is still missing and guessing it would waste the work, ask once, three things at most, and say exactly what to photograph.
- **Short messages in a row are one brief.** Apply them together. Before showing the next version, check it against every correction so far, not only the last one.
- **Two corrections on the same part means you have misread how it works.** Stop patching. Show one labelled picture of how you think it goes together, list every assumption you are still making, and ask him to mark what is wrong.
- **"Make it better" or "more detail":** look at the thing full size, name three to five specific faults, fix those, and say what you changed. Don't ask him what "better" means.
- **Marked-up picture or "just change X":** change only that. Keep the old version beside the new one.
- **Asked for one thing, noticed another:** do what was asked and list the other thing in one line at the end.

## Fresh eyes before Matt sees it
For anything people will look at or build from (page, drawing, render, print sheet, customer document, post, T-shirt), use a fresh subagent. This rule is the permission to use one.

1. Render the real thing: phone width and desktop for a page, the actual printed pages for a sheet, full size for a drawing.
2. Give the subagent only the pictures, Matt's own words and the reference photo. Don't tell it what you think of the work. Ask: "Review this like a picky expert who has to sign it off. List the faults that matter, worst first, and where each one is."
3. Fix the real faults, render again, and send it round once more with the first faults and the full list of Matt's corrections. Two rounds at most. If a size is still in doubt, mark it HOLD, DON'T CUT.
4. Tell Matt in one line what is still weak or could not be checked.

Skip this for wording, links, one photo or colour swap, a small layout fix, a rough picture to check you have understood, and numbers at the saw. Look once yourself instead. Always do it for a new page, drawing or design, and for any change to a sheet the workshop cuts from.

## How much to test
CI runs typecheck, lint, tests and the build on every PR, so don't run them all locally first for a small edit.

| Change | Check |
| --- | --- |
| Wording or link, about the same length | Read the diff and search for tests that use the old wording, then push. No browser. CI does the rest. |
| Photo, colour, longer text | Look at the changed page once at 390 px and once on desktop, then push. Run `npx vite --host 127.0.0.1` (the default host fails in the cloud container) (the holiday banner at the top opens on hover; move the mouse off it). |
| Component, layout, form | `npx vitest run <test file>` for what you changed, once. `npm run check` once at the end. |
| `functions/`, contact form, admin sign-in, D1 schema, a bug that is hard to reproduce | Check as much as it needs. |

- Don't re-run passing tests, benchmark, or compare old and new unless Matt asks.
- Group small edits that arrive together into one PR, so there is one approval and one deploy.
- After a merge, check the live page once. Don't sit in a sleep loop.

## Commands
```
npm install
npm run dev          # vite dev server
npm run build        # production build
npm test             # vitest, once (site components, functions, manifest)
npm run typecheck    # tsc for the site and for functions/
npm run lint         # eslint
npm run check        # everything CI runs, then the build
```
CI (`.github/workflows/ci.yml`) runs typecheck, lint of `src/admin src/content functions`, tests and the build on every PR.

## Common pitfalls (learned the hard way)
- **"Page still shows reCAPTCHA after Turnstile migration"** → the custom domain wasn't attached to the new Pages project. Cloudflare Pages → project → Custom domains → add `www.balustrading.co.nz`. DNS pointing at Cloudflare IPs is not enough on its own.
- **"CAPTCHA verification failed" but the widget ticked** → `TURNSTILE_SECRET_KEY` missing/wrong on the Pages project, or the deployment hasn't been re-run since the env var was added. Always Retry deployment after touching env vars.
- **"Success toast but no email"** → Cloudflare → Email Service → Email Sending → `balustrading.co.nz` shows each email and what happened to it. The reason one was refused is in the Pages project's function logs.
