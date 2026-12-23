import { esc } from './_lib.mjs';

/**
 * "Ujjain map": a 3D-look map of Ujjain, drawn at build time as inline SVG
 * (owner, 23 Dec 2026: Option A — our own drawn map with connecting dots).
 *
 * - Positions come only from data/ujjain-map.json (Wikidata / OpenStreetMap,
 *   each with its source id). Nothing is placed by guesswork.
 * - The ground is tilted and given a thickness, pins stand up from it, and
 *   arcs join the dots, so it reads as 3D without WebGL, libraries or tiles.
 * - Works without JavaScript; every dot is a real link with a text name;
 *   motion only when the visitor hasn't asked for reduced motion (CSS).
 *
 * Props:
 *   focus="<place or line id | area slug>"  highlight "you are here"
 *   mode="route" (numbered one-day route) | "areas" (where-to-stay areas) | "focus" (default when focus is set)
 *   lang="hi"                                 Hindi labels and caption
 *   heading="…"                               optional heading above the map
 */

const VIEW_W = 720;          // SVG units across
const GROUND_W = 600;        // ground card width before the 3D turn
const TILT = 0.56;           // vertical squash: viewing the map from an angle
const TURN = (-9 * Math.PI) / 180; // small rotation, so the card sits at an angle
const THICK = 14;            // card thickness (SVG units)
const TOP = 92;              // room above the card for pins and labels
const BOTTOM = 26;

const T = {
  en: {
    route: 'One day in Ujjain: follow the numbered dots. Lines show the order of visits, not roads.',
    areas: 'Areas to stay in Ujjain. Tap an area to see hotels there.',
    here: (name) => `You are here: <strong>${esc(name)}</strong>. Tap any dot to read about it.`,
    credit: 'Locations from',
    notNav: 'Not for navigation.',
    label: 'Map of Ujjain',
  },
  hi: {
    route: 'उज्जैन में एक दिन: नंबर वाले बिंदुओं के क्रम में चलें। रेखाएँ घूमने का क्रम दिखाती हैं, सड़कें नहीं।',
    areas: 'उज्जैन में ठहरने के इलाके। किसी इलाके पर टैप करके वहाँ के होटल देखें।',
    here: (name) => `आप यहाँ हैं: <strong>${esc(name)}</strong>। किसी भी बिंदु पर टैप करके उसके बारे में पढ़ें।`,
    credit: 'जगहों का स्रोत:',
    notNav: 'रास्ता खोजने के लिए नहीं।',
    label: 'उज्जैन का नक्शा',
  },
};

const r1 = (n) => Math.round(n * 10) / 10;

/** Projection: lat/lon → flat ground → turned and tilted (3D look). */
function projection(points) {
  const lat0 = points.reduce((s, p) => s + p[0], 0) / points.length;
  const k = Math.cos((lat0 * Math.PI) / 180);
  const flat = points.map(([lat, lon]) => [lon * k, -lat]);
  const xs = flat.map((p) => p[0]);
  const ys = flat.map((p) => p[1]);
  const pad = 0.1;
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const dx = (maxX - minX) * pad || 0.01;
  const dy = (maxY - minY) * pad || 0.01;
  const box = { minX: minX - dx, maxX: maxX + dx, minY: minY - dy, maxY: maxY + dy };
  const s = GROUND_W / (box.maxX - box.minX);
  const gh = (box.maxY - box.minY) * s;
  const cx = GROUND_W / 2;
  const cy = gh / 2;
  const cos = Math.cos(TURN);
  const sin = Math.sin(TURN);
  const raw = ([lat, lon]) => {
    const x = (lon * k - box.minX) * s - cx;
    const y = (-lat - box.minY) * s - cy;
    return [x * cos - y * sin, (x * sin + y * cos) * TILT];
  };
  // Ground corners (the padded box) decide the final frame.
  const corners = [
    [box.minX, box.minY], [box.maxX, box.minY], [box.maxX, box.maxY], [box.minX, box.maxY],
  ].map(([x, y]) => raw([-y, x / k]));
  // After the turn, a tall area can be wider than the frame: shrink it to fit (12 units of side margin).
  const cxs0 = corners.map((c) => c[0]);
  const fit = Math.min(1, (VIEW_W - 24) / (Math.max(...cxs0) - Math.min(...cxs0)));
  const scaled = corners.map(([x, y]) => [x * fit, y * fit]);
  const cxs = scaled.map((c) => c[0]);
  const cys = scaled.map((c) => c[1]);
  const offX = VIEW_W / 2 - (Math.min(...cxs) + Math.max(...cxs)) / 2;
  const offY = TOP - Math.min(...cys);
  const height = Math.max(...cys) - Math.min(...cys) + TOP + THICK + BOTTOM;
  const project = (p) => {
    const [x, y] = raw(p);
    return [r1(x * fit + offX), r1(y * fit + offY)];
  };
  return { project, corners: scaled.map(([x, y]) => [r1(x + offX), r1(y + offY)]), height: Math.round(height), box, k };
}

const pathOf = (pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('');

export default function ujjainMap({ data }, props = {}) {
  const m = data.ujjainMap;
  if (!m?.places || !Object.keys(m.places).length) return '';
  const lang = props.lang === 'hi' ? 'hi' : 'en';
  const t = T[lang];
  const name = (item) => (lang === 'hi' && item.hi ? item.hi : item.en);

  // A focus that has no sourced position (e.g. an area we can't place) falls back to the areas view.
  const wanted = props.focus ? m.areas?.[props.focus] ?? props.focus : null;
  const focusId = wanted && (m.places[wanted] || m.lines?.[wanted]) ? wanted : null;
  const mode = props.mode || (focusId ? 'focus' : wanted ? 'areas' : 'route');
  const route = mode === 'route' ? (m.route ?? []).filter((id) => m.places[id]) : [];
  const areaIds = new Set(Object.values(m.areas ?? {}));

  // Frame: every place, plus the parts of lines near them.
  const placePts = Object.values(m.places).map((p) => [p.lat, p.lon]);
  const { project, corners, height, box, k } = projection(placePts);
  const inBox = ([lat, lon]) => lon * k >= box.minX && lon * k <= box.maxX && -lat >= box.minY && -lat <= box.maxY;

  const uid = `umap-${(props.focus || mode).replace(/[^a-z0-9-]/gi, '')}${lang === 'hi' ? '-hi' : ''}`;
  const ground = corners.map(([x, y]) => `${x},${y}`).join(' ');
  const base = corners.map(([x, y]) => `${x},${r1(y + THICK)}`).join(' ');

  // Faint grid every ~1 km (0.01°), drawn on the ground for depth.
  const grid = [];
  const step = 0.01;
  const latMin = -box.maxY, latMax = -box.minY, lonMin = box.minX / k, lonMax = box.maxX / k;
  for (let lat = Math.ceil(latMin / step) * step; lat < latMax; lat += step)
    grid.push(pathOf([project([lat, lonMin]), project([lat, lonMax])]));
  for (let lon = Math.ceil(lonMin / step) * step; lon < lonMax; lon += step)
    grid.push(pathOf([project([latMin, lon]), project([latMax, lon])]));

  // Lines (river, roads): only the stretches inside the frame.
  const lines = Object.entries(m.lines ?? {}).map(([id, line]) => {
    const segs = [];
    for (const path of line.paths) {
      let cur = [];
      for (const p of path) {
        if (inBox(p)) cur.push(project(p));
        else if (cur.length) { segs.push(cur); cur = []; }
      }
      if (cur.length > 1) segs.push(cur);
    }
    if (!segs.length) return '';
    const d = segs.map(pathOf).join('');
    const isFocus = focusId === id;
    const longest = segs.reduce((a, b) => (b.length > a.length ? b : a));
    const [lx, ly] = longest[Math.floor(longest.length * (line.labelAt ?? 0.5))];
    const label = `<text class="umap__line-label" x="${lx}" y="${r1(ly + (line.kind === 'river' ? 22 : -10))}" text-anchor="middle">${esc(name(line))}</text>`;
    const body = `<path class="umap__${line.kind}" d="${d}"/>${line.kind === 'river' ? `<path class="umap__river-shine" d="${d}"/>` : ''}${label}`;
    return line.href
      ? `<a class="umap__line${isFocus ? ' is-focus' : ''}" href="${esc(line.href)}"><title>${esc(name(line))}</title>${body}</a>`
      : `<g class="umap__line">${body}</g>`;
  }).join('');

  // Pins: size and height by importance; the "you are here" pin stands tallest.
  const pinList = Object.entries(m.places).map(([id, p]) => {
    const [x, y] = project([p.lat, p.lon]);
    const isFocus = focusId === id;
    const order = route.indexOf(id);
    const onRoute = order >= 0;
    const isArea = mode === 'areas' && areaIds.has(id);
    const major = isFocus || onRoute || isArea || !!p.major;
    const stem = isFocus ? 44 : major ? 30 : 18;
    const r = isFocus ? 12 : onRoute ? 11 : major ? 8 : 5.5;
    const rank = isFocus ? 0 : onRoute ? 1 : isArea ? 2 : major ? 3 : 4;
    return { id, p, x, y, hy: r1(y - stem), r, isFocus, order, onRoute, isArea, major, rank };
  });
  const byId = Object.fromEntries(pinList.map((q) => [q.id, q]));

  // Labels: place the most important first; try a few spots; never let two labels overlap.
  // A label that can't fit is left off (the dot keeps its name as a tooltip and link text).
  const boxes = [];
  const overlaps = (b) => boxes.some((o) => b.x1 < o.x2 && b.x2 > o.x1 && b.y1 < o.y2 && b.y2 > o.y1);
  const charW = lang === 'hi' ? 0.62 : 0.56;
  for (const q of [...pinList].sort((a, b) => a.rank - b.rank)) {
    const fs = q.isFocus ? 21 : q.major ? 18 : 14;
    const w = name(q.p).length * fs * charW;
    const gap = q.r + 6;
    const pref = q.p.label ?? 'right';
    const spots = { right: ['start', q.x + gap, q.hy + fs * 0.35], left: ['end', q.x - gap, q.hy + fs * 0.35], top: ['middle', q.x, q.hy - gap - 2], bottom: ['middle', q.x, q.y + fs + 4] };
    const order = [pref, ...['right', 'left', 'top', 'bottom'].filter((s) => s !== pref)];
    q.label = null;
    for (const s of order) {
      const [anchor, lx, ly] = spots[s];
      const x1 = anchor === 'start' ? lx : anchor === 'end' ? lx - w : lx - w / 2;
      const b = { x1: x1 - 3, x2: x1 + w + 3, y1: ly - fs, y2: ly + 4 };
      if (b.x1 < 2 || b.x2 > VIEW_W - 2 || b.y1 < 2) continue;
      if (!overlaps(b)) { q.label = { anchor, x: r1(lx), y: r1(ly) }; boxes.push(b); break; }
    }
    // Keep a must-show label (focus / route) even if crowded; skip minor ones.
    if (!q.label && q.rank <= 1) { const [anchor, lx, ly] = spots[pref]; q.label = { anchor, x: r1(lx), y: r1(ly) }; }
    // Heads are obstacles too, so later labels don't cover them.
    boxes.push({ x1: q.x - q.r, x2: q.x + q.r, y1: q.hy - q.r, y2: q.hy + q.r });
  }

  // Arcs joining the route stops, from head to head: lifted curves, so the dots "connect" above the ground.
  const arcs = route.slice(1).map((id, i) => {
    const a = byId[route[i]];
    const b = byId[id];
    if (!a || !b || a === b) return '';
    const lift = Math.min(70, Math.hypot(b.x - a.x, b.hy - a.hy) * 0.45) + 18;
    const cx = (a.x + b.x) / 2;
    const cy = Math.min(a.hy, b.hy) - lift;
    return `<path class="umap__arc" style="--i:${i}" pathLength="1" d="M${a.x} ${a.hy}Q${r1(cx)} ${r1(cy)} ${b.x} ${b.hy}"/>`;
  }).join('');

  // Draw back to front so nearer pins overlap farther ones.
  const pins = [...pinList]
    .sort((a, b) => a.y - b.y)
    .map((q) => {
      const { x, y, hy, r } = q;
      const cls = ['umap__pin', q.isFocus && 'is-focus', q.onRoute && 'is-route', q.isArea && 'is-area', !q.major && 'is-minor'].filter(Boolean).join(' ');
      const num = q.onRoute ? `<text class="umap__num" x="${x}" y="${r1(hy + 4.5)}" text-anchor="middle">${q.order + 1}</text>` : '';
      const ring = q.isFocus ? `<circle class="umap__ring" cx="${x}" cy="${hy}" r="${r + 6}"/>` : '';
      const label = q.label
        ? `<text class="umap__label${q.major ? '' : ' umap__label--minor'}" x="${q.label.x}" y="${q.label.y}" text-anchor="${q.label.anchor}">${esc(name(q.p))}</text>`
        : '';
      return `<a class="${cls}" href="${esc(q.p.href)}"><title>${esc(name(q.p))}</title>` +
        `<ellipse class="umap__shadow" cx="${x}" cy="${y}" rx="${r1(r * 0.8)}" ry="${r1(r * 0.32)}"/>` +
        `<line class="umap__stem" x1="${x}" y1="${y}" x2="${x}" y2="${hy}"/>${ring}` +
        `<circle class="umap__head" cx="${x}" cy="${hy}" r="${r}"/>${num}${label}</a>`;
    })
    .join('');

  const focusItem = focusId ? m.places[focusId] ?? m.lines?.[focusId] : null;
  const caption = focusItem ? t.here(name(focusItem)) : mode === 'areas' ? esc(t.areas) : esc(t.route);
  // Credits come from the data file: every source used for positions or lines is named (OSM requires it).
  const credit = `${esc(t.credit)} ${(m.credits ?? [])
    .map((c) => `<a href="${esc(c.url)}" rel="noopener" target="_blank" lang="en">${esc(c.name)}</a>${c.licence ? ` (${esc(c.licence)})` : ''}`)
    .join(', ')}. ${esc(t.notNav)}`;
  const heading = props.heading ? `<h2 class="umap__heading">${esc(props.heading)}</h2>` : '';

  return `<figure class="umap umap--${mode}" data-umap${lang === 'hi' ? ' lang="hi"' : ''}>
  ${heading}<div class="umap__stage">
  <svg viewBox="0 0 ${VIEW_W} ${height}" role="group" aria-labelledby="${uid}-cap" focusable="false">
    <defs><clipPath id="${uid}-clip"><polygon points="${ground}"/></clipPath></defs>
    <polygon class="umap__base" points="${base}"/>
    <polygon class="umap__ground" points="${ground}"/>
    <g clip-path="url(#${uid}-clip)"><path class="umap__grid" d="${grid.join('')}"/>${lines}</g>
    <g class="umap__arcs">${arcs}</g>
    <g class="umap__pins">${pins}</g>
  </svg>
  </div>
  <figcaption id="${uid}-cap"><span class="umap__caption">${caption}</span><span class="umap__credit">${credit}</span></figcaption>
</figure>`;
}
