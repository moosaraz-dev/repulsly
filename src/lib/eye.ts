// Spectrum eye renderer. Deterministic (seeded PRNG) so every build emits the same SVG.

export const SPECTRUM = [
  '#0A66C2', '#1877F2', '#6E3AD6', '#8134AF', '#DD2A7B',
  '#F58529', '#FF3D3D', '#DD2A7B', '#8134AF', '#0A66C2',
];

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

export const mix = (a: string, b: string, t: number): string =>
  '#' +
  hex(a)
    .map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0'))
    .join('');

export const colorAt = (stops: string[], f: number): string => {
  const n = stops.length - 1;
  const x = f * n;
  const i = Math.min(Math.floor(x), n - 1);
  return mix(stops[i], stops[i + 1], x - i);
};

export interface EyeOptions {
  id: string;
  cx: number;
  cy: number;
  r: number;
  fibers?: number;
  animated?: boolean;
  /** 'small' trims crypts, collarette points and mist for tiny eyes. */
  detail?: 'full' | 'small';
}

const MIST: [string, number, number, number, number, string][] = [
  ['#8134AF', -0.35, -0.25, 1.05, 0.26, '14s'],
  ['#1877F2', 0.4, -0.3, 0.95, 0.22, '17s'],
  ['#DD2A7B', 0.3, 0.38, 0.9, 0.2, '19s'],
  ['#F58529', -0.42, 0.35, 0.75, 0.14, '22s'],
  ['#312E81', 0, 0, 1.35, 0.12, '25s'],
];

const PUPIL_TIMING =
  'keyTimes="0;.14;.42;.8;1" calcMode="spline" keySplines=".2 .8 .3 1;0 0 1 1;.45 0 .25 1;0 0 1 1" dur="5s" repeatCount="indefinite"';

export function renderEye({ id, cx, cy, r: R, fibers: fiberCount, animated = true, detail = 'full' }: EyeOptions): string {
  const small = detail === 'small';
  const fibers = fiberCount ?? (small ? 60 : 170);
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const f = (n: number, d = 2) => n.toFixed(d);
  // One decimal is finer than any screen shows these at, and keeps the markup light.
  const pt = (r: number, a: number) => [f(cx + r * Math.cos(a), 1), f(cy + r * Math.sin(a), 1)];
  const stops = SPECTRUM;
  const P = R * 0.17;

  let fib = '';
  let veins = '';
  for (let i = 0; i < fibers; i++) {
    const a = (i / fibers) * Math.PI * 2 + (rnd() - 0.5) * 0.03;
    const col = colorAt(stops, (a / (Math.PI * 2) + 1) % 1);
    const r0 = P + 1 + rnd() * 2;
    const r1 = R * (0.9 + rnd() * 0.08);
    const j = (rnd() - 0.5) * 0.22;
    const [x0, y0] = pt(r0, a);
    const [xc, yc] = pt((r0 + r1) / 2, a + j);
    const [x1, y1] = pt(r1, a + j * 0.4);
    const d = `M${x0} ${y0} Q${xc} ${yc} ${x1} ${y1}`;
    fib += `<path class="fib" d="${d}" stroke="${col}" stroke-width="${f(0.35 + rnd() * 0.9)}" stroke-opacity="${f(0.45 + rnd() * 0.5)}" fill="none"/>`;
    if (i % 3 === 0) {
      const w = f(0.7 + rnd() * 0.7);
      const dash = f(2 + rnd() * 4, 1);
      const dur = f(1.6 + rnd() * 1.8);
      const delay = f(rnd() * 3);
      if (animated)
        veins += `<path class="vein" d="${d}" stroke="${mix(col, '#ffffff', 0.55)}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-dasharray="${dash} 60" style="animation-duration:${dur}s;animation-delay:-${delay}s"/>`;
    }
  }

  let crypts = '';
  for (let i = 0; i < (small ? 6 : 26); i++) {
    const a = rnd() * Math.PI * 2;
    const rr = P + (R - P) * (0.25 + rnd() * 0.6);
    const [x, y] = pt(rr, a);
    crypts += `<ellipse cx="${x}" cy="${y}" rx="${f(R * 0.025 + rnd() * R * 0.03)}" ry="${f(R * 0.012 + rnd() * R * 0.015)}" transform="rotate(${f((a * 180) / Math.PI, 0)} ${x} ${y})" fill="#07051a" fill-opacity="${f(0.35 + rnd() * 0.35)}"/>`;
  }

  let collar = '';
  const N = small ? 24 : 64;
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2;
    const rr = R * 0.47 + (rnd() - 0.5) * R * 0.07;
    collar += (i ? 'L' : 'M') + pt(rr, a).join(' ');
  }

  const mist = (small ? MIST.slice(0, 3) : MIST).map(([col, dx, dy, rr, op, dur]) => {
    const drift = animated
      ? `<animateTransform attributeName="transform" type="translate" values="0 0;${f(-dx * R * 0.5, 1)} ${f(dy * R * 0.4, 1)};${f(dx * R * 0.3, 1)} ${f(-dy * R * 0.5, 1)};0 0" dur="${dur}" repeatCount="indefinite"/>`
      : '';
    return `<circle cx="${f(cx + dx * R, 1)}" cy="${f(cy + dy * R, 1)}" r="${f(R * rr, 1)}" fill="${col}" opacity="${op}" filter="url(#mi-${id})">${drift}</circle>`;
  }).join('');

  const pupil = (base: number, small: number, attrs: string) => {
    const r0 = animated ? base : R * 0.3;
    const anim = animated
      ? `<animate attributeName="r" values="${f(base)};${f(small)};${f(small)};${f(base)};${f(base)}" ${PUPIL_TIMING}/>`
      : '';
    return `<circle cx="${cx}" cy="${cy}" r="${f(r0)}" ${attrs}>${anim}</circle>`;
  };

  const turn = animated ? ` class="iris-turn" style="transform-origin:${cx}px ${cy}px"` : '';
  const flex = animated ? ` class="iris-flex" style="transform-origin:${cx}px ${cy}px"` : '';
  const breathe = animated ? ` class="breathe" style="transform-origin:${cx}px ${cy}px"` : '';
  const hx = f(cx - R * 0.34, 1);
  const hy = f(cy - R * 0.36, 1);

  return `<defs>
<radialGradient id="ib-${id}" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#2b1d5e"/><stop offset=".45" stop-color="#1a1240"/><stop offset=".85" stop-color="#120c2e"/><stop offset="1" stop-color="#05040e"/></radialGradient>
<radialGradient id="pu-${id}"><stop offset="0" stop-color="#000"/><stop offset=".8" stop-color="#05040b"/><stop offset="1" stop-color="#140f2a"/></radialGradient>
<linearGradient id="sp-${id}" x1="0" y1="0" x2="1" y2="1">${stops.map((c, i) => `<stop offset="${f(i / (stops.length - 1))}" stop-color="${c}"/>`).join('')}</linearGradient>
<filter id="mi-${id}" x="-150%" y="-150%" width="400%" height="400%"><feGaussianBlur stdDeviation="${f(R * 0.38, 1)}"/></filter>
<filter id="bl-${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${f(R * 0.16, 1)}"/></filter>
<filter id="sb-${id}"><feGaussianBlur stdDeviation="${f(R * 0.03)}"/></filter>
<filter id="lb-${id}"><feGaussianBlur stdDeviation="${f(R * 0.05)}"/></filter>
<clipPath id="cl-${id}"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath>
</defs>
<ellipse cx="${cx}" cy="${f(cy + R * 0.95)}" rx="${f(R * 1.1)}" ry="${f(R * 0.28)}" fill="#000" opacity=".55" filter="url(#mi-${id})"/>
${mist}
<circle cx="${cx}" cy="${cy}" r="${f(R * 1.12)}" fill="url(#sp-${id})" opacity=".45" filter="url(#bl-${id})"${breathe}/>
<g clip-path="url(#cl-${id})">
<circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#ib-${id})"/>
<g${turn}><g${flex}>${fib}${crypts}
<path d="${collar}Z" fill="none" stroke="${colorAt(stops, 0.55)}" stroke-opacity=".55" stroke-width="${f(R * 0.025)}" filter="url(#sb-${id})"/>
<path d="${collar}Z" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="${f(R * 0.008)}"/>
${veins}</g></g>
<circle cx="${cx}" cy="${cy}" r="${f(R * 0.97)}" fill="none" stroke="#03020a" stroke-width="${f(R * 0.12, 1)}" stroke-opacity=".85" filter="url(#lb-${id})"/>
</g>
${pupil(R * 0.42, R * 0.19, `fill="url(#pu-${id})"`)}
${pupil(R * 0.44, R * 0.21, `fill="none" stroke="${colorAt(stops, 0.35)}" stroke-opacity=".4" stroke-width="${f(R * 0.014)}"`)}
<ellipse cx="${hx}" cy="${hy}" rx="${f(R * 0.26, 1)}" ry="${f(R * 0.15, 1)}" transform="rotate(-35 ${hx} ${hy})" fill="#fff" opacity=".55" filter="url(#sb-${id})"/>
<path d="M${f(cx + R * 0.25, 1)} ${f(cy + R * 0.62, 1)} A${f(R * 0.7)} ${f(R * 0.7)} 0 0 0 ${f(cx + R * 0.64, 1)} ${f(cy + R * 0.2, 1)}" stroke="#fff" stroke-opacity=".22" stroke-width="${f(R * 0.04)}" fill="none" stroke-linecap="round" filter="url(#sb-${id})"/>
<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="url(#sp-${id})" stroke-opacity=".6" stroke-width="${f(R * 0.02)}"/>`;
}
