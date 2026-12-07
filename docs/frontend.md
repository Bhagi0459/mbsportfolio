# Frontend

Everything in this project is frontend — there's no backend to separate it
from (see [architecture.md](./architecture.md)). This doc covers how the
Angular layer itself is put together: the component list, the shared
directives that give the site its feel, and the styling system.

## Framework choices

- **Angular 20**, using [standalone components](./glossary.md#standalone-component)
  throughout — no `NgModule` anywhere in the app.
- **Signals** for all state, both static content (via
  `PortfolioContentService`) and local UI state (accordion open/closed,
  nav scroll position, theme).
- **Zoneless change detection** (`provideZonelessChangeDetection()`) with
  `ChangeDetectionStrategy.OnPush` set on every component.
- **RxJS** is a listed dependency but isn't actually used for anything in
  this app currently — there's no async data stream to manage since
  content is static. It's included because it's a core part of the
  Angular developer's toolkit this site is meant to showcase, and because
  `@angular/*` packages pull it in as a peer dependency regardless.

## Component map

Every section of the page is its own standalone component, composed
together in [`app.html`](../src/app/app.html):

| Component | Section | Notable behaviour |
|---|---|---|
| `Nav` | floating pill bar | Scroll-spy (highlights the current section) via `IntersectionObserver`; light/dark theme toggle; collapses to a menu on mobile |
| `Hero` | `#home` | Bento grid of tiles (intro, photo, experience, live IST clock, current role, stack, résumé) with a 3D flip-up entrance sequenced by `--seq`, plus an infinite tech marquee |
| `HeroScene` | inside the hero intro tile | Three.js desk scene, lazy-loaded: a laptop whose lid opens on load and whose screen (a canvas texture drawn by `laptop-screen.ts`) types an Angular + GenAI component then runs `ng build`, an EF Core SQL Server migration and the API; a desk lamp with soft shadows (click to switch), a steaming mug, a plant and drifting dust. Follows the pointer, drag to turn, reacts to scroll, pauses off-screen, still frame under reduced motion, recolours on theme change |
| `Manifesto` | between hero and About | Uppercase statement; each word lights up with scroll progress (all lit under reduced motion) |
| `InspectOverlay` | fixed layer over the page | Design-tool style selection box + `tag.class W × H` label that glides onto the hovered element, plus a trailing cursor ring that grows over links. Fine pointers only, off under reduced motion, `pointer-events: none` |
| `SkillGlobe` | inside the Skills grid | CSS-3D sphere of every skill tag (no WebGL) — drifts, follows the pointer, drag to spin |
| `About` | `#about` | Bio paragraphs + education, from `PortfolioContentService` |
| `Experience` | `#experience` | Accordion timeline — one role expanded at a time |
| `Skills` | `#skills` | Grouped skill "nodes" sized by a 1–5 weight, not a fabricated percentage |
| `Projects` | `#work` | Featured personal projects (with mocked UI previews) + collapsible enterprise case studies |
| `Insights` | `#insights` | Cards linking out to real LinkedIn posts |
| `Services` | `#services` | Freelance offerings + marketplace profile links |
| `Certifications` | `#certifications` | Certification cards |
| `Contact` | `#contact` | Contact links (email, LinkedIn, GitHub, freelance platforms) |
| `SiteFooter` | footer | Copyright line + "back to top" |

Shared, reusable pieces live under `src/app/shared/`:

- **`SectionHeading`** — the `"01 — About"` / title / lead paragraph header
  repeated at the top of every section.
- **`TechIcon`** — looks up a small brand-coloured SVG mark for a stack
  entry (e.g. `"Angular"` → the Angular shield). Returns nothing for
  generic tags like `"Administration"` — see the `ICON_KEYS` map in
  [`tech-icon.ts`](../src/app/shared/components/tech-icon/tech-icon.ts) if
  you need to add a new one.

## Directives

Three small directives do all of the site's interactive behaviour outside
of individual components' own state:

### `RevealDirective` (`[appReveal]`)

Adds a `.is-visible` class the first time an element scrolls into view,
using an `IntersectionObserver`, then stops watching it. The actual fade
+ slide-up animation is plain CSS (`.reveal` / `.reveal.is-visible` in
`styles.scss`) — the directive's only job is toggling one class at the
right moment. Pass a number (`[appReveal]="2"`) to stagger multiple
elements in sequence. Skips the observer entirely and reveals immediately
if `prefers-reduced-motion` is set.

### `ScrollToDirective` (`a[appScrollTo]`)

Every "jump to section" link (`Scroll to About`, nav links, `Back to top`)
uses this instead of relying on the browser's native `#hash` anchor
scrolling. Native fragment scrolling isn't reliable across every
browser/embedding context; this directive intercepts the click,
scrolls the target into view itself (`behavior: 'instant'`, not
`'smooth'` — smooth scrolling can silently get throttled on background
tabs), and then updates the URL hash manually via
`history.replaceState`. The plain `href="#id"` is kept in the markup so
things like "open in new tab" and no-JS fallback still work.

### `SpotlightDirective` (`[appSpotlight]`)

Turns any element into a bento tile (adds the global `.tile` class). On
`pointermove` it writes the pointer position to `--mx` / `--my` (a soft
radial spotlight painted by `.tile::before`) and a tilt angle to
`--rx` / `--ry` (used by `.tile`'s `perspective() rotateX() rotateY()`
transform), plus `--gx` for the sliding glare in `.tile::after`. Tilt
strength scales down for wide tiles. No tilt on touch devices or under
`prefers-reduced-motion`.

## Styling system

There are two themes, dark (default) and light, defined as CSS custom
properties at the top of [`styles.scss`](../src/styles.scss) under
`[data-theme='dark']` and `[data-theme='light']` — colours, plus shared
fonts, spacing, border radii, and motion durations. Every component's
`.scss` file consumes these tokens rather than hardcoding values, so the
whole site's look can be adjusted from one place.

Shared, reusable class names (`.btn`, `.chip`, `.tile`, `.section-inner`,
`.reveal`, `.eyebrow`) also live in the global
`styles.scss`, since they're used identically across many components.
Anything specific to one section lives in that section's own `.scss` file,
scoped automatically by Angular's view encapsulation.

## Accessibility notes

- All decorative SVGs and background elements are `aria-hidden="true"`.
- Interactive accordions (`Experience`, `Projects`) use a real `<button>`
  with `[attr.aria-expanded]` bound to the open/closed state.
- The theme toggle has an `aria-label` that names the theme it switches to.
- Motion (reveal animations, the tilt effect, the 3D hero scene and skill
  globe) is
  disabled or shortened for users with `prefers-reduced-motion: reduce`
  set at the OS level.
