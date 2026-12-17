# Cleared for Cloud

Portfolio site for Andrew Mudge. Each project is written up as a case study: the problem, the architecture, the security controls, and the trade-offs behind each decision.

The site is fully static. It is built with Next.js (App Router) using `output: "export"`, so there is no server runtime, no API routes and no environment secrets. The build output is plain HTML, CSS and JS in `out/`.

## Requirements

- Node.js 22 (see `.nvmrc`; at least 20.9)
- npm

## Scripts

| Command                  | What it does                                                          |
| ------------------------ | --------------------------------------------------------------------- |
| `npm run dev`            | Dev server at http://localhost:3000                                   |
| `npm run build`          | Static export to `out/`                                               |
| `npm start`              | Serve `out/` locally (run `build` first)                              |
| `npm run lint`           | ESLint (Next.js core-web-vitals + TypeScript rules)                   |
| `npm run typecheck`      | Generate route types, then `tsc --noEmit`                             |
| `npm test`               | Vitest content checks: data integrity and leaked-identifier blocklist |
| `npm run test:e2e`       | Playwright + axe against `out/` at 375, 768 and 1280 px               |
| `npm run format[:check]` | Prettier (with Tailwind class sorting)                                |

Before committing, run everything:

```sh
npm run lint && npm run typecheck && npm test && npm run build && npm run test:e2e
```

Playwright needs Chromium. Install it once with `npx playwright install chromium`. On a fresh Linux or WSL machine you also need the system libraries: `sudo npx playwright install-deps chromium`.

## Project layout

```
src/
  app/                  Routes: /, /projects, /projects/[slug], /about, 404, sitemap, robots
  components/
    layout/             Header (accessible mobile menu), footer
    ui/                 Container, buttons, status badge, icons
    projects/           Project card
    case-study/         Architecture diagram, security controls, decisions, stack, media
  content/
    site.ts             Name, links, nav, résumé link
    profile.ts          Hero, proof points, story, experience, education
    competencies.ts     Competency labels used by projects and the About matrix
    projects/           One file per project, plus index.ts
  lib/
    types.ts            The content data model
    projects.ts         Query helpers (published, featured, by status)
tests/
  unit/                 Content tests (Vitest)
  e2e/                  Smoke, navigation and accessibility tests (Playwright)
```

## Managing projects

All project content lives in `src/content/projects/<slug>.ts` and is typed by `Project` in `src/lib/types.ts`. You never have to edit page code to change what is shown.

- **Add a project:** copy an existing file, change the fields, and add it to the array in `src/content/projects/index.ts`. The slug becomes the URL, `/projects/<slug>`. Optional sections (architecture, security, decisions, outcomes, media, and so on) render only when they have data.
- **Reorder:** change `order`. Lower numbers come first.
- **Feature on the home page:** set `featured: true`. The tests expect exactly three featured projects.
- **Hide without deleting:** set `visibility: "draft"`. The project disappears from every page, the sitemap and the build.
- **Status:** `production`, `prototype`, `concept` or `archived`. Use `statusNote` for context such as "Deployed to separate development and production accounts".

### Architecture diagrams

Diagrams are data, not images. Each one has `lanes` (columns, optionally marked `boundary` or `external`), each lane has `nodes`, and `edges` connect node ids. At build time the layout produces an SVG plus a text description for screen readers. An edge between neighbouring lanes is drawn as a curve. An edge that skips lanes is routed through a corridor below the nodes, so keep those to a few per diagram.

### Screenshots and video

Put images in `public/` and reference them under `media.screenshots` with real `alt` text and the image's `width`/`height`. Use demo or seeded data only, never real customer information. Videos use a click-to-load YouTube (nocookie) facade under `media.video`.

### Content guardrails

`tests/unit/content.test.ts` fails the build if published content contains anything that looks like:

- an AWS account ID, ARN, access key, API Gateway endpoint or Cognito pool ID
- a Stripe or Twilio identifier, or a phone number
- a clearance level, or an AWS certification
- an email address other than the site's own

When pasting from internal project docs, run `npm test`.

## Résumé

Set `resumeHref` in `src/content/site.ts` (for example, `"/resume.pdf"`) and put the file in `public/`. Résumé links stay hidden until this value is set.

## Deployment (Vercel)

This repository is not connected to Vercel yet. The steps:

1. In Vercel, **Add New → Project** and import the GitHub repository. Vercel detects Next.js and handles the static export itself; do not set an Output Directory override (it breaks the Next.js builder).
2. Under **Settings → Environment Variables**, set `NEXT_PUBLIC_SITE_URL` to the final origin, for example `https://example.com`. This drives the canonical URLs, Open Graph tags, sitemap and robots file. If it is not set, the build falls back to Vercel's production URL, and locally to `http://localhost:3000`.
3. Under **Settings → Domains**, add the custom domain and create the DNS records Vercel lists at the registrar.
4. After the first deploy, check the response headers (`curl -sI https://<domain>/`) and run Lighthouse against the live URL.

`vercel.json` sets these security headers:

- **Content-Security-Policy:** `'self'` only, plus the YouTube nocookie frame. `script-src` must allow `'unsafe-inline'`, because a static export inlines Next.js bootstrap scripts and has no server to issue per-request nonces. This is the standard trade-off for statically exported Next.js sites. There are no third-party scripts.
- **HSTS** (2 years), `nosniff`, `X-Frame-Options: DENY`, `frame-ancestors 'none'`, a strict `Referrer-Policy`, a locked-down `Permissions-Policy`, and COOP.
- **Caching:** long-lived immutable caching for fingerprinted `/_next/static` assets.

Because the output is plain static files, the site can also be hosted on S3 + CloudFront or any static host. Move the headers into that host's configuration.
