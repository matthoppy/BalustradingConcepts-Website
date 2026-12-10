# Cloudflare Pages Deployment Guide

This project runs entirely on Cloudflare Pages:
- **Frontend**: Static React app served from Cloudflare Pages
- **Backend API**: Cloudflare Pages Function at `functions/api/submit-contact-form.ts`
- **Email**: Resend (called server-side from the Pages Function)

> The admin dashboard at `/admin` and the enquiry database are covered in
> [docs/ADMIN_DASHBOARD.md](docs/ADMIN_DASHBOARD.md). The bindings it needs
> (D1 and KV) are declared in `wrangler.toml` and applied on every build.

## Prerequisites

1. A Cloudflare account with Pages enabled
2. A Resend account with `balustrading.co.nz` verified as a sending domain
3. A Cloudflare Turnstile widget configured for your production hostname
   (Dashboard → Turnstile → Add site)

## Architecture Overview

```
┌─────────────────────┐
│  Cloudflare Pages   │  <- Static React frontend
│   (Frontend Host)   │
└──────────┬──────────┘
           │
           │ POST /api/submit-contact-form
           ▼
┌─────────────────────┐
│ Cloudflare Pages    │  <- functions/api/submit-contact-form.ts
│     Function        │     (verifies Turnstile, calls Resend)
└──────────┬──────────┘
           │
           │ POST https://api.resend.com/emails
           ▼
┌─────────────────────┐
│      Resend         │  <- Email delivery
└─────────────────────┘
```

## Deployment Steps

### 1. Connect Your Repository to Cloudflare Pages

1. Log in to your [Cloudflare Dashboard](https://dash.cloudflare.com)
2. Navigate to **Pages**
3. Click **Create a project** → **Connect to Git**
4. Choose your repository (`matthoppy/BalustradingConcepts-Website`)
5. Configure the build settings:
   - **Framework preset**: Vite
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Root directory**: `/` (leave default)
   - **Node.js version**: 18 or later

Cloudflare Pages automatically detects and deploys the `functions/` directory
alongside the static build — no separate configuration is needed.

### 2. Configure Secrets in Cloudflare Pages

In **Settings → Environment variables / Secrets**, add the following for **both
Production and Preview** environments:

| Variable | Type | Value |
|---|---|---|
| `RESEND_API_KEY` | Secret | Your Resend API key (`re_...`) |
| `TURNSTILE_SECRET_KEY` | Secret | Your Cloudflare Turnstile secret key (`0x...`) |

These are server-only — they are bound to the Pages Function at request time
and are never exposed to the browser bundle. No `VITE_*` env vars are required
because the frontend posts to a same-origin path (`/api/submit-contact-form`).

### 3. Turnstile Site Key

The Turnstile **site key** is hard-coded as `TURNSTILE_SITE_KEY` in
`src/components/Contact.tsx` and `src/components/QuoteFormModal.tsx`. By
default it is set to Cloudflare's "always passes" test key
(`1x00000000000000000000AA`) so local development works out of the box.

**Before going to production**, replace it in both files with the real site
key from your Turnstile widget, and set the matching `TURNSTILE_SECRET_KEY`
in Cloudflare Pages. Site keys are public — safe to commit.

### 4. Deploy

Cloudflare Pages will automatically:
- Build the project on every push
- Deploy the static frontend
- Deploy the Pages Function under `/api/*`
- Create preview deployments for pull requests

### 5. Configure Custom Domain (Optional)

1. In your Cloudflare Pages project, go to **Custom domains**
2. Add your custom domain (e.g. `balustrading.co.nz`)
3. Follow the DNS instructions
4. HTTPS is enabled automatically

## Project Structure

```
/
├── functions/
│   └── api/
│       └── submit-contact-form.ts   # Pages Function: reCAPTCHA + Resend
├── src/                              # React application (frontend)
│   ├── components/
│   │   ├── Contact.tsx               # Inline contact form
│   │   └── QuoteFormModal.tsx        # Modal version of the same form
│   └── pages/                        # Route pages
├── dist/                             # Build output (generated)
├── wrangler.toml                     # Cloudflare Pages config
└── package.json
```

## API Endpoint

### POST /api/submit-contact-form

Handles contact form submissions:
- Server-side Turnstile verification
- Keeps the enquiry for the admin dashboard when the D1 binding is present
- Email delivery via the Resend REST API
- Optional photo attachment (base64-encoded)

**Request body:**
```json
{
  "name": "John Doe",
  "phone": "09 123 4567",
  "email": "john@example.com",
  "message": "I'd like a quote...",
  "captchaToken": "<turnstile token>",
  "photo": {
    "content": "base64-encoded-image",
    "filename": "project.jpg",
    "type": "image/jpeg"
  }
}
```

**Responses:**
- `200 { success: true }` — email queued with Resend
- `400 { error: "..." }` — invalid body or Turnstile verification failed
- `502 { error: "Failed to send email" }` — Resend rejected the request

## Local Development

1. Install dependencies: `npm install`
2. Start the dev server: `npm run dev` → http://localhost:8080

`npm run dev` serves only the static frontend. To test the Pages Function
locally, run the frontend behind Wrangler:

```bash
npm run build
npx wrangler pages dev dist --compatibility-date=2024-01-01
```

Then set the secrets locally:

```bash
npx wrangler pages secret put RESEND_API_KEY
npx wrangler pages secret put TURNSTILE_SECRET_KEY
npx wrangler pages secret put LEAD_INTAKE_TOKEN
```

## Email Configuration

Emails are sent via Resend from the Pages Function:
- **From**: `Balustrading Concepts NZ <noreply@balustrading.co.nz>`
- **To**: `admin@balustrading.co.nz` and `kevin@balustrading.co.nz`
- **Subject**: `New Quote Request from [Name]`

To change these settings, edit `functions/api/submit-contact-form.ts` and
push — Cloudflare Pages will redeploy automatically.

## Troubleshooting

### Contact form not working
- Check the browser network tab — `/api/submit-contact-form` should return 200
- Confirm `RESEND_API_KEY` and `TURNSTILE_SECRET_KEY` are set in Cloudflare Pages
- Check **Workers & Pages → your project → Functions → Logs** in Cloudflare for
  runtime errors
- Verify `balustrading.co.nz` is a verified sending domain in Resend

### CAPTCHA verification failed
- The Turnstile site key (`TURNSTILE_SITE_KEY` in `Contact.tsx` and
  `QuoteFormModal.tsx`) must match the secret set as `TURNSTILE_SECRET_KEY`
  in Cloudflare Pages
- The production hostname must be listed on the Turnstile widget in the
  Cloudflare dashboard

### Build failures
- Check build logs in the Cloudflare Pages dashboard
- Ensure Node.js version is 18 or later
- Confirm `package.json` and `package-lock.json` are in sync
