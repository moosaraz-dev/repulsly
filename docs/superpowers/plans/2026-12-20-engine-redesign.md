# Engine Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the Repulsly landing page in the approved "intelligent repurposing engine" design (Graphite page, spectrum eye, hairline platform flow) while keeping all existing written content from the CMS files.

**Architecture:** Astro static site. The eye is a deterministic SVG string built at compile time by a small TypeScript module (`src/lib/eye.ts`) and inlined by an Astro component; no runtime JS library. All copy keeps coming from `src/data/content/*.json` via `src/data/site.ts`; the only copy changes are the ones the spec fixes (hero eyebrow/subhead, "How it works"). Tests use Node's built-in test runner: unit tests import `.ts` directly (Node 24 strips types), site tests read the built `dist/index.html`.

**Tech Stack:** Astro 7, plain CSS, TypeScript, `node:test`, Fontsource (Inter Variable, JetBrains Mono Variable), `simple-icons` (CC0 platform logo paths).

**Spec:** `docs/superpowers/specs/2026-12-20-engine-redesign-design.md`

## Global Constraints

- Graphite tokens: page `#17181C`, band `#1E2025`, card `#24262C`, line `#30333A`, text `#F2F3F5`, muted `#A2A6B2`, accent `#A5B4FC`.
- Primary button: light pill, background `#F2F3F5`, text `#17181C`, `border-radius: 999px`.
- Platform colours: Facebook `#1877F2`, Instagram `#F58529 → #DD2A7B → #8134AF`, YouTube `#FF0000`, X `#0F1419`, LinkedIn `#0A66C2`, Blog `#10B981`.
- Eye spectrum stops, in order: `#0A66C2 #1877F2 #6E3AD6 #8134AF #DD2A7B #F58529 #FF3D3D #DD2A7B #8134AF #0A66C2`.
- Pupil loop: 5 s; radius `0.42R → 0.19R → 0.19R → 0.42R → 0.42R` at keyTimes `0;.14;.42;.8;1`, spline easing.
- Hover labels: Facebook "Reels", Instagram "Reels · Carousels", YouTube "Shorts", X "Threads", LinkedIn "Posts", Blog "Articles".
- No dashed/rotating ring around the eye; no gradient text, gradient buttons or gradient top bars.
- Player has no title and no quoted text; label under it is exactly "your long video".
- No serif font (Newsreader removed). Headings/body Inter; micro-labels JetBrains Mono.
- Every visible string comes from `src/data/content/*.json` (CMS-editable); none hard-coded in components except UI chrome (aria labels, "your long video", hover labels).
- `prefers-reduced-motion: reduce` → no animation; eye static with pupil at `0.3R`.
- Nothing is pushed to GitHub until the owner has reviewed it running locally.

## Review Focus

1. **SMIL keyTimes past 1.** Any `keyTimes` value > 1 silently kills that animation (this already happened in a mockup: only Facebook lit). Expect every logo to bloom each loop. → Task 2 and Task 4 tests assert all keyTimes lists are ascending and within [0,1].
2. **CMS edits with long or missing text.** Owner edits a step title to something long, or deletes the optional `heading`. Expect layout to wrap, not overflow, and a sensible default heading. → Task 5 test with a missing heading.
3. **Phone widths (360 px).** Expect hero to stack, logos in one row, no horizontal scroll. → Task 7 screenshot check at 360 × 800 plus a test that the logo row CSS exists.
4. **Keyboard and screen-reader users.** Expect each platform logo to be focusable with an accessible name like "Facebook: Reels", and the label to appear on focus. → Task 4 test.
5. **Duplicate SVG ids** when the eye renders twice (hero + final CTA). Expect both to render correctly. → Task 2 test that two renders with different `id` share no `id="…"` values.

---

### Task 1: Graphite tokens, fonts, buttons, logo, test harness

**Files:**
- Modify: `package.json` (add `test` script; add deps `@fontsource-variable/jetbrains-mono`, `simple-icons`)
- Modify: `src/styles/global.css` (`:root` tokens, headings, `.eyebrow`, `.btn-primary`, `.btn-secondary`, `.section-alt`)
- Modify: `src/layouts/Base.astro` (font imports, `theme-color`)
- Modify: `src/components/Logo.astro`, `public/favicon.svg`
- Create: `tests/site.test.mjs`

**Interfaces:**
- Produces: CSS custom properties `--color-background #17181C`, `--color-surface-alt #1E2025`, `--color-surface #24262C`, `--color-border #30333A`, `--color-foreground #F2F3F5`, `--color-muted-foreground #A2A6B2`, `--color-accent #A5B4FC`, `--font-heading` = `--font-body` = Inter stack, `--font-mono: 'JetBrains Mono Variable', ui-monospace, monospace`. Test helper `html()` in `tests/site.test.mjs` returning `dist/index.html` text, and `css()` returning all `dist/_astro/*.css` concatenated.

- [ ] **Step 1: Install fonts and logo set** — `npm install @fontsource-variable/jetbrains-mono simple-icons`. Add `"test": "astro build && node --test tests/"` to `package.json` scripts.
- [ ] **Step 2: Write failing tests** in `tests/site.test.mjs`: `tokens are graphite` (css contains `#17181c` and `#a5b4fc`, case-insensitive), `no serif font` (css and html contain no `Newsreader`), `theme colour is graphite` (html contains `name="theme-color" content="#17181C"`), `primary button is light pill` (css rule for `.btn-primary` contains `#f2f3f5`).
- [ ] **Step 3: Run** `npm test` — expect those 4 to FAIL.
- [ ] **Step 4: Implement** the tokens above in `:root`; remove Newsreader imports; import `@fontsource-variable/jetbrains-mono`; `.eyebrow` uses `--font-mono`, muted colour, `letter-spacing: .16em`; `.btn-primary` light pill per Global Constraints, hover `#FFFFFF`; `.btn-secondary` border `--color-border`, text `--color-foreground`. Logo tile `#F2F3F5`, mark `#17181C`, dot `#A5B4FC`; favicon the same.
- [ ] **Step 5: Run** `npm test` — PASS. `npx astro check` — 0 errors.
- [ ] **Step 6: Commit** `feat: graphite tokens, Inter + mono fonts, light pill buttons`

### Task 2: Eye renderer

**Files:**
- Create: `src/lib/eye.ts`
- Create: `src/components/EngineEye.astro`
- Test: `tests/eye.test.ts`

**Interfaces:**
- Produces: `renderEye(o: { id: string; cx: number; cy: number; r: number; fibers?: number; animated?: boolean }): string` — returns SVG *fragment* (no `<svg>` wrapper): `<defs>`, mist, iris, fibres, veins, crypts, collarette, limbal ring, pupil, highlights. `fibers` default 170. `animated: false` omits all `<animate>` and `class="vein|iris-turn|iris-flex"` and sets pupil r = `0.3r`. Ported from the approved mockup generator (seeded PRNG, seed 7, so output is identical every build). Mist = 5 blurred circles (`#8134AF #1877F2 #DD2A7B #F58529 #312E81`, opacity .12–.26, slow `animateTransform` drift 14–25 s) + shadow ellipse `#000` opacity .55 below the eye.
- Produces: `<EngineEye id size animated />` — wraps `renderEye` in `<svg viewBox="0 0 {size} {size}" data-engine-eye role="img" aria-label="Repulsly engine">` via `set:html`.

- [ ] **Step 1: Write failing tests** in `tests/eye.test.ts`: `is deterministic` (two calls equal), `draws the requested fibres` (count of `class="fib"` paths === 140 for `fibers: 140`), `has no dashed ring` (no `stroke-dasharray` outside elements with `class="vein"`), `pupil loop matches spec` (contains `keyTimes="0;.14;.42;.8;1"` and values starting `${0.42*r}`), `all keyTimes are valid` (every `keyTimes="…"` list is ascending, starts at 0, ends at 1, all ≤ 1), `ids are scoped` (renders with id `a` and `b` share no `id="…"` value), `static mode has no animation` (`animated:false` output has no `<animate`).
- [ ] **Step 2: Run** `node --test tests/eye.test.ts` — FAIL (module missing).
- [ ] **Step 3: Implement** `renderEye` and `EngineEye.astro`. Mark each fibre path `class="fib"`.
- [ ] **Step 4: Run** — PASS.
- [ ] **Step 5: Commit** `feat: deterministic spectrum eye renderer`

### Task 3: Platform data and logos

**Files:**
- Create: `src/data/platforms.ts`
- Create: `src/components/PlatformLogo.astro`
- Test: `tests/platforms.test.ts`

**Interfaces:**
- Produces: `export const platforms: { key: 'facebook'|'instagram'|'youtube'|'x'|'linkedin'|'blog'; name: string; color: string; tip: string }[]` in that order, colours and tips from Global Constraints (Instagram `color` = `#DD2A7B` for dots; logo uses the gradient).
- Produces: `<PlatformLogo platform={key} size={16} />` → SVG using the official mark from `simple-icons` (`siFacebook`, `siInstagram`, `siYoutube`, `siX`, `siLinkedin`; brand hex from Global Constraints, Instagram filled with its gradient), and for `blog` a globe glyph in `#10B981`. Unaltered paths, `aria-hidden="true"`.

- [ ] **Step 1: Write failing tests**: `six platforms in order`, `tips match spec` (exact strings), `colours match spec`.
- [ ] **Step 2: Run** `node --test tests/platforms.test.ts` — FAIL.
- [ ] **Step 3: Implement** `platforms.ts` and `PlatformLogo.astro`.
- [ ] **Step 4: Run** — PASS.
- [ ] **Step 5: Commit** `feat: platform data and official logo marks`

### Task 4: Hero with player → eye → hairline flow

**Files:**
- Create: `src/components/EngineFlow.astro`
- Modify: `src/components/Hero.astro` (replace the old diagram and styles)
- Modify: `src/data/content/hero.json`
- Test: `tests/site.test.mjs` (add hero tests)

**Interfaces:**
- Consumes: `renderEye` (Task 2), `platforms` + `PlatformLogo` (Task 3).
- Produces: `<EngineFlow />` — one `<svg viewBox="0 0 440 300" data-engine-flow>` containing: player (geometry and controls exactly as `graphite-hero.html` mockup, 1 px `#33363E` outline, red progress advancing over 15 s), `#3A3D46` 0.8 px hairlines, two white input dots synced to the pupil (arrive at 0.13 of the 5 s loop), per-platform dot leaving at `T0(i) = .30 + .05i`, arriving at `T1(i) = T0(i) + .12`, logo bloom keyTimes `0;T1;T1+.03;T1+.16;T1+.24;1`. Each platform is `<g class="plat" tabindex="0" role="img" aria-label="{name}: {tip}">` with grey logo (saturate 0, alpha .55), timed colour logo, hover colour logo, and a light pill label (`#F2F3F5`, text `#17181C`) shown on `:hover` / `:focus-visible`.

- [ ] **Step 1: Update copy** in `hero.json`: `eyebrow` = "Intelligent content repurposing"; `subhead` = "Our repurposing engine turns one long video into shorts, carousels and posts shaped for each platform, so your content finds the right audience and your channels grow." (other fields unchanged).
- [ ] **Step 2: Write failing tests**: `hero copy comes from json` (html contains hero.json `eyebrow`, `subhead`, `note`, both tagline sentences), `eye is in the hero` (html has `data-engine-flow` and `class="fib"`), `six focusable platforms` (6 matches of `class="plat" tabindex="0"` and each `aria-label="Facebook: Reels"` … `"Blog: Articles"`), `player is unnamed` (inside `data-engine-flow`, the only text nodes are `12:04 / 42:18`, `CC`, `your long video` and the six tips), `all keyTimes valid` (same check as Task 2, over the whole page).
- [ ] **Step 3: Run** `npm test` — FAIL.
- [ ] **Step 4: Implement** `EngineFlow.astro`; rewrite `Hero.astro` as two columns (copy left: eyebrow, h1 with second sentence in `--color-accent`, subhead, primary button from `cta`, note; `EngineFlow` right). Delete the old `.flow` diagram markup and CSS.
- [ ] **Step 5: Run** `npm test` — PASS.
- [ ] **Step 6: Commit** `feat: hero engine flow with spectrum eye and platform hairlines`

### Task 5: "How it works" pipeline

**Files:**
- Modify: `src/data/content/how-it-works.json`, `src/data/site.ts`, `.pages.yml`, `src/components/HowItWorks.astro`
- Test: `tests/site.test.mjs`, `tests/site-data.test.ts`

**Interfaces:**
- Produces: `export const howItWorks: { heading: string; steps: { title: string; body: string }[] }` in `site.ts`; `heading` defaults to "Record once. The engine handles the rest." when missing. Keep `steps` export for compatibility.

- [ ] **Step 1: Update copy** in `how-it-works.json`: add `"heading": "Record once. The engine handles the rest."`; steps 2–4 titles and bodies exactly as the spec's "My calls" list; step 1 unchanged. Add a `heading` string field to the `how-it-works` entry in `.pages.yml`.
- [ ] **Step 2: Write failing tests**: `site-data.test.ts` → `heading defaults when missing` (call the exported `withHowItWorksDefaults({ steps: [] })` → heading equals the default). `site.test.mjs` → `pipeline uses json copy` (html contains heading and all 4 titles and bodies), `pipeline labels` (html contains `INPUT`, `DETECT`, `RESHAPE`, `REACH`).
- [ ] **Step 3: Run** — FAIL.
- [ ] **Step 4: Implement** `withHowItWorksDefaults(data)` in `site.ts`; restyle `HowItWorks.astro` as a horizontal pipeline: numbered mono nodes on a 2 px `--color-accent` line, mono micro-labels, a 2 px spectrum hairline under each step using platform colours in order (Facebook, Instagram pink, YouTube, LinkedIn); stacks vertically under 720 px.
- [ ] **Step 5: Run** — PASS.
- [ ] **Step 6: Commit** `feat: engine pipeline for how it works`

### Task 6: Restyle remaining sections, header, footer, final CTA

**Files:**
- Modify: `src/components/{Header,Problem,Services,Samples,Pricing,Audience,Faq,FinalCta,Footer}.astro`
- Test: `tests/site.test.mjs`

**Interfaces:**
- Consumes: `EngineEye` (Task 2, `animated={false}`, size 160, id `cta-eye`), `platforms` (Task 3).

- [ ] **Step 1: Write failing tests**: `all written content is on the page` (walk every string value in every `src/data/content/*.json` except `settings.json` url/nav hrefs, `cta.subject`, `cta.body` and `samples` file fields; each must appear in html after HTML-entity decoding), `final CTA shows a still eye` (html contains `id="cta-eye"` region with `data-engine-eye` and no `<animate` inside it), `growth plan highlighted` (the Growth plan card has class `featured`).
- [ ] **Step 2: Run** — FAIL on the last two (content test should already pass; if it fails, that names the missing copy).
- [ ] **Step 3: Implement**: cards `--color-surface` with `--color-border`; section rhythm alternates `--color-background` / `--color-surface-alt` with hairline borders; Services cards get a 2 px strip in the colours of platforms named in each card's `detail` (match by platform name); Growth plan `featured` with faint `#A5B4FC` glow and border; header sticky graphite with hairline border and light pill button; footer on `--color-surface-alt`, muted text; FinalCta two columns with the still eye.
- [ ] **Step 4: Run** `npm test` — PASS; `npx astro check` — 0 errors.
- [ ] **Step 5: Commit** `feat: restyle sections for graphite design`

### Task 7: Motion, phone layout, performance; local review

**Files:**
- Modify: `src/layouts/Base.astro` (pause script), `src/components/EngineFlow.astro`, `src/components/Hero.astro` (responsive CSS)
- Modify: `README.md` (editing notes: hero/how-it-works fields, logos source)
- Test: `tests/site.test.mjs`

- [ ] **Step 1: Write failing tests**: `reduced motion stops the engine` (css contains a `prefers-reduced-motion` block setting `animation: none` for `.vein`, `.iris-turn`, `.iris-flex`), `offscreen pause hook` (html has a script referencing `pauseAnimations` and `data-engine-flow`), `phone layout` (css has a `max-width: 720px` rule that hides `.hairline` and lays out `.plat` in a row), `page weight` (size of `dist/index.html` + all `dist/_astro/*.css` + `*.js` < 250 000 bytes).
- [ ] **Step 2: Run** — FAIL.
- [ ] **Step 3: Implement**: IntersectionObserver in `Base.astro` that calls `svg.pauseAnimations()` / `unpauseAnimations()` and toggles `.is-paused` (CSS `animation-play-state: paused`) on `[data-engine-flow]`, `[data-engine-eye]`; reduced-motion also calls `pauseAnimations()` on load and sets pupil to static. Phone (< 720 px): hero stacks copy → player+eye; the six logos render as an HTML row under the SVG (same `.plat` markup, tap shows label), SVG hairlines hidden.
- [ ] **Step 4: Run** `npm test` — PASS.
- [ ] **Step 5: Visual check** with headless Edge screenshots of `npm run preview` at 1440 × 900 and 360 × 800; compare against `graphite-hero.html` and `greys.html` option 5. Confirm: no horizontal scroll at 360, every logo blooms within one loop (screenshots at 2.3 s and 3.3 s).
- [ ] **Step 6: Commit** `feat: motion controls, phone layout, docs`
- [ ] **Step 7: Owner review** — run `npm run dev`, give the owner `http://localhost:4321`. Do not push until they approve.
