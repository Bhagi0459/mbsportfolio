# Glossary

Plain-language explanations of the terms used elsewhere in these docs and
in the codebase, aimed at someone who knows some programming but hasn't
necessarily used Angular before.

### Component

A self-contained chunk of UI: a template (HTML), styles (CSS), and a
TypeScript class that holds its logic and data. This entire site is
components nested inside components — `App` contains `Hero`, `About`,
`Experience`, and so on, each of which is its own component.

### Standalone component

Older Angular apps grouped components into `NgModule`s — a separate
bookkeeping file that declared "these components belong together."
Standalone components remove that requirement: each component declares
its own dependencies directly (`imports: [...]` in its `@Component`
decorator) and can be used on its own. Every component in this project is
standalone; there are no `NgModule`s anywhere.

### Signal

A container for a value that Angular can watch. When you read a signal
inside a template (`identity()`) or another reactive context, Angular
tracks that read; when the signal's value later changes, only the things
that actually read it get updated — not the whole page. Signals replace
plain class properties (`this.foo = 'bar'`) for anything the UI needs to
react to. In this project, both the static content (`PortfolioContentService`)
and transient UI state (which accordion is open, the current theme) are
signals.

### `computed()`

A signal whose value is derived from other signals, recalculated
automatically when any of them change — e.g. `TechIcon`'s `key` signal is
computed from its `name` input.

### `input()`

The signals-based way for a component to accept data from whatever's
rendering it, e.g. `readonly title = input.required<string>();` in
`SectionHeading`. Replaces the older `@Input()` decorator.

### `output()`

The signals-based way for a component to emit an event to its parent,
e.g. `complete = output<void>()` in a child, which a parent listens to
with `(complete)="onComplete()"`. This app doesn't currently need one.

### Change detection

The process Angular uses to figure out "did anything change, and if so,
which parts of the DOM need updating?" Traditionally this ran via
**Zone.js**, a library that patches browser APIs (timers, event listeners,
promises) so Angular can be notified whenever *anything* async happens
anywhere in the app, then re-checks everything. This project instead uses:

### Zoneless change detection

A newer Angular mode (`provideZonelessChangeDetection()`) that drops
Zone.js entirely. Instead of reacting to "something async happened
somewhere," Angular only re-renders a component when a signal it actually
reads changes value. Smaller JS bundle, more predictable updates.

### `OnPush`

A change-detection setting on a component (`changeDetection:
ChangeDetectionStrategy.OnPush`) that tells Angular "only re-check this
component when its inputs change or a signal it reads changes" — as
opposed to re-checking it on every change-detection pass regardless.
Every component in this project sets this explicitly.

### Directive

Like a component, but without its own template — it attaches *behaviour*
to an existing HTML element. This project has three:
[`RevealDirective`](./frontend.md#revealdirective-appreveal) (fade-in on
scroll), [`ScrollToDirective`](./frontend.md#scrolltodirective-ascrollto)
(smooth in-page navigation), and
[`SpotlightDirective`](./frontend.md#spotlightdirective-appspotlight)
(cursor spotlight and 3D tilt on bento tiles).

### `IntersectionObserver`

A browser API that tells you when an element enters or leaves the visible
viewport, without manually calculating scroll positions on every scroll
event (which is slow). Used by `RevealDirective` (to trigger the fade-in
animation) and by the nav bar (to highlight the section currently in
view).

### `DestroyRef`

An Angular utility that lets any injectable (a component, directive, or
service) register cleanup code (`destroyRef.onDestroy(() => ...)`) that
runs when that instance is destroyed — e.g. clearing timers or
disconnecting an `IntersectionObserver` so it doesn't keep running after
the component is gone.

### `prefers-reduced-motion`

A CSS media feature that reflects an OS-level accessibility setting some
users enable to reduce or disable animations (motion sickness, vestibular
disorders, or just personal preference). This project checks it in
JavaScript (to freeze the 3D scenes and skip directive-driven effects) and in CSS (`styles.scss` shortens all transitions/animations
globally when it's set).

### RxJS / Observable

A library for working with streams of asynchronous values over time (e.g.
a search input firing off debounced API calls). Listed as a dependency
here because it ships with Angular and is part of the broader Angular
skill set this site showcases, but this particular app doesn't have any
asynchronous data streams to manage, so it isn't actually used in the
code yet.

### SPA (single-page application)

A site that loads one HTML page once, then updates the DOM in place with
JavaScript instead of requesting a new page from the server on every
navigation. This site is a single-*section* SPA — there's technically
only one "page," and "navigating" just means scrolling to a different
section of it.

### Static site

A site made of pre-built HTML/CSS/JS files served as-is, with no
server-side code generating the response per-request. This project builds
to a static site and is hosted that way on Vercel — there's no server
process running to reason about, scale, or secure.

### Build budget

A limit Angular's build tooling enforces on output size (see
`angular.json`), so bundle size regressions are caught at build time
(as a warning or a hard failure) instead of silently shipping to
production.
