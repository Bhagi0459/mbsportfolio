# MBS Portfolio

Personal portfolio site for Bhagya Sankar Maddela, AI Full Stack Developer — experience, projects, skills, and technical writing in one place, laid out as an interactive 3D bento grid.

**Live site:** [mbs-portfolio-app.vercel.app](https://mbs-portfolio-app.vercel.app/)

Deployed on **Vercel**.

## Sections

- **Hero** — bento grid of intro tiles around an interactive 3D desk scene (Three.js: a laptop typing Angular + GenAI code, a desk lamp you can switch), a rotating "I build [ … ]" pill, a cinematic photo tile, and a tech marquee
- **Manifesto** — a huge statement whose words light up as you scroll
- **About** — background and education
- **Experience** — work history
- **Skills** — grouped tech stack, with a draggable 3D skill globe
- **Projects** — featured personal projects as cards that pin and stack on scroll, plus enterprise work
- **Insights** — Angular Performance Series and other technical posts, sourced from LinkedIn
- **Services** — freelance offerings
- **Certifications**
- **Contact**

## Tech stack

- Angular 20 — Standalone Components, Signals, zoneless change detection
- Three.js — hero scene, lazy-loaded in its own chunk
- RxJS

Design: black, gold and ember palette with a dark/light switch; cursor spotlight + 3D tilt on every tile; 3D flip-up scroll reveals; a designer-tool "inspect" cursor that outlines and measures whatever you hover (desktop only).

## Documentation

For architecture, the frontend layer, deployment, and a beginner-friendly
glossary of the Angular concepts used here, see [`docs/`](./docs/README.md).

## Project structure

```
src/app/
  core/
    data/          # portfolio content (experience, projects, insights, etc.)
    models/        # TypeScript interfaces
    services/      # app services
  components/       # hero, hero-scene, manifesto, inspect-overlay, about, experience, skills, skill-globe, projects, insights, services, certifications, contact, nav, footer
  shared/
    components/
    directives/
```

All portfolio content — experience, projects, and Insight posts (each linking to its original LinkedIn post) — lives in `src/app/core/data/portfolio-content.ts`.

## Getting started

```bash
npm install
npm start        # ng serve, http://localhost:4200
```

## Scripts

| Command | Description |
| --- | --- |
| `npm start` | Run the Angular dev server |
| `npm run build` | Production build to `dist/` |
| `npm run watch` | Incremental dev build |
| `npm test` | Run unit tests (Karma/Jasmine) |

## Deployment

Deployed on Vercel as the `portfolio-ng` project — every push to `main`
auto-deploys. See [`docs/deployment.md`](./docs/deployment.md) for details.
