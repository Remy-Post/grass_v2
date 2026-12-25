# The Lawn Guy Bradford

Modern lawn care site for Bradford/BWG, driven by `brand.json` + `website.json`.

## Stack

- **Monorepo:** pnpm workspaces + Turborepo
- **`apps/web`** — Next.js 15 (App Router) + Tailwind v4, and a raw WebGL2 yard tour on the home page
- **`apps/api`** — Express 5 + Mongoose + MongoDB 7
- **`packages/brand`** — shared Zod schemas, types, color tokens, Lucide icon map

## Quickstart

```bash
pnpm install
pnpm dev          # web on :3000, api on :3001
pnpm typecheck
pnpm lint
pnpm test
```

## Sources of truth

- [`brand.json`](./brand.json) — brand identity, voice, **compliance guardrails**
- [`website.json`](./website.json) — pages, content collections, SEO

`apps/api/src/seed.ts` reads these and upserts into MongoDB. Don't hand-edit content in the DB without updating these files first.

## Phase status

See `~/.claude/plans/please-create-the-website-staged-rossum.md` for the full plan.

- [x] Phase 1 — Monorepo skeleton + design system
- [x] Phase 2 — Static frontend pages (5 routes prerender, SEO, compliance + hidden-content tests)
- [x] Phase 3 — Backend + DB + seed + public API (homepage, leads, chat)
- [x] Phase 4 — Quote form + floating ChatWidget
- [x] Phase 5 — Admin panel (login, dashboard, content CRUD, settings, leads)
- [x] Phase 6 — OCI deployment artifacts (bootstrap, systemd, Nginx, SSL, backups) — see [ops/README.md](./ops/README.md)

**Known gaps:** the yard pictures are generated examples and are labelled that way. Replace them with real photos
when there are some.

## Content

Public pages read the database through `/api/public/homepage` and fall back to `website.json` when the API is down.
A save in the admin panel shows on the site at once. Each deploy copies `website.json` into the database but keeps
every item that was edited in the admin panel.

## Two languages

English pages live at `/services`, French ones at `/fr/services`. Both come from `apps/web/src/app/[lang]`.

- Text that can be edited in the admin panel has its French beside it, in `fr`. A field without French shows in English.
- All other words are in `apps/web/src/messages/en.ts` and `fr.ts`. A test fails when the two do not match.
- A request from the French site reaches the owner in English, marked as French, with a French reply to copy.

## Pages and motion

Every page has one purpose, and what it is about is told there and nowhere else. `website.json` lists the pages with
their purpose under `siteArchitecture`. The quote form is only on the contact page; a link with `?service=mowing` picks
that service in it. The form goes to `/thank-you`.

Every page is its own document, with plain links. `apps/web/src/lib/page-motion.ts` and `styles/motion.css` make the
changes between them smooth with the browser's own view transitions. Browsers without them, and visitors who ask for
less motion, get normal links. The nav is a small pill that unfolds under a mouse (`lib/nav-motion.ts`); touch screens
get the full-screen menu. The mower at the bottom of the pages is in `components/mown`. The admin setting that turns it
off is still called `footerDotAnimation`.

Pages for when something is off:

- **Not found:** `app/[lang]/404`. `middleware.ts` sends every address without a page there, so a new page has to be
  added to its list. A test compares the two.
- **Something went wrong:** `app/[lang]/error.tsx`, and `app/global-error.tsx` when even the layout fails
- **Offline:** `app/[lang]/offline`, kept in the browser by the service worker in `app/sw.js`
- **Restarting after a deploy:** `infra/updating.html`, which Caddy shows while the site does not answer

Site photos come in ready-made sizes (`components/shared/Photo.tsx`). A new photo in `public/tour` needs the same set:
`-480`, `-1080`, `-1600` and `-2560` in AVIF, and `-480` and `-1600` in WebP.

## Quote requests

The form and the chat both end in `saveLead` (`apps/api/src/services/leads.ts`). It saves the request first. Then, in
the background, it:

1. emails the owner the details, a map link and a reply to copy (needs `SMTP_*`)
2. emails the customer that the request arrived, if they left an email (needs `SMTP_*`)
3. starts a Grok Bot routine with the request (needs `LEAD_WEBHOOK_URL` and `LEAD_WEBHOOK_SECRET`)

A step without its settings is skipped. On the server they live in `~/sites/lawnguy/stack/.env`.

## Yard tour

`assets/yard/blockout.py` (Blender) builds the property and renders depth maps, `assets/yard/pack.py` packs those and the
photos into `apps/web/public/tour`, and `apps/web/src/components/tour` moves the camera between them. Visitors who ask
for less motion or less data get still pictures.

## Compliance lock

Until verified, the site must NOT claim:

- Insurance ("fully insured", etc.)
- Ontario pesticide / herbicide / weed-control / grub-control / pest-control
- Reviews / testimonials before they exist

`brand.json#complianceGuardrails.disallowedLaunchWording` is enforced by a Vitest test that greps rendered HTML.
# grass_v2
