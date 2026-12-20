import { gzipSync } from 'node:zlib';
// Checks on the built site (dist/), run after `astro build` by `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const dist = new URL('../dist/', import.meta.url);
const read = (p) => readFileSync(new URL(p, dist), 'utf8');

export const html = () => read('index.html');
export const assets = (ext) => {
  const dir = new URL('_astro/', dist);
  if (!existsSync(dir)) return '';
  return readdirSync(dir)
    .filter((f) => f.endsWith(ext))
    .map((f) => readFileSync(new URL(f, dir), 'utf8'))
    .join('\n');
};
// Astro inlines small stylesheets, so page CSS = linked files + <style> blocks.
export const css = () =>
  assets('.css') + '\n' + [...html().matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n');

test('tokens are graphite', () => {
  const c = css().toLowerCase();
  assert.match(c, /#17181c/);
  assert.match(c, /#a5b4fc/);
});

test('no serif font', () => {
  assert.doesNotMatch(css(), /Newsreader/i);
  assert.doesNotMatch(html(), /Newsreader/i);
});

test('theme colour is graphite', () => {
  assert.match(html(), /name="theme-color" content="#17181C"/);
});

test('primary button is light pill', () => {
  const rule = css().match(/\.btn-primary\s*\{[^}]*\}/i);
  assert.ok(rule, '.btn-primary rule exists');
  assert.match(rule[0].toLowerCase(), /#f2f3f5/);
});

// ---------- Hero (Task 4) ----------
const heroJson = JSON.parse(readFileSync(new URL('../src/data/content/hero.json', import.meta.url), 'utf8'));
const flowSvg = () => {
  const h = html();
  const start = h.lastIndexOf('<svg', h.indexOf('data-layout="h"'));
  assert.ok(start >= 0, 'engine flow svg found');
  const v = h.lastIndexOf('<svg', h.indexOf('data-layout="v"'));
  return h.slice(start, v > start ? v : h.indexOf('</section>', start));
};
const flowSvgV = () => {
  const h = html();
  const start = h.lastIndexOf('<svg', h.indexOf('data-layout="v"'));
  assert.ok(start >= 0, 'vertical engine flow svg found');
  return h.slice(start, h.indexOf('</section>', start));
};
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"');

test('hero copy comes from json', () => {
  const h = decode(html());
  for (const k of ['eyebrow', 'subhead', 'note']) assert.ok(h.includes(heroJson[k]), `hero.${k} on page`);
  for (const s of heroJson.tagline.split(/(?<=\.)\s+/)) assert.ok(h.includes(s), `tagline part "${s}"`);
});

test('eye is in the hero', () => {
  assert.match(html(), /data-engine-flow/);
  assert.match(flowSvg(), /class="fib"/);
});

test('six focusable platforms', () => {
  const f = flowSvg();
  assert.equal(f.match(/class="plat" tabindex="0"/g)?.length, 6);
  for (const label of ['Facebook: Reels', 'Instagram: Reels · Carousels', 'YouTube: Shorts', 'X: Threads', 'LinkedIn: Posts', 'Blog: Articles'])
    assert.ok(decode(f).includes(`aria-label="${label}"`), label);
});

test('player is unnamed', () => {
  const texts = [...flowSvg().matchAll(/>([^<>]+)</g)].map((m) => decode(m[1]).trim()).filter(Boolean);
  const allowed = new Set(['12:04 / 42:18', 'CC', 'your long video', 'Repulsly engine', 'Reels', 'Reels · Carousels', 'Shorts', 'Threads', 'Posts', 'Articles']);
  for (const t of texts) assert.ok(allowed.has(t), `unexpected text "${t}"`);
});

test('all keyTimes valid', () => {
  const lists = [...html().matchAll(/keyTimes="([^"]+)"/g)].map((m) => m[1].split(';').map(Number));
  assert.ok(lists.length > 0);
  for (const k of lists) {
    assert.equal(k[0], 0, `starts at 0: ${k}`);
    assert.equal(k.at(-1), 1, `ends at 1: ${k}`);
    for (let i = 1; i < k.length; i++) assert.ok(k[i] >= k[i - 1] && k[i] <= 1, `ascending, ≤1: ${k}`);
  }
});

// ---------- How it works (Task 5) ----------
const howJson = JSON.parse(readFileSync(new URL('../src/data/content/how-it-works.json', import.meta.url), 'utf8'));

test('pipeline uses json copy', () => {
  const h = decode(html());
  assert.ok(h.includes(howJson.heading), 'heading');
  assert.equal(howJson.steps.length, 4);
  for (const s of howJson.steps) {
    assert.ok(h.includes(s.title), s.title);
    assert.ok(h.includes(s.body), s.body);
  }
});

test('pipeline labels', () => {
  for (const l of ['CONNECT', 'DETECT', 'RESHAPE', 'REACH']) assert.match(html(), new RegExp(`[> ]${l}<`));
});

// ---------- Sections (Task 6) ----------
const contentDir = new URL('../src/data/content/', import.meta.url);
const SKIP_KEYS = new Set(['url', 'href', 'icon', 'src', 'poster', 'kind']);
const strings = (v, path = []) => {
  if (typeof v === 'string') return [[path.join('.'), v]];
  if (Array.isArray(v)) return v.flatMap((x, i) => strings(x, [...path, i]));
  if (v && typeof v === 'object')
    return Object.entries(v)
      .filter(([k]) => !SKIP_KEYS.has(k))
      .filter(([k]) => !(['cta', 'quote'].includes(path.at(-1)) && (k === 'subject' || k === 'body')))
      .flatMap(([k, x]) => strings(x, [...path, k]));
  return [];
};
const decodeAll = (s) =>
  decode(s)
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');

test('all written content is on the page', () => {
  // Visible text: tags removed, whitespace collapsed (headings span several elements).
  const h = decodeAll(html()) + ' ' + decodeAll(html().replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ');
  const missing = [];
  for (const f of readdirSync(contentDir).filter((f) => f.endsWith('.json'))) {
    const data = JSON.parse(readFileSync(new URL(f, contentDir), 'utf8'));
    for (const [p, s] of strings(data)) if (!h.includes(s)) missing.push(`${f}:${p}`);
  }
  assert.deepEqual(missing, []);
});

test('final CTA shows a still eye', () => {
  const h = html();
  const i = h.indexOf('aria-labelledby="final-title"');
  assert.ok(i > 0, 'final CTA section');
  const section = h.slice(i, h.indexOf('</section>', i));
  assert.match(section, /data-engine-eye/);
  assert.match(section, /id="ib-cta-eye"/);
  assert.doesNotMatch(section, /<animate/);
});

test('surge plan highlighted', () => {
  const cards = [...html().matchAll(/<li class="([^"]*\bplan\b[^"]*)"[\s\S]*?<h3[^>]*>([^<]+)<\/h3>/g)];
  const growth = cards.find((m) => m[2].trim() === 'Surge');
  assert.ok(growth, 'surge card');
  assert.match(growth[1], /\bfeatured\b/);
  for (const m of cards) if (m[2].trim() !== 'Surge') assert.doesNotMatch(m[1], /\bfeatured\b/);
});

// ---------- Motion, phone, weight (Task 7) ----------
const mediaBlocks = (c, query) => {
  const out = [];
  let i = 0;
  while ((i = c.indexOf(query, i)) !== -1) {
    let j = c.indexOf('{', i) + 1, depth = 1;
    const start = j;
    while (depth && j < c.length) { if (c[j] === '{') depth++; else if (c[j] === '}') depth--; j++; }
    out.push(c.slice(start, j - 1));
    i = j;
  }
  return out.join('\n');
};

test('reduced motion stops the engine', () => {
  const block = mediaBlocks(css(), 'prefers-reduced-motion');
  for (const cls of ['.vein', '.iris-turn', '.iris-flex']) assert.ok(block.includes(cls), cls);
  assert.match(block, /animation:\s*none/);
});

test('offscreen pause hook', () => {
  const scripts = [...html().matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n') + assets('.js');
  assert.match(scripts, /pauseAnimations/);
  assert.match(scripts, /data-engine-flow/);
});

test('phone shows a vertical flow, wider screens the horizontal one', () => {
  // Astro's CSS minifier may rewrite `max-width: 720px` as `width<=720px`.
  const c = css().replace(/\s+/g, '');
  const block = mediaBlocks(c, 'max-width:720px') + mediaBlocks(c, 'width<=720px');
  assert.match(block, /\.flow-h[^{]*\{[^}]*display:none/);
  assert.match(block, /\.flow-v[^{]*\{[^}]*display:block/);
  assert.match(c.replace(block, ''), /\.flow-v[^{]*\{[^}]*display:none/, 'vertical hidden by default');
  const v = flowSvgV();
  assert.match(v.slice(0, v.indexOf('>')), /viewBox="0 0 300 405"/);
  assert.equal(v.match(/class="plat" tabindex="0"/g)?.length, 6, 'logos inside the vertical flow');
  assert.match(v, /class="fib"/);
  assert.match(v, /aria-label="Repulsly engine"/);
  assert.doesNotMatch(html(), /plat-chip|flow-crop/, 'no separate icon row or crop');
});

test('page weight', () => {
  // GitHub Pages serves gzip, so budget what visitors download; keep a raw ceiling too.
  const files = [new URL('index.html', dist)];
  const dir = new URL('_astro/', dist);
  for (const f of readdirSync(dir)) if (/\.(css|js)$/.test(f)) files.push(new URL(f, dir));
  const raw = files.reduce((t, u) => t + readFileSync(u).length, 0);
  const sent = files.reduce((t, u) => t + gzipSync(readFileSync(u)).length, 0);
  assert.ok(sent < 60000, `transfer ${sent} bytes`);
  // Raw ceiling catches runaway growth; both hero and calendar ship a phone layout too.
  assert.ok(raw < 340000, `raw ${raw} bytes`);
});

test('hero eye animations apply to the flow svg', () => {
  const c = css().replace(/\s+/g, '');
  for (const cls of ['vein', 'iris-turn', 'iris-flex', 'breathe'])
    assert.match(c, new RegExp(`\\[data-engine-flow\\][^{]*\\.${cls}[^{]*\\{[^}]*animation:`), cls);
});

// ---------- Final review fixes ----------
test('hero eye styles do not depend on the CTA eye', () => {
  const src = (p) => readFileSync(new URL(`../src/components/${p}`, import.meta.url), 'utf8');
  assert.match(src('EngineFlow.astro'), /import '\.\.\/styles\/eye\.css'/);
  assert.match(src('EngineEye.astro'), /import '\.\.\/styles\/eye\.css'/);
  assert.doesNotMatch(src('EngineEye.astro'), /@keyframes/);
});

test('eye names the Repulsly engine on hover and focus', () => {
  const f = flowSvg();
  assert.match(f, /<g class="eye-hit" tabindex="0" role="img" aria-label="Repulsly engine"/);
  assert.match(f, /class="eye-tip"[\s\S]*?>Repulsly engine</);
  const c = css().replace(/\s+/g, '');
  assert.match(c, /\.eye-hit[^{]*:hover[^{]*\.eye-tip[^{]*\{[^}]*opacity:1/);
  assert.match(c, /\.eye-hit[^{]*:focus-visible[^{]*\.eye-tip/);
});

test('copy calls it the Repulsly engine', () => {
  assert.doesNotMatch(decode(html()), /repurposing engine/i);
});

const problemJson = () => JSON.parse(readFileSync(new URL('../src/data/content/problem.json', import.meta.url), 'utf8'));
// ---------- Copy doc update ----------
test('new sections are on the page', () => {
  const h = html();
  assert.match(h, /<section id="control"/);
  assert.match(h, /<section id="other-services"/);
  assert.match(h, /href="#other-services"[^>]*>Other services</);
});

test('every plan shows its free stories', () => {
  const h = decode(html());
  for (const s of ['2 a week', '4 a week', 'daily']) assert.ok(h.includes(s), s);
});

test('quote button goes to the contact section', () => {
  assert.match(html(), /href="#contact"[^>]*>\s*Get a quote/);
});

test('free sample and quote buttons go to the contact section, which shows just the email', () => {
  const h = html();
  const links = [...h.matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>\s*(?:<span[^>]*>)?\s*(Get a free sample[^<]*|Get a quote)/g)];
  assert.ok(links.length >= 6, `found ${links.length} buttons`);
  for (const [, href, label] of links) assert.equal(href, '#contact', `${label.trim()} → ${href}`);
  const i = h.indexOf('<section id="contact"');
  assert.ok(i >= 0, 'contact section');
  const s = h.slice(i, h.indexOf('</section>', i));
  assert.match(s, /<a class="email"[^>]*href="mailto:hello@repulsly\.com"[^>]*>hello@repulsly\.com<\/a>/);
  assert.doesNotMatch(s, /class="btn/, 'no button, just the email');
});

test('problem graphic is an animated flow under the heading', () => {
  const h = html();
  const i = h.indexOf('aria-labelledby="problem-title"');
  const section = h.slice(i, h.indexOf('</section>', i));
  const left = section.slice(section.indexOf('id="problem-title"'), section.indexOf('class="body"'));
  assert.match(left, /<svg[^>]*data-problem-flow/, 'flow sits in the left column');
  assert.match(left, /<animateMotion/);
  assert.equal(left.match(/class="ghost"/g)?.length, problemJson().graphic.tags.length);
  assert.doesNotMatch(section, /class="graphic"/, 'old card removed');
});

test('problem flow stresses the missed places, not the one post', () => {
  const h = html();
  const f = h.slice(h.indexOf('data-problem-flow'), h.indexOf('</figure>', h.indexOf('data-problem-flow')));
  const n = problemJson().graphic.tags.length;
  assert.equal(f.match(/keyPoints="0;0;\.7;\.7"/g)?.length, n, 'one stalled dot per missed place');
  assert.match(f, /data-layout="ring"/, 'possibilities sit on a ring around the video');
  assert.match(f, /class="orbit"/);
  assert.doesNotMatch(f, /attributeName="stroke-opacity"/, 'one post never flashes');
  assert.match(f, /class="one-post"[^>]*filter=/, 'one post is muted');
});

test('problem orbit carries the eye spectrum', () => {
  const h = html();
  const f = h.slice(h.indexOf('data-problem-flow'), h.indexOf('</figure>', h.indexOf('data-problem-flow')));
  const segs = [...f.matchAll(/class="orbit-seg"[^>]*stroke="(#[0-9a-f]{6})"/gi)].map((m) => m[1].toLowerCase());
  assert.ok(segs.length >= 48, `spectrum segments: ${segs.length}`);
  assert.ok(new Set(segs).size >= 24, 'colours vary around the ring');
  assert.ok(segs.includes('#0a66c2') || segs.includes('#1877f2'), 'starts in the spectrum blues');
  assert.match(f, /class="orbit-flow"/, 'a light flows around the ring');
});

test('control section shows an animated weekly review calendar', () => {
  const h = html();
  const i = h.indexOf('<section id="control"');
  const s = h.slice(i, h.indexOf('</section>', i));
  assert.match(s, /<svg[^>]*data-control-flow/);
  for (const d of ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']) assert.match(s, new RegExp(`>${d}<`), d);
  assert.ok((s.match(/class="slot"/g)?.length ?? 0) >= 8, 'a week of scheduled pieces');
  assert.match(s, /id="cc-spectrum"/, 'scan uses the eye spectrum');
  assert.match(s, /<animate[^>]*attributeName="x"/, 'the review scan moves');
  assert.match(s, />Edit</);
  assert.doesNotMatch(s, /class="review"/, 'old static card removed');
});

test('offscreen pause covers every animated svg', () => {
  const scripts = [...html().matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n') + assets('.js');
  for (const a of ['data-engine-flow', 'data-engine-eye', 'data-problem-flow', 'data-control-flow']) assert.match(scripts, new RegExp(a), a);
});

// ---------- How it works step animations ----------
const stepSvg = (kind) => {
  const h = html();
  const i = h.indexOf(`data-step-anim="${kind}"`);
  assert.ok(i > 0, `${kind} animation present`);
  return h.slice(i, h.indexOf('</svg>', i));
};

test('each step circle is animated', () => {
  const h = html();
  const i = h.indexOf('id="how-it-works"');
  const s = h.slice(i, h.indexOf('</section>', i));
  assert.equal(s.match(/data-step-anim="/g)?.length, 4);
  for (const n of ['01', '02', '03', '04']) assert.match(s, new RegExp(`>${n}<`), `step number ${n}`);
});

test('detect revolves', () => {
  assert.match(stepSvg('detect'), /animateTransform[^>]*type="rotate"/);
});

test('reshape shows the Repulsly eye', () => {
  const s = stepSvg('reshape');
  assert.ok((s.match(/class="fib"/g)?.length ?? 0) >= 60, 'iris fibres');
  assert.match(s, /attributeName="r" values=/, 'pupil loop');
  assert.match(s, /clip-path="url\(#step-eye-clip\)"/, 'kept inside the step circle');
  assert.doesNotMatch(s, /class="face"/, 'cubes removed');
  const c = css().replace(/\s+/g, '');
  assert.match(c, /\[data-step-anim\][^{]*\.vein[^{]*\{[^}]*animation:/, 'veins flow in the step eye');
});

test('reach pops people', () => {
  const s = stepSvg('reach');
  assert.ok((s.match(/class="person"/g)?.length ?? 0) >= 4);
  assert.match(s, /animateTransform[^>]*type="scale"/);
});

test('step animations pause offscreen and have a still frame', () => {
  const scripts = [...html().matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n') + assets('.js');
  assert.match(scripts, /data-step-anim/);
  assert.match(scripts, /stillTime/);
});

// ---------- What you get: animated content previews ----------
const servicesHtml = () => {
  const h = html();
  const a = h.indexOf('<section id="what-you-get"');
  return h.slice(a, h.indexOf('</section>', a));
};

test('what you get shows an animated preview per content type, not icon cards', () => {
  const s = servicesHtml();
  const kinds = [...s.matchAll(/data-service-anim="([a-z]+)"/g)].map((m) => m[1]);
  assert.deepEqual(kinds, ['short', 'carousel', 'thread', 'linkedin', 'stories', 'blog']);
  assert.doesNotMatch(s, /class="icon"/, 'no icon tiles');
  assert.doesNotMatch(s, /class="card"/, 'no text cards');
  for (const m of s.matchAll(/<svg[^>]*data-service-anim[\s\S]*?<\/svg>/g))
    assert.match(m[0], /<animate/, 'each preview moves');
});

test('content previews keep titles, platforms and descriptions for screen readers', () => {
  const s = servicesHtml();
  for (const t of ['Professional shorts', 'Carousels', 'X threads and posts', 'LinkedIn posts', 'Stories, on us', 'Blog posts'])
    assert.match(s, new RegExp(`<h3[^>]*>${t}</h3>`), t);
  assert.match(s, /class="sr-only"[^>]*>Captioned vertical clips/);
  assert.match(s, /Facebook Reels, Instagram Reels, YouTube Shorts/);
});

test('content previews pause offscreen and have a still frame', () => {
  for (const m of servicesHtml().matchAll(/<svg[^>]*data-service-anim[^>]*>/g)) assert.match(m[0], /data-still-time="[\d.]+"/);
  assert.match(readFileSync(new URL('../src/layouts/Base.astro', import.meta.url), 'utf8'), /\[data-service-anim\]/);
});

test('samples section is gone, menu and CMS included', () => {
  const h = html();
  assert.doesNotMatch(h, /id="samples"/);
  assert.doesNotMatch(h, /href="#samples"/);
  const cms = readFileSync(new URL('../.pages.yml', import.meta.url), 'utf8');
  assert.doesNotMatch(cms, /samples/i);
});

test('what you get ends with the free sample call to action', () => {
  const s = servicesHtml();
  const end = s.slice(s.lastIndexOf('</ul>'));
  assert.match(end, /<h3[^>]*>Want to see yours\?<\/h3>/);
  assert.match(end, /make a free sample from it/);
  assert.match(end, /<a class="btn btn-primary[^"]*" href="#contact"/);
  assert.match(readFileSync(new URL('../.pages.yml', import.meta.url), 'utf8'), /name: ctaTitle/);
});

// ---------- Custom work: text boxes, one visible quote button ----------
const customHtml = () => {
  const h = html();
  const a = h.indexOf('<section id="other-services"');
  return h.slice(a, h.indexOf('</section>', a));
};

test('custom work has one quote button, beside the heading, before the boxes', () => {
  const s = customHtml();
  const quotes = [...s.matchAll(/href="#contact"/g)];
  assert.equal(quotes.length, 1, 'a single call to action');
  const btn = s.indexOf('href="#contact"');
  assert.ok(btn < s.indexOf('<div class="groups'), 'button comes before the boxes');
  assert.match(s, /<a class="btn btn-primary[^"]*" href="#contact"/);
});

test('custom work shows the service boxes with descriptions, no animation', () => {
  const s = customHtml();
  assert.equal(s.split('<div class="group"').length - 1, 3);
  assert.match(s, /<strong[^>]*>Lead magnets<\/strong>\s*<span[^>]*>Workbooks, checklists and guides/);
  assert.doesNotMatch(s, /<svg[^>]*data-custom-anim/);
});

// ---------- Pricing: the price is the button ----------
test('each plan button holds its price, no free sample button per card', () => {
  const h = html();
  const a = h.indexOf('<section id="pricing"');
  const s = h.slice(a, h.indexOf('</section>', a));
  assert.doesNotMatch(s, /Start with a free sample/);
  for (const [name, price] of [['Spark', 100], ['Surge', 150], ['Blaze', 250]]) {
    const btn = s.match(new RegExp(`<a class="btn[^"]*price-btn[^"]*" href="mailto:[^"]*subject=${name}[^"]*"[^>]*>([\\s\\S]*?)</a>`));
    assert.ok(btn, `${name} button`);
    assert.match(btn[1], new RegExp(`\\$${price}`), `${name} price in button`);
  }
});

// ---------- Phone layout across sections ----------
test('phone layout: tighter spacing, swipeable cards, two-column previews', () => {
  const c = css().replace(/\s+/g, '');
  const phone = mediaBlocks(c, 'max-width:720px') + mediaBlocks(c, 'width<=720px');
  assert.match(phone, /--section-y:3\.5rem/, 'tighter section spacing');
  assert.match(phone, /\.cal-h[^{]*\{[^}]*display:none/, 'week grid hidden on phones');
  assert.match(phone, /\.cal-v[^{]*\{[^}]*display:block/, 'agenda shown on phones');
  assert.doesNotMatch(phone, /\.calendar[^{]*\{[^}]*overflow-x:auto/, 'no sideways swipe');
  const h = html();
  const i = h.indexOf('<section id="control"');
  const s = h.slice(i, h.indexOf('</section>', i));
  const v = s.slice(s.indexOf('data-layout="v"'));
  assert.match(s, /<svg[^>]*viewBox="0 0 300 400"[^>]*data-layout="v"/, 'agenda fits a phone width');
  for (const d of ['Mon', 'Sun']) assert.match(v, new RegExp(`>${d}<`), `agenda ${d}`);
  assert.equal(v.match(/class="slot"/g)?.length, 10, 'same ten pieces');
  assert.match(v, /<animate[^>]*attributeName="y"/, 'the scan sweeps down');
  assert.doesNotMatch(c, /scroll-snap-type/, 'pricing and custom work stack vertically, no sideways swipe');
  assert.doesNotMatch(c, /\.previews[^{]*\{grid-template-columns:1fr\}/, 'previews stay two across');
  assert.doesNotMatch(c, /\.inner[^{]*\{grid-template-columns:1fr\}/, 'footer links stay two across');
});

// ---------- Type adapts to the screen; body paragraphs justified ----------
test('text sizes scale with the screen', () => {
  const c = css().replace(/\s+/g, '');
  for (const t of ['xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl'])
    assert.match(c, new RegExp(`--text-${t}:clamp\\(`), `--text-${t} is fluid`);
});

test('body paragraphs are justified with hyphenation, centred blocks stay centred', () => {
  const c = css().replace(/\s+/g, '');
  assert.match(c, /(^|})p\{[^}]*text-align:justify/, 'paragraphs justified');
  assert.match(c, /(^|})p\{[^}]*hyphens:auto/, 'hyphenation avoids gaps');
  assert.match(c, /\.center[^{]*p\{[^}]*text-align:center/, 'centred headings keep centred text');
  assert.match(c, /\.notes[^{]*p[^{]*\{[^}]*text-align:center/, 'pricing notes centred');
  const phone = mediaBlocks(c, 'max-width:720px') + mediaBlocks(c, 'width<=720px');
  assert.match(phone, /\.panel[^{]*p[^{]*\{[^}]*text-align:center/, 'closing section centred on phones');
});
