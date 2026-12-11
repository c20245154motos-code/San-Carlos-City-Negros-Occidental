# San Carlos City Visitor Guide

A responsive cultural and visitor guide to San Carlos City, Negros Occidental, built with Astro and deployed on Vercel.

## Site pages

- `/` — destination overview and featured highlights
- `/landmarks/` — heritage, coastal, and nature guide
- `/festivals/` — cultural calendar and visitor etiquette
- `/visit/` — travel information and visitor inquiry form

## Run locally

```sh
npm install
Copy-Item .env.example .env
npm run dev
```

Replace the placeholder values in `.env` with a Resend API key and the email address that should receive visitor inquiries. Never commit `.env`.

## Contact form setup

The form posts to `/api/contact`. The endpoint validates and trims submissions, checks a honeypot field, and sends valid inquiries using Resend.

1. Create a Resend API key and verify a sender domain in Resend.
2. Set `RESEND_API_KEY` and `CONTACT_TO_EMAIL` as server environment variables in Vercel, or in your local `.env`.
3. Before production, replace the endpoint's `onboarding@resend.dev` sender with an address on your verified domain.

Without both environment variables, valid submissions redirect to `/error` and the server logs the missing configuration. The Resend onboarding sender is for testing; use a verified domain for production email.

## Build

```sh
npm run build
npm run preview
```

The Vercel adapter keeps the site statically generated while enabling the `/api/contact` server endpoint.
# San-Carlos-City-Negros-Occidental
