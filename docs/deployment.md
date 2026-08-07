# Deployment

## Where it's hosted

The site is deployed on **Vercel** as the `portfolio-ng` project, linked to
the `Bhagi0459/mbsportfolio` GitHub repository. There is no `vercel.json`
in this repo — Vercel auto-detects the Angular framework from
`angular.json` and `package.json`, and knows how to run the build and find
the output on its own.

Local link metadata (project ID, org ID) lives in `.vercel/project.json`,
created the first time the project was linked with the Vercel CLI. That
folder is git-ignored — it's local machine state, not something to share
or commit.

## What happens on push

1. `git push` to `main` (or opening a pull request) notifies Vercel via
   its GitHub integration.
2. Vercel runs `npm install`, then the project's build command
   (effectively `ng build`, which defaults to the `production`
   configuration in `angular.json`).
3. `ng build` type-checks the whole app (`strict` TypeScript +
   `strictTemplates`), compiles it, and writes static output to
   `dist/portfolio-ng/browser/`.
4. Vercel serves that output directory as a static site on its CDN.
5. Pushes to `main` deploy to the production URL
   (mbs-portfolio-app.vercel.app); other branches and pull requests get
   their own preview URL automatically.

There's no separate "deploy" command to run manually — pushing to GitHub
*is* the deploy trigger. If a build fails (a TypeScript error, a failed
budget check, etc.), Vercel will show the failed build in its dashboard
rather than updating the live site, so the previous successful deploy
keeps serving traffic.

## Build budgets

`angular.json` sets a production bundle-size budget: a warning at 500 kB
and a hard error at 1 MB for the initial JS bundle, and 4 kB / 8 kB for
any single component's styles. If a change pushes the bundle over budget,
the build fails loudly rather than silently shipping a bloated page — the
fix is usually trimming an import or splitting a large asset, not raising
the budget.

## Running a production build locally

Useful before pushing, to catch anything Vercel would otherwise catch for
you:

```bash
npm run build
```

Output goes to `dist/portfolio-ng/browser/`. You can serve it locally with
any static file server to sanity-check the production bundle, e.g.:

```bash
npx serve dist/portfolio-ng/browser
```

## Environment variables / secrets

None. There is nothing to configure — no API keys, no backend URL, no
feature flags. The entire site is static content plus static assets
(images, the résumé PDF, favicons) under `public/`.
