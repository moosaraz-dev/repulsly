// All page copy and data lives here, so wording and numbers can change
// without touching layout code.
//
// STILL TO CONFIRM (from the brief): search this file for "CONFIRM".

export const site = {
  name: 'Repulsly',
  url: 'https://repulsly.com',
  // CONFIRM: contact method (email or form) and the real address.
  contactEmail: 'hello@repulsly.com',
  title: 'Repulsly | One video in. A month of content out.',
  description:
    'Send us one long video. We turn it into captioned shorts, carousels, X and LinkedIn posts, and blog posts, ready for every platform your audience uses.',
};

export const cta = {
  label: 'Get a free sample from your video',
  subject: 'Free sample request',
  body:
    "Hi Repulsly,\n\nI'd like a free sample. Here's a link to one of my videos:\n\n",
};

export const mailto = (subject = cta.subject, body = cta.body) =>
  `mailto:${site.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

export const nav = [
  { label: 'How it works', href: '#how-it-works' },
  { label: 'What you get', href: '#what-you-get' },
  { label: 'Samples', href: '#samples' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'FAQ', href: '#faq' },
];

export const hero = {
  eyebrow: 'Content repurposing, done for you',
  tagline: 'One video in. A month of content out.',
  subhead:
    'You already made something good. We turn it into shorts, carousels and posts, and put it in front of people who will never see it on YouTube.',
  note: 'Free, made from one of your own videos. No card, no commitment.',
};

export const problem = {
  title: 'Your video took hours. It got one post.',
  body: [
    'A sermon, a market update, a coaching session: you planned it, recorded it, edited it and uploaded it. Then it sat in one place.',
    'Most of the people you want to reach are scrolling Reels, Shorts, X and LinkedIn. They will never click through to a 40-minute video, but they will stop for one good minute of it.',
  ],
  pullquote: 'A video this good deserves to reach people beyond YouTube.',
};

export const steps = [
  {
    title: 'Send one video',
    body: 'Share a link to a sermon, a walkthrough, a talk or a podcast episode. Nothing to prepare.',
  },
  {
    title: 'We repurpose it',
    body: 'We find the strongest moments and turn them into captioned shorts, carousels, posts and articles in your voice.',
  },
  {
    title: 'We publish it',
    // CONFIRM: direct publishing vs. handing over a scheduled content calendar.
    body: 'Your content goes out across Facebook, Instagram, YouTube, X and LinkedIn.',
  },
  {
    title: 'Repeat every month',
    body: 'Send your next video and keep showing up, without recording anything extra.',
  },
];

export type IconName =
  | 'video'
  | 'layers'
  | 'message'
  | 'briefcase'
  | 'file'
  | 'church'
  | 'home'
  | 'compass'
  | 'mic'
  | 'store';

export const services: { icon: IconName; title: string; body: string; detail: string }[] = [
  {
    icon: 'video',
    title: 'Professional shorts',
    body: 'Captioned vertical clips of your best moments, each under about a minute.',
    detail: 'Facebook Reels, Instagram Reels, YouTube Shorts',
  },
  {
    icon: 'layers',
    title: 'Carousels',
    body: 'Swipeable slides that teach one idea, written in your own first person.',
    detail: 'Instagram, Facebook, LinkedIn',
  },
  {
    icon: 'message',
    title: 'X posts',
    body: 'Threads, short standalone posts, quote graphics and clips. Links go in a reply, so the main post keeps its reach.',
    detail: 'X (Twitter)',
  },
  {
    icon: 'briefcase',
    title: 'LinkedIn posts',
    body: 'Thoughtful written posts built from what you said, for the people who do business with you.',
    detail: 'LinkedIn',
  },
  {
    icon: 'file',
    title: 'Blog posts',
    body: 'Full articles from your video, so your website keeps growing and gets found in search.',
    detail: 'For clients with a website',
  },
];

// Real samples only. Each entry must be made from a real client video.
// Add files to /public/samples/ and list them here. Leave the array empty
// for a section that shows empty frames instead.
export type Sample = {
  kind: 'short' | 'carousel';
  title: string; // e.g. "Short from a Sunday sermon"
  source: string; // e.g. "Made from one 42-minute sermon"
  src: string; // /samples/xyz.mp4 or /samples/xyz.webp
  poster?: string; // for videos
};

export const samples: Sample[] = [];

export const samplesCopy = {
  title: 'See it in action',
  subhead:
    'Every piece below was made from one real video. No stock footage, no mock-ups.',
  label: 'Made from one video',
};

// CONFIRM: final package names and numbers.
export const plans = [
  {
    name: 'Starter',
    price: 100,
    blurb: 'A steady presence on the platforms that matter most.',
    items: [
      { label: 'Shorts (FB, IG, YouTube)', value: 3 },
      { label: 'Carousels', value: 1 },
      { label: 'X posts', value: 4 },
      { label: 'LinkedIn posts', value: 2 },
      { label: 'Blog posts', value: 0 },
    ],
    total: 10,
    perVideo: { shorts: 2, carousels: 1 },
  },
  {
    name: 'Growth',
    price: 150,
    blurb: 'Show up several times a week, everywhere.',
    items: [
      { label: 'Shorts (FB, IG, YouTube)', value: 6 },
      { label: 'Carousels', value: 2 },
      { label: 'X posts', value: 8 },
      { label: 'LinkedIn posts', value: 4 },
      { label: 'Blog posts', value: 1 },
    ],
    total: 21,
    perVideo: { shorts: 3, carousels: 1 },
  },
  {
    name: 'Full',
    price: 250,
    blurb: 'Your message on every feed, nearly every day.',
    items: [
      { label: 'Shorts (FB, IG, YouTube)', value: 12 },
      { label: 'Carousels', value: 4 },
      { label: 'X posts', value: 16 },
      { label: 'LinkedIn posts', value: 8 },
      { label: 'Blog posts', value: 2 },
    ],
    total: 42,
    perVideo: { shorts: 4, carousels: 2 },
  },
];

export const pricingCopy = {
  title: 'Simple monthly plans',
  subhead: 'Pick the amount of content you want each month. Every plan starts with a free sample.',
  blogNote: 'Blog posts are included for clients who have a website.',
  perVideoNote:
    'To keep every piece strong, we take only so much from a single video. Larger plans use more than one video a month.',
};

export const audiences: { icon: IconName; title: string; body: string }[] = [
  {
    icon: 'church',
    title: 'Pastors and ministry leaders',
    body: 'Your sermon reaches the room on Sunday. Short clips carry it to people through the week.',
  },
  {
    icon: 'home',
    title: 'Real estate agents',
    body: 'Turn one market update or property tour into a week of posts that keep you top of mind.',
  },
  {
    icon: 'compass',
    title: 'Coaches',
    body: 'Your sessions and talks are full of advice. We turn it into posts people save and share.',
  },
  {
    icon: 'mic',
    title: 'Creators',
    body: 'Keep making long-form. We handle the clips and posts that bring new viewers back to it.',
  },
  {
    icon: 'store',
    title: 'Small business owners',
    body: 'Explain what you do once on camera, and let that video work for you on every platform.',
  },
];

// Only questions with confirmed answers are shown.
// CONFIRM and add: turnaround time, approval before posting,
// cancellation and minimum term, price for an extra video.
export const faqs = [
  {
    q: 'What does the free sample include?',
    a: 'We take one of your existing videos and make real content from it, such as a captioned short or a carousel, so you can judge the quality before you pay anything.',
  },
  {
    q: 'What kind of video works best?',
    a: 'Anything long-form where you speak to camera or to an audience: sermons, talks, webinars, property walkthroughs, podcast episodes and coaching sessions.',
  },
  {
    q: 'How long are the shorts?',
    a: 'Each short stays under about 60 seconds, so it plays well on Facebook Reels, Instagram Reels and YouTube Shorts.',
  },
  {
    q: 'Do I need to write anything?',
    a: 'No. Carousels and posts are written from what you said in the video, in your own first person, so they sound like you.',
  },
  {
    q: 'Why do links go in a reply on X?',
    a: 'Posts with links in them tend to be shown to fewer people. Keeping the link in a reply lets the main post travel further.',
  },
  {
    q: 'Do I get blog posts if I don’t have a website?',
    a: 'Blog posts are only for clients with a website. Without one, your plan focuses on shorts, carousels and social posts.',
  },
];

export const finalCta = {
  title: 'See what one of your videos can become.',
  body: 'Send us a link. We will make a sample from it, free, and you can decide from there.',
};
