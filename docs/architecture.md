# Architecture

## The big picture

There is no backend. This is a static Angular single-page application (SPA):
one HTML page, one bundle of JavaScript and CSS, hosted as static files on
Vercel. There is no server-side code, no database, and no API calls anywhere
in the project — everything the site shows is baked into the JavaScript
bundle at build time.

```
Browser
  └── loads index.html
        └── bootstraps the Angular "App" component
              └── renders one component per section, top to bottom
                    (each section reads its content from a shared service)
```

If a future version of this site needs a contact form that actually sends
an email, or a CMS so content can be edited without a code change, that
would introduce a real backend or a third-party service. Today, none of
that exists — content changes mean editing a TypeScript file and
redeploying.

## Directory layout

```
src/
  app/
    core/
      data/portfolio-content.ts       # every piece of real content on the site
      models/portfolio.models.ts      # TypeScript shapes for that content
      services/portfolio-content.service.ts   # exposes the data to components
    components/                       # one folder per page section
      hero/  about/  experience/  skills/  projects/  insights/
      services/  certifications/  contact/  nav/  footer/
      hero-scene/  skill-globe/         # the two 3D pieces
    shared/
      components/                     # small reusable building blocks
      directives/                     # behaviour attached to existing elements
  index.html
  main.ts                             # bootstraps the app
  styles.scss                         # global design tokens + resets
```

The rule of thumb: **content lives in `core/data`, presentation lives in
`components`, and cross-cutting behaviour lives in `shared`.**

## Data flow: one file, one service, many components

All real content — the About paragraphs, the experience timeline, the list
of projects, the LinkedIn posts, the certifications — is hardcoded as
exported constants in
[`portfolio-content.ts`](../src/app/core/data/portfolio-content.ts). There
is no fetching, parsing, or loading step. The data is just... there, typed
against interfaces in
[`portfolio.models.ts`](../src/app/core/models/portfolio.models.ts).

[`PortfolioContentService`](../src/app/core/services/portfolio-content.service.ts)
wraps each constant in an Angular
[signal](./glossary.md#signal) and exposes it read-only:

```ts
readonly experience = signal(EXPERIENCE).asReadonly();
```

Every section component injects this one service and reads whichever slice
of data it needs — the `Experience` component reads `experience`, `Skills`
reads `skillGroups`, and so on. No component reaches into
`portfolio-content.ts` directly.

**Why route static data through signals at all, if it never changes?**
Two reasons:

1. **One seam for future change.** If content ever needs to come from a CMS
   or an API instead of a hardcoded file, only
   `portfolio-content.service.ts` changes — every component that consumes
   a signal keeps working exactly as it does today.
2. **Consistency with the rest of the app.** The UI state that *does*
   change at runtime (which nav link is active, which accordion is open,
   the current light/dark theme) is also signals. Using the same
   primitive for both means there's only one reactivity model to learn in
   this codebase, not two.

## Rendering flow

`app.ts` holds no state. `app.html` renders `<app-nav>`, then every
section component in order, then `<app-site-footer>`.

The theme is decided before Angular starts: a small inline script in
`index.html` reads the saved choice from `localStorage` (or the OS
`prefers-color-scheme`) and sets `<html data-theme="...">`, so the first
paint is already in the right colours. `ThemeService` then picks up that
value as a signal and keeps the attribute and `localStorage` in sync when
the user toggles it in the nav.

The hero's WebGL scene loads Three.js with a dynamic `import('three')`
after first render, so Three.js ships as a separate lazy chunk and never
delays the initial page.

Each section is a single component (`Hero`, `About`, `Experience`, …)
rendered as a `<section id="...">` — the `id` is what the nav bar's
scroll-spy and the "scroll to section" links target. There's no Angular
Router involved; navigating between sections is just scrolling the one
page (see [`ScrollToDirective`](./frontend.md#scrolltodirective) in
frontend.md).

## Why zoneless change detection

`app.config.ts` calls `provideZonelessChangeDetection()` instead of the
traditional Zone.js-based change detection. Combined with
`ChangeDetectionStrategy.OnPush` on every component, this means Angular
only re-renders a component when one of the signals it reads actually
changes value — not on every DOM event, timer, or network response
anywhere in the app. For a mostly-static content site like this, that
keeps the JS bundle a little smaller (no Zone.js) and avoids unnecessary
re-renders from unrelated activity elsewhere on the page.

## No CI pipeline — by design, for now

There's no GitHub Actions workflow in this repository. Every push to `main`
triggers a build directly on Vercel (see [deployment.md](./deployment.md)),
and that build running `ng build` successfully *is* the safety check. Unit
tests (`npm test`) currently have to be run locally before pushing — they
are not yet wired into a required CI check. If that becomes worth
automating later, a GitHub Actions workflow that runs `npm test` and
`npm run build` on every pull request would be the natural next step.
