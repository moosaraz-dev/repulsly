# Repulsly

Landing page for [repulsly.com](https://repulsly.com). Built with Astro and
plain CSS, and output as static files that run on any host.

## Run it

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # static site in dist/
npm run preview   # serve the built site
```

## Editing the page

### With the CMS (no code)

The site uses [Pages CMS](https://pagescms.org). Sign in there with GitHub,
open `moosaraz-dev/repulsly`, and edit any section from the sidebar. Saving
commits the change to GitHub, and the host rebuilds the live site.

The CMS is set up in `.pages.yml`. Uploaded files go to `public/samples/`.

### In code

- **All words, prices and FAQs:** the JSON files in `src/data/content/`
  (one per section, loaded by `src/data/site.ts`)
- **Colors, fonts and spacing:** `src/styles/global.css`, under `:root`
- **Sections:** `src/components/`, in page order in `src/pages/index.astro`

## Adding real samples

1. Put the files in `public/samples/`. Use `.mp4` for shorts and `.webp` for carousel slides.
2. Add an entry for each under **Samples** in the CMS, or to
   `src/data/content/samples.json`. The CMS can upload the files for you.

Until a sample is added, the "See it in action" section shows empty frames
and asks the visitor for their own video. Add only real work made from real
videos.

## Still to confirm

Not yet confirmed:

- Whether we publish directly or hand over a scheduled content calendar
- Turnaround time
- Whether clients approve posts before they go live
- Cancellation terms and any minimum term
- Price for an extra video beyond the plan
- Contact method (the page currently uses `hello@repulsly.com`)
- Final package names and numbers

Answers about turnaround, approval, cancellation and extra videos can go in
as FAQ entries once they're decided.

## Deploying

The site is hosted on GitHub Pages. Every push to `main`, including saves in
the CMS, runs `.github/workflows/deploy.yml`, which builds the site and
publishes it to https://repulsly.com within a minute or two. Progress shows
under the repo's **Actions** tab.

The custom domain is set in `public/CNAME` and in the repo's
**Settings > Pages**. DNS for repulsly.com is managed at Namecheap.

## Design notes (engine redesign)

- **Hero:** the eyebrow, headline, subhead and note come from *Hero* in the CMS. The second sentence of the headline is shown in soft indigo.
- **How it works:** the section heading and the four steps come from *How it works* in the CMS. If the heading is left blank, the page shows "Record once. The engine handles the rest."
- **The eye and the platform animation** are drawn in code (`src/lib/eye.ts`, `src/components/EngineFlow.astro`). The platform labels (Reels, Shorts, Threads…) live in `src/data/platforms.ts`.
- **Logos:** Facebook, Instagram, YouTube and X use the official marks from the `simple-icons` package. LinkedIn's "in" mark and the blog globe are drawn in `src/components/PlatformLogo.astro`.
- **Motion:** animations pause when off screen and stay still for visitors who turn on "reduce motion".
