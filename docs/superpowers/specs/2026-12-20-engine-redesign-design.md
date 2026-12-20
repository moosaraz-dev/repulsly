# Repulsly redesign: "intelligent repurposing engine"

Date: 2026-12-20 · Status: draft for approval

## Intent

Repulsly's page currently reads as a careful human studio (warm paper, terracotta,
serif headings, "we find… we repurpose… we publish"). The owner wants it to pitch
something different: **Repulsly automates content repurposing with an intelligent
repurposing engine that turns your content into the formats each platform's
audience responds to, so it finds the right audience and your socials grow.**

The design must make that claim visible: the page should look and move like an
engine is running, while staying easy for the actual buyers (pastors, estate
agents, coaches, creators, small business owners) to read and trust.

## Goals

- The engine pitch lands in the first five seconds (hero copy + hero animation).
- The look feels intelligent and automated, but calm and trustworthy.
- Social platforms are recognisable through their brand colours.
- Everything stays editable in Pages CMS; no copy hard-coded in components.

## Non-goals

- No change to plans, prices, FAQs, audiences, services or samples copy (owner is happy with it).
- No new pages, no forms, no light/dark toggle (the site is Graphite only).
- No altered or oversized platform logos. Logos appear only to show where content is published (owner asked for logos).
- `src/pages/canvas.astro` (unpublished design option B) is left untouched.
- HTTPS for repulsly.com is a separate hosting issue, not part of this work.

## Anti-goals (failure even if it "works")

- Looks like every dark, purple AI startup. (Guard: graphite grey not black/purple, indigo used sparingly, colour only in the eye.)
- Gradient overload. Owner explicitly rejected gradient text, buttons and top bars as "too much".
- Claims the engine can't back up, or invented stats (e.g. audience ages, growth %).
- Motion that makes the page slow, janky on phones, or unusable with reduced motion.

## Approaches considered

Overall direction (shown as live mockups):
- A. **Engine room**, fully dark, glowing core. Strongest AI signal, but generic and cold for this audience.
- B. **Signal flow**, light page, node diagram. Friendly and clear, but quiet.
- C. **Dark engine hero, light page**. Proposed by me.
- **Chosen by owner: B's light look with A's animation style** (glowing core, streaming pulses).

Palette: Indigo + Cyan, Teal + Lime, Navy + Ember, Magenta → Amber. **Owner chose Indigo + Cyan (Indigo as the brand colour).**

Hero animation: Engine hub, Orbit, Prism, Audience network. Owner liked the hub style;
then asked for platform colours and for the engine to become an **eye**.

Gradient from platform colours: full spectrum, cool, warm. Then three subtle levels. **Owner: gradient must be subtle.**

Eye colourway: full social spectrum vs cool. **Owner chose full social spectrum, with a looping pupil dilation.**

## What the owner decided

1. **Graphite page (dark grey, not black)** — owner's choice from five greys. Tokens: page `#17181C`,
   section bands `#1E2025`, cards `#24262C`, lines/borders `#30333A`, text `#F2F3F5`, muted text `#A2A6B2`.
   (Earlier rounds explored light pages; the owner settled on Graphite.)
2. **Accent: soft indigo `#A5B4FC`** for the headline's second line and links (indigo tuned for dark), solid, not gradient.
   **Primary buttons: light pill** (`#F2F3F5` background, `#17181C` text).
3. **Platform brand colours** used for anything that represents a platform:
   Facebook `#1877F2`, Instagram gradient `#F58529 → #DD2A7B → #8134AF`, YouTube `#FF0000`,
   X `#0F1419`, LinkedIn `#0A66C2`, Blog/website `#10B981`.
4. **Subtle gradient.** The full colour lives in the engine. Elsewhere at most a thin spectrum hairline (e.g. under each "How it works" step).
5. **Hero engine = an "8K" eye.** Detailed iris of ~170 fibres coloured around the full social
   spectrum (blues → purple → pink → orange → red → back), with light flowing outward through the
   fibres like veins. It also has crypts, a collarette, a dark limbal ring, a glossy highlight, a breathing spectrum halo,
   a slow iris rotation, and a **pupil that loops: contracts sharply (focus), holds, slowly dilates (5 s)**.
6. **Hero layout.** Long-video player → into the eye → six hairlines out to the platform logos
   (Facebook, Instagram, YouTube, X, LinkedIn, Blog).
   The long video is drawn as a **YouTube-style player** (owner's request): near-black frame, a dim scene
   with a speaker silhouette and two abstract caption bars, a red progress bar with buffered section and
   scrubber that slowly advances, and a control row (play, next, volume, "12:04 / 42:18", CC, settings,
   fullscreen). **No title and no quoted text** (owner: the video should not be named). Label under it: "your long video".
   **Calm "Hairline" layout (owner's choice after "too cluttered"):** no cards and no previews. Smaller player,
   hair-thin lines (0.8 px, `#3A3D46` on graphite), lots of empty space. Two small light dots leave the player and are pulled into
   the pupil as it contracts (pupil's 5 s loop). Then a small dot in each platform's colour travels down its line
   in turn, and that **platform logo blooms from grey into full colour, then fades back**. All six light up every loop.
   **Hover, tap or keyboard focus on a logo** shows a light pill label (`#F2F3F5`, dark text) with what Repulsly makes for it:
   Facebook "Reels", Instagram "Reels · Carousels", YouTube "Shorts", X "Threads", LinkedIn "Posts",
   Blog "Articles". The logo shows in full colour while hovered. Each logo also has an accessible name ("Facebook: Reels").
   Mockup logos are hand-drawn; **the build must use each platform's official logo files**, unaltered, at small
   size, per their brand guidelines.
   **No dashed or rotating ring around the eye.** Instead, a **shadowy mist**: large blurred circles in the
   platform colours (low opacity) drifting slowly around the eye, plus a deep soft shadow beneath it. The player gets a
   1 px `#33363E` outline so it doesn't merge into the page. Grey (inactive) logos sit at ~55% opacity.
   X's logo is black-on-black on this page, so it reads as a white X; that is how X presents on dark backgrounds.
   **Calmer hero styling:** eyebrow in muted grey monospace, light pill button, headline second line soft indigo.
   No YouTube logo or red play-button mark (trademarked); the look comes from the layout and red progress bar.
7. **Hero copy:**
   - Eyebrow: "Stop being your own social media manager" (changed by owner after build; was "Intelligent content repurposing")
   - Headline (unchanged): "One video in. A month of content out." (second line in soft indigo)
   - Subhead: "Our repurposing engine turns one long video into shorts, carousels and posts shaped for each platform, so your content finds the right audience and your channels grow."
   - Note and button text unchanged.

Reference mockups: `.superpowers/brainstorm/7581-1797783105/content/graphite-hero.html` (hero) and `greys.html` option 5 (whole page).

## My calls (owner to check)

- **Section rhythm:** sections alternate between page `#17181C` and band `#1E2025`, separated by `#30333A` hairlines.
- **Type:** drop the Newsreader serif (reads "editorial studio"). Headings and body in Inter (already
  installed). Small labels, step numbers and platform metadata in a monospace (JetBrains Mono via
  Fontsource) to give the "system" feel the mockups have.
- **"How it works" copy**, reworded around the engine (heading and steps are in the CMS):
  - Heading: "Record once. The engine handles the rest."
  - 01 Send one video: unchanged.
  - 02 **The engine finds the moments**: "It picks out the strongest moments and ideas in your video."
  - 03 **Reshaped for every feed**: "Each moment becomes captioned shorts, carousels, posts and articles in your voice, in the format each platform rewards."
  - 04 **Published where your audience is**: "Your content goes out across Facebook, Instagram, YouTube, X and LinkedIn. Send your next video and repeat every month."
  - Shown as a horizontal pipeline (numbered nodes on an indigo line, mono labels INPUT · DETECT · RESHAPE · REACH).
- **Problem, Services, Samples, Pricing, Audience, FAQ, Final CTA:** same content and structure,
  restyled to the Graphite tokens: `#24262C` cards, `#30333A` borders, soft indigo accents, mono micro-labels.
  The highlighted plan (Growth) gets a faint indigo glow and border.
  Services cards get a small platform-colour strip matching the platforms listed in each card.
- **Final CTA band:** a small static version of the eye beside the call to action, so the page ends on the engine.
- **Logo and favicon:** recoloured for dark (light mark, soft indigo accent); shape unchanged.
- **Header and footer:** header stays sticky, graphite with a hairline border and a light pill button.
  Footer on the band colour `#1E2025` with muted text.
- **Mobile:** hero stacks (copy, then player → eye). The six logos become a single row under the eye, the
  hairlines are hidden, and a tap on a logo shows its label.
- **Motion and performance:** the eye is generated at build time as inline SVG (deterministic, no JS
  library). Animations pause when the hero is off-screen. `prefers-reduced-motion` shows a still eye
  with the pupil mid-size. Target: no layout shift, page still under ~250 KB before fonts.

## Left to the builder

- Exact spacing, radii and shadow values within the look above.
- Whether the eye is one Astro component with a size prop (hero, final CTA) or two.
- Making sure the second headline line, buttons and all text meet WCAG AA contrast.

## Done when

- The home page matches this document on desktop and phone, all copy still comes from
  `src/data/content/*.json`, `astro check` passes, the build succeeds, and the owner has seen it
  running locally before anything is pushed.
