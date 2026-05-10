# Arias Reputation Hub

Online reputation management platform for Simon Arias / Arias Organization. Monitors Google page-1 for branded keywords, classifies every URL, and runs the production line that keeps positives ranking above negatives.

## What it does

1. **Page-1 Board** — daily SERP snapshot for each tracked keyword, color-coded owned / friendly / neutral / negative, with a 0-100 health score per keyword.
2. **Strategy** — auto-generated 90-day playbook + prioritized recommendations based on what's currently ranking.
3. **Generate Content** — Claude writes SEO articles, wire-grade press releases, profile bios, social posts (LinkedIn etc.), outreach emails, podcast pitches, and speaker bios.
4. **Content Pipeline** — draft → review → approved → scheduled → published, with the publish URL captured so we know what's live.
5. **Work Orders** — tracks the human-in-the-loop tasks (submit press release, edit Crunchbase, request podcast appearance, etc.).
6. **Asset Registry** — every owned/friendly property we control or influence, ranked by authority.
7. **URLs** — every URL ever observed in the SERP, with classification and AI-classify on demand.
8. **Alerts** — fires when a new negative URL hits page 1 or an existing negative climbs.
9. **Daily cron** — recaptures all SERPs at 06:30 UTC in production and re-runs alert detection.

## Stack

- Server: Node + Express + TypeScript + better-sqlite3 + Anthropic SDK + node-cron
- Web: React 18 + Vite + Tailwind + react-router
- Email (optional): Resend

## Local dev

```sh
npm install
cp .env.example .env   # fill in ANTHROPIC_API_KEY at minimum
npm run dev            # server on :4001, web on :5181
```

The first time you load the app, click **Recapture all SERPs** on the Page-1 Board. Without `SERPAPI_KEY` set, the SERP service uses a stub provider seeded from real recon performed when the app was scaffolded — so you'll see live-looking data immediately for the 3 primary keywords.

## Production / Railway

- Set env vars: `ANTHROPIC_API_KEY`, `SERPAPI_KEY`, optional `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_REPLY_TO`, `PUBLIC_URL`.
- Set `NODE_ENV=production` to enable the daily cron.
- Build command (Nixpacks default works): `npm install && npm run build`
- Start command: `node server/dist/index.js`
- The server serves the built web app from the same port.

## Why suppression, not removal

The negatives on page 1 today (court records, EEOC coverage, short-seller research, plaintiff law firms) are not removable through legal or technical means. The only viable strategy is **suppression**: produce enough positive high-authority content to push them below position 10. Strategy page details the 90-day plan.
