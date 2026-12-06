# Lagrange Point Explorer

**Explore the invisible balance points of space.**

Lagrange Point Explorer is an open-source, interactive web guide to the five Lagrange points of the Sun–Earth system: where they are, why they work, how stable they are, and which real missions use them. It runs entirely in the browser, needs no account, and every scientific claim links to a published source.

It is a project of the **OpenOrbit** initiative, a collaboration between GITAM Aero Astro and GitHub for a student open-source workshop.

> **Here for OpenOrbit?** Pick an [open issue](https://github.com/g-aeroastro-c/GAAC-X-GITHUB/issues?q=is%3Aissue+is%3Aopen+-label%3A%22status%3A+claimed%22), comment `/claim`, and follow [CONTRIBUTING.md](CONTRIBUTING.md#the-short-version). Your pull request merges by itself once the tests and build pass.

## Goals

- Explain Lagrange points clearly to beginners, without hiding the simplifications.
- Stay scientifically honest: diagrams say when they are not to scale, and content cites NASA, ESA, ISRO, NOAA and other primary sources.
- Be a friendly first open-source project: typed, validated content files that anyone can review and extend.
- Work well everywhere: keyboard and screen-reader friendly, fast on modest hardware, usable without WebGL or a backend.

## Features

| Page | Route | What it does |
| --- | --- | --- |
| Home | `/` | Introduction, an index of the five points, featured missions, a learning path and a preview of the activities. |
| Explorer | `/explore`, `/explore/:pointId` | Pick L1–L5 to see position, stability, advantages, limitations, related missions and lessons. A 2D SVG diagram is the default; an optional 3D view (rotating frame or inertial view) loads on demand. |
| Missions | `/missions`, `/missions/:missionId` | 16 missions that use (or will use) a Lagrange point. Search, filter by point, type, agency and status, and sort. Filters are kept in the URL. Each mission has a detail page with credits and references. |
| Learn | `/learn`, `/learn/:lessonId` | 11 short lessons in three groups (Foundations, The five points, Putting them to work), with diagrams, optional "advanced" sections and per-lesson completion tracking. |
| Activities | `/activities` | A 20-question quiz, a mission-to-point matching game and a "spot the point" identification game. Best scores are saved in the browser. |
| About | `/about` | What the project is, the OpenOrbit initiative, how to contribute, scientific accuracy notes, the licence, and optional progress sync. |

Progress (completed lessons and quiz scores) is stored in `localStorage`. If Supabase is configured, learners can **optionally** sign in with an email magic link to sync progress across devices.

## Tech stack

- [React 19](https://react.dev) + TypeScript, built with [Vite 8](https://vite.dev)
- [Tailwind CSS v4](https://tailwindcss.com) with design tokens in `src/styles/index.css`
- [React Router 7](https://reactrouter.com) (every page lazy-loaded)
- [three.js](https://threejs.org), [React Three Fiber](https://r3f.docs.pmnd.rs) and drei for the optional 3D view
- [zod](https://zod.dev) schemas validating all content
- [motion](https://motion.dev) (reduced-motion detection), [lucide-react](https://lucide.dev) icons
- [Vitest](https://vitest.dev) + React Testing Library, [oxlint](https://oxc.rs)
- Optional: [Supabase](https://supabase.com) (auth + Postgres with row-level security)

## Quick start

Requires Node.js 22.22.2+ (or 24.15+). Vite 8 alone needs 20.19+, but Vitest 5 and jsdom 31 need Node 22. CI uses Node 22.

```bash
git clone https://github.com/g-aeroastro-c/GAAC-X-GITHUB.git
cd GAAC-X-GITHUB
npm install
npm run dev        # http://localhost:5173
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run all tests once |
| `npm run test:watch` | Run tests in watch mode |
| `npm run typecheck` | Type-check with `tsc -b` |
| `npm run lint` | Lint with oxlint |

See [SETUP.md](SETUP.md) for details and troubleshooting.

## Environment variables

The app works fully with **no** environment variables. They are only needed for optional progress sync.

| Variable | Kind | Purpose |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Public (shipped to the browser) | Your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Public (shipped to the browser) | The anon / publishable key, safe because of RLS |

Copy `.env.example` to `.env.local` to set them. Anything prefixed `VITE_` ends up in the JavaScript bundle, so **never** put the Supabase `service_role` / secret key in any frontend variable. The app refuses to create a client if it detects one (`src/services/supabase/client.ts`).

## Deployment

The site is a static single-page app, deployed on Vercel: framework preset Vite, build command `npm run build`, output directory `dist`. `vercel.json` rewrites every path to `index.html` so deep links work. Full steps, including optional Supabase setup, are in [DEPLOYMENT.md](DEPLOYMENT.md).

## Project structure

```
.
├── docs/
│   ├── assets/mission-images.md   # source and licence of every mission image
│   └── SCIENTIFIC_REFERENCES.md   # every reference used in the content
├── public/
│   ├── favicon.svg
│   └── images/missions/*.webp     # mission images (NASA / ESA)
├── src/
│   ├── app/routes.tsx             # route table (all pages lazy)
│   ├── components/
│   │   ├── layout/                # Header, Footer, Layout, Logo
│   │   ├── ui/                    # Button, Card, Badge, ErrorBoundary, ...
│   │   └── visualization/         # 2D LagrangeDiagram + three/ (3D scene)
│   ├── constants/site.ts          # site name, tagline, repo URL, nav links
│   ├── data/                      # all content, validated by zod
│   │   ├── lagrange-points/       # l1.ts ... l5.ts
│   │   ├── missions/              # one file per mission
│   │   ├── learning/              # lessons/, refs.ts, lesson groups
│   │   └── quizzes/               # quiz questions
│   ├── features/                  # activities, home, lagrange-explorer,
│   │                              # learning, missions, progress (+ sync)
│   ├── pages/                     # one folder per route
│   ├── services/                  # localStorage helpers, Supabase client
│   ├── styles/index.css           # Tailwind + design tokens
│   ├── test/setup.ts              # test setup
│   ├── types/content.ts           # zod content schemas
│   └── utils/cn.ts
├── supabase/                      # optional: migration + setup guide
├── index.html
├── vercel.json
└── vite.config.ts
```

The architecture is explained in [ARCHITECTURE.md](ARCHITECTURE.md).

## Data and science sources

All content lives in typed files under `src/data/`, and every Lagrange point, mission and lesson must list at least one reference. Sources are mainly NASA, ESA, ISRO, NOAA and JPL pages, plus a few Wikipedia articles and papers for background. The full list is in [docs/SCIENTIFIC_REFERENCES.md](docs/SCIENTIFIC_REFERENCES.md).

The visualisations are **conceptual**. They use the restricted three-body picture (Sun and Earth only, circular orbit), and L1 and L2 are drawn much farther from Earth than they really are. The 3D inertial view is a scripted animation, not a gravity simulation.

Image, font and icon credits are in [ASSETS.md](ASSETS.md).

## Contributing

Contributions are welcome in content, frontend, accessibility, visualisation, testing and docs. Start with [CONTRIBUTING.md](CONTRIBUTING.md). In short:

1. Comment `/claim` on an open issue. A bot assigns it to you (one issue per person at a time).
2. Fork, clone, `npm install`, and create a branch.
3. Make the change, then run `npm test`.
4. Open a pull request that says `Closes #<issue number>`.
5. When the required checks (`build-and-test` and `gitleaks`) are green, it merges by itself. Lint and type-check only give advice.

Screenshots of the app can be added to this README in a future contribution.

# Testing for change

## Licence

Code is released under the [MIT Licence](LICENSE). Mission images keep their own licences (NASA public domain, ESA CC BY-SA 3.0 IGO). See [ASSETS.md](ASSETS.md).

## Acknowledgements

Built by student contributors as part of **OpenOrbit**, a collaboration between GITAM Aero Astro and GitHub. Mission imagery and scientific information come from the public resources of NASA, ESA, ISRO and NOAA. Their use does not imply endorsement by any of these agencies.
