# Engineering blueprint

This is the technical documentation for the portfolio site — written so anyone
picking up the codebase for the first time (including future-you) can get
oriented quickly, without needing to read every file first.

If you're new to Angular, read [glossary.md](./glossary.md) alongside
whichever section you're working through — it explains the terms used here
in plain language.

## Contents

- [architecture.md](./architecture.md) — how the app is put together, the
  data flow, and why it's structured this way
- [frontend.md](./frontend.md) — the Angular layer in detail: components,
  directives, styling system, animation approach
- [deployment.md](./deployment.md) — how a change goes from a local edit to
  the live site
- [glossary.md](./glossary.md) — plain-language explanations of the
  Angular/web concepts used throughout the project

## The one-paragraph version

This is a static, single-page Angular application — there is no backend,
database, or API. Every piece of content (experience, projects, skills,
etc.) lives in one TypeScript file as plain data, gets exposed to components
through a single read-only service, and the whole thing is built into static
HTML/CSS/JS and deployed to Vercel. There's nothing to authenticate, nothing
to store, and nothing server-side to reason about — which is deliberate: it
keeps the site fast, cheap to host, and simple to maintain.
