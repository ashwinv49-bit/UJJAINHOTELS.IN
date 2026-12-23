import { picture, photoCredit } from './_lib.mjs';

/**
 * Hero background. Uses the photo keyed "hero" in data/photos.json when present;
 * otherwise an original 3D-shaded illustration (owner, 23 Dec 2026: "3D design of
 * graphics and all of the site"): temple spires lit from the left, ghat steps with
 * real tread and riser faces, and the Shipra with floating diyas. Drawn by code,
 * so the page never depends on a third-party photo. Decorative (aria-hidden).
 */

const r1 = (n) => Math.round(n * 10) / 10;

/** A shikhara spire with a lit (left) and shaded (right) face, ribs, amalaka and kalash. */
function spire(cx, baseY, topY, halfW, { flag = false, ribs = 5 } = {}) {
  const h = baseY - topY;
  const neck = halfW * 0.18;
  // Curved profile: narrow at the top, swelling towards the base.
  const left = `M${cx} ${topY} C${r1(cx - neck - halfW * 0.25)} ${r1(topY + h * 0.18)} ${r1(cx - halfW * 0.98)} ${r1(topY + h * 0.55)} ${r1(cx - halfW)} ${baseY} L${cx} ${baseY}Z`;
  const right = `M${cx} ${topY} C${r1(cx + neck + halfW * 0.25)} ${r1(topY + h * 0.18)} ${r1(cx + halfW * 0.98)} ${r1(topY + h * 0.55)} ${r1(cx + halfW)} ${baseY} L${cx} ${baseY}Z`;
  // Horizontal ribs follow the curve (a little lower on the shaded side, for depth).
  const ribPaths = [];
  for (let i = 1; i <= ribs; i++) {
    const t = i / (ribs + 1);
    const y = topY + h * t;
    const w = halfW * Math.min(1, 0.32 + t * 0.85);
    ribPaths.push(`M${r1(cx - w)} ${r1(y)}Q${cx} ${r1(y + 7)} ${r1(cx + w)} ${r1(y + 3)}`);
  }
  const am = halfW * 0.34;
  return `<g>
    <path d="${left}" fill="url(#h3d-lit)"/>
    <path d="${right}" fill="url(#h3d-shade)"/>
    <path d="${ribPaths.join('')}" fill="none" stroke="#0f2025" stroke-opacity="0.28" stroke-width="2"/>
    <path d="M${cx} ${topY}V${baseY}" stroke="#f5ead6" stroke-opacity="0.35" stroke-width="1.2"/>
    <ellipse cx="${cx}" cy="${topY - 5}" rx="${r1(am)}" ry="${r1(am * 0.38)}" fill="url(#h3d-lit)"/>
    <ellipse cx="${r1(cx + am * 0.25)}" cy="${topY - 4}" rx="${r1(am * 0.55)}" ry="${r1(am * 0.3)}" fill="#7a5718" fill-opacity="0.55"/>
    <path d="M${cx} ${r1(topY - 10)}v-${r1(am * 0.9)}" stroke="#ebd3a8" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="${cx}" cy="${r1(topY - 12 - am * 0.9)}" r="${r1(Math.max(3, am * 0.22))}" fill="#ebd3a8"/>
    ${flag ? `<path d="M${cx} ${r1(topY - 14 - am * 0.9)}v-42" stroke="#ebd3a8" stroke-width="2" stroke-linecap="round"/><path class="h3d-flag" d="M${cx} ${r1(topY - 56 - am * 0.9)}l34 10-34 11z" fill="#d5a45a"/>` : ''}
  </g>`;
}

/** A 3D block: front face, lit top and a shaded right side (isometric depth dx, dy). */
function block(x, y, w, h, dx = 18, dy = 12, front = '#1e3b43', top = '#2a505b', side = '#0f2025') {
  return `<path d="M${x} ${y}h${w}v${h}h-${w}z" fill="${front}"/>` +
    `<path d="M${x} ${y}l${dx} -${dy}h${w}l-${dx} ${dy}z" fill="${top}"/>` +
    `<path d="M${x + w} ${y}l${dx} -${dy}v${h}l-${dx} ${dy}z" fill="${side}"/>`;
}

function art3d() {
  // Ghat steps: each tread (lit) sits above a riser (shaded); they come forward as they go down.
  const steps = [];
  for (let i = 0; i < 4; i++) {
    const y = 556 + i * 22;
    const x = 700 - i * 40;
    steps.push(`<path d="M${x} ${y}h${1440 - x + 40}v8h-${1440 - x + 40}z" fill="#3c6873" fill-opacity="${0.75 - i * 0.1}"/>`);
    steps.push(`<path d="M${x} ${y + 8}h${1440 - x + 40}v14h-${1440 - x + 40}z" fill="#14292f"/>`);
  }
  // Diyas on the river: a small 3D lamp (body + rim) with a soft flame glow.
  const diyas = [[880, 668, 1], [1010, 690, 1.2], [1160, 672, 0.9], [1300, 694, 1.1], [760, 700, 0.8]]
    .map(([x, y, s], i) => `<g class="h3d-diya h3d-diya--${i}">
      <ellipse cx="${x}" cy="${y + 10 * s}" rx="${r1(26 * s)}" ry="${r1(6 * s)}" fill="#d5a45a" fill-opacity="0.12"/>
      <path d="M${r1(x - 13 * s)} ${y}q${r1(13 * s)} ${r1(12 * s)} ${r1(26 * s)} 0z" fill="#b07d2e"/>
      <ellipse cx="${x}" cy="${y}" rx="${r1(13 * s)}" ry="${r1(3.2 * s)}" fill="#ebd3a8"/>
      <circle cx="${x}" cy="${r1(y - 8 * s)}" r="${r1(12 * s)}" fill="url(#h3d-flame)"/>
      <path d="M${x} ${r1(y - 2 * s)}q${r1(-4 * s)} ${r1(-7 * s)} 0 ${r1(-14 * s)}q${r1(4 * s)} ${r1(7 * s)} 0 ${r1(14 * s)}z" fill="#f5ead6"/>
    </g>`)
    .join('');

  return `<svg viewBox="0 0 1440 720" preserveAspectRatio="xMaxYMax slice" focusable="false">
    <defs>
      <linearGradient id="h3d-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e3b43"/><stop offset="0.65" stop-color="#14292f"/><stop offset="1" stop-color="#0f2025"/></linearGradient>
      <radialGradient id="h3d-glow" cx="0.72" cy="0.36" r="0.42"><stop offset="0" stop-color="#d5a45a" stop-opacity="0.42"/><stop offset="1" stop-color="#d5a45a" stop-opacity="0"/></radialGradient>
      <linearGradient id="h3d-lit" x1="0" y1="0" x2="1" y2="0.3"><stop offset="0" stop-color="#ebd3a8"/><stop offset="0.55" stop-color="#d5a45a"/><stop offset="1" stop-color="#b07d2e"/></linearGradient>
      <linearGradient id="h3d-shade" x1="0" y1="0" x2="1" y2="0.3"><stop offset="0" stop-color="#8c6420"/><stop offset="1" stop-color="#4a3510"/></linearGradient>
      <linearGradient id="h3d-river" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e3b43"/><stop offset="1" stop-color="#0f2025"/></linearGradient>
      <linearGradient id="h3d-reflect" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d5a45a" stop-opacity="0.35"/><stop offset="1" stop-color="#d5a45a" stop-opacity="0"/></linearGradient>
      <radialGradient id="h3d-flame"><stop offset="0" stop-color="#f5ead6" stop-opacity="0.95"/><stop offset="0.4" stop-color="#d5a45a" stop-opacity="0.55"/><stop offset="1" stop-color="#d5a45a" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="1440" height="720" fill="url(#h3d-sky)"/>
    <rect width="1440" height="720" fill="url(#h3d-glow)"/>
    <circle cx="1036" cy="250" r="118" fill="#d5a45a" fill-opacity="0.08"/>
    <circle cx="1036" cy="250" r="118" fill="none" stroke="#d5a45a" stroke-opacity="0.4" stroke-width="1.5"/>
    <circle cx="1036" cy="250" r="150" fill="none" stroke="#d5a45a" stroke-opacity="0.16" stroke-width="1"/>
    <!-- far spires (smaller, dimmer = further away) -->
    <g opacity="0.55">${spire(770, 520, 418, 34, { ribs: 3 })}${spire(1306, 520, 410, 36, { ribs: 3 })}</g>
    <g opacity="0.82">${spire(880, 520, 330, 52, { ribs: 4 })}${spire(1192, 520, 336, 52, { ribs: 4 })}</g>
    ${spire(1036, 520, 196, 86, { flag: true, ribs: 6 })}
    <!-- temple platform as a 3D block -->
    ${block(700, 520, 690, 36)}
    <path d="M1012 556v-44a24 24 0 0 1 48 0v44" fill="#0f2025"/>
    <path d="M1012 556v-44a24 24 0 0 1 48 0v44" fill="none" stroke="#d5a45a" stroke-opacity="0.7" stroke-width="2"/>
    <!-- ghat steps -->
    ${steps.join('')}
    <!-- river with the temple's reflection -->
    <rect x="0" y="644" width="1440" height="76" fill="url(#h3d-river)"/>
    <path d="M950 646h172l-20 74h-132z" fill="url(#h3d-reflect)"/>
    <g fill="none" stroke="#f7f5f0" stroke-opacity="0.16" stroke-width="1.5" stroke-linecap="round">
      <path d="M560 662h120M760 676h90M1100 664h140M1250 686h120M640 704h110M900 708h80"/>
    </g>
    ${diyas}
  </svg>`;
}

export default function heroMedia({ data }) {
  const photo = data.photos?.hero;
  if (photo) {
    return `<div class="hero__media">${picture(photo, { sizes: '100vw', priority: true, alt: photo.alt })}</div>
${photoCredit(photo, 'hero')}`;
  }
  return `<div class="hero__media hero__media--art hero__media--3d" aria-hidden="true">
  ${art3d()}
</div>`;
}
