#!/usr/bin/env node
/**
 * Static QA for dist/ (no dependencies). Run after a build:
 *   node scripts/qa.mjs
 * Checks every HTML page for SEO/accessibility basics and every internal
 * link/asset reference for a matching file. Exits 1 on any error.
 */
import { readFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const errors = [];
const notes = [];

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(full)));
    else out.push(full);
  }
  return out;
}

function targetFile(urlPath) {
  const clean = decodeURIComponent(urlPath.split(/[?#]/)[0]);
  if (clean.endsWith('/')) return path.join(DIST, clean, 'index.html');
  return path.join(DIST, clean);
}

const files = await walk(DIST);
// The site's own origin (from the sitemap) — absolute links to it are checked as internal.
const ORIGIN = (await readFile(path.join(DIST, 'sitemap.xml'), 'utf8')).match(/<loc>(https?:\/\/[^/<]+)/)?.[1] ?? null;
const htmlFiles = files.filter((f) => f.endsWith('.html'));
const idsByPage = new Map();
const pendingAnchors = [];
const external = new Set();
// Attribution links under the Ujjain map (Wikidata CC0, OpenStreetMap ODbL).
const MAP_CREDIT_HOSTS = new Set(['www.wikidata.org', 'www.openstreetmap.org']);
// Hosted checkout for our own paid PDF guides (data/products.json). Never a payment form on our site.
const OWN_PRODUCT_HOSTS = new Set(['www.instamojo.com']);
// Travel guides may only link out to official sources or to labelled partner (sponsored) links.
const OFFICIAL_SOURCES = new Set([
  'shrimahakaleshwar.com',
  'www.shrimahakaleshwar.com',
  'www.shrimahakaleshwar.mp.gov.in',
  'shrimahakaleshwar.mp.gov.in',
  'www.mptourism.com',
  'ujjain.nic.in',
  // Simhastha 2028 page and guides (Dec 2026): Government of India press releases,
  // MP government public relations, and the official Omkareshwar temple website.
  'www.pib.gov.in',
  'pib.gov.in',
  'www.mpinfo.org',
  'shriomkareshwar.org',
  'www.shriomkareshwar.org',
]);

// News reports, NOT official sources. Allowed only on the Simhastha 2028 pages (English and Hindi), and only while
// that page labels the dates as "expected" (owner's decision, 15 Dec 2026: show the dates reported
// in the news, clearly labelled, until the government publishes an official schedule).
const NEWS_REPORTS = new Set([
  'www.patrika.com',
  'www.timesnowhindi.com',
]);

for (const file of htmlFiles) {
  const rel = '/' + path.relative(DIST, file).replace(/\\/g, '/');
  const html = await readFile(file, 'utf8');
  const err = (m) => errors.push(`${rel}: ${m}`);

  if (!/<html[^>]+lang="[^"]+"/.test(html)) err('missing <html lang>');
  if (!/<meta name="viewport"/.test(html)) err('missing viewport meta');
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
  if (!title) err('missing <title>');
  if (!/<meta name="description" content="[^"]{20,}"/.test(html)) err('missing/short meta description');
  if (!/<link rel="canonical" href="https:\/\/[^"]+"/.test(html)) err('missing absolute canonical');
  if (!/<meta property="og:image" content="https:\/\/[^"]+"/.test(html)) err('missing og:image');
  const ogImage = html.match(/<meta property="og:image" content="https?:\/\/[^/]+(\/[^"]+)"/)?.[1];
  if (ogImage && !existsSync(targetFile(ogImage))) err(`og:image file missing: ${ogImage}`);
  const h1s = html.match(/<h1[\s>]/g) ?? [];
  if (h1s.length !== 1) err(`expected exactly one <h1>, found ${h1s.length}`);

  // heading order: no jumps of more than one level (h2 → h4)
  let prev = 0;
  for (const m of html.matchAll(/<h([1-6])[\s>]/g)) {
    const lvl = Number(m[1]);
    if (prev && lvl > prev + 1) err(`heading level jumps from h${prev} to h${lvl}`);
    prev = lvl;
  }

  for (const m of html.matchAll(/<img\b[^>]*>/g)) {
    if (!/\balt="/.test(m[0])) err(`<img> without alt: ${m[0].slice(0, 80)}`);
    if (!/\bwidth="\d+"/.test(m[0]) || !/\bheight="\d+"/.test(m[0])) err(`<img> without width/height (CLS): ${m[0].slice(0, 80)}`);
  }

  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dupes.length) err(`duplicate ids: ${[...new Set(dupes)].join(', ')}`);
  idsByPage.set(rel, new Set(ids));

  // aria-labelledby / aria-controls / label[for] must point at real ids
  for (const m of html.matchAll(/(?:aria-labelledby|aria-controls|for)="([^"]+)"/g)) {
    for (const id of m[1].split(/\s+/)) if (!ids.includes(id)) err(`reference to missing id "${id}"`);
  }
  // <use href="#i-..."> must exist in the sprite
  for (const m of html.matchAll(/<use href="#([^"]+)"/g)) {
    if (!ids.includes(m[1])) err(`icon "${m[1]}" not in sprite`);
  }

  for (const m of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    let url = m[1];
    if (ORIGIN && url.startsWith(ORIGIN + '/')) url = url.slice(ORIGIN.length);
    if (/^(mailto:|tel:|data:)/.test(url)) continue;
    if (/^https?:\/\//.test(url)) {
      external.add(url);
      continue;
    }
    if (url.startsWith('#')) {
      if (url.length > 1) pendingAnchors.push([rel, rel, url.slice(1)]);
      continue;
    }
    if (!url.startsWith('/')) {
      err(`relative URL (use root-relative): ${url}`);
      continue;
    }
    if (!existsSync(targetFile(url))) err(`broken internal link/asset: ${url}`);
    const hash = url.split('#')[1];
    if (hash) pendingAnchors.push([rel, '/' + path.relative(DIST, targetFile(url)).replace(/\\/g, '/'), hash]);
  }
  for (const m of html.matchAll(/\ssrcset="([^"]+)"/g)) {
    for (const part of m[1].split(',')) {
      const url = part.trim().split(/\s+/)[0];
      if (url.startsWith('/') && !existsSync(targetFile(url))) err(`broken srcset entry: ${url}`);
    }
  }

  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(m[1]);
    } catch {
      err('invalid JSON-LD');
    }
  }
  // Every link that opens a new tab must carry rel="…noopener…" (attribute order doesn't matter)
  for (const m of html.matchAll(/<a\b[^>]*\btarget="_blank"[^>]*>/g)) {
    if (!/\brel="[^"]*\bnoopener\b[^"]*"/.test(m[0])) err(`target=_blank without rel=noopener: ${m[0].slice(0, 90)}`);
  }

  const isSimhastha = rel.startsWith('/simhastha-2028/') || rel.startsWith('/hi/simhastha-2028/');
  const isGuide = (rel.startsWith('/guides/') && rel !== '/guides/index.html') || rel.startsWith('/hi/guides/') || isSimhastha;
  const isPuja = rel.startsWith('/puja/');
  const visibleText = (h) => h.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ');

  // Puja enquiry pages (owner's decision, 11 Dec 2026): never promise a result, never claim to be the temple.
  if (isPuja) {
    const text = visibleText(html);
    const claim = text.match(/\b(guarantee[ds]?|guaranteed|assured (?:result|success)|100\s?%|cures?d?|permanent(?:ly)? (?:remov|solution)|money[- ]back|official (?:temple )?pandit)\b/i);
    if (claim) err(`puja page makes a forbidden claim: "${claim[0]}"`);
    if (!/An independent service\./.test(text)) err('puja page is missing the "independent service" notice');
    if (/wa\.me\/(?:\?|$)|href="\/contact\/"[^>]*>[^<]*WhatsApp/i.test(html)) err('puja page has a WhatsApp link without a number');
  }

  // Published travel guides and puja pages (not "coming soon" stubs): no sample/placeholder text,
  // and every external link is an official source or a labelled, sponsored partner link.
  if ((isGuide || isPuja) && !html.includes('This page is being prepared')) {
    const visible = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '');
    if (/PLACEHOLDER|data-sample|\bSample\b/.test(visible)) err('guide/puja page contains sample/placeholder text');
    for (const a of html.matchAll(/<a\b[^>]*\bhref="(https?:\/\/[^"]+)"[^>]*>/g)) {
      const host = new URL(a[1].replace(/&amp;/g, '&')).hostname;
      const own = ORIGIN && a[1].startsWith(ORIGIN);
      const sponsored = /\brel="[^"]*\bsponsored\b[^"]*"/.test(a[0]);
      const news = NEWS_REPORTS.has(host) && isSimhastha;
      if (news && !/Expected dates, not yet official|अपेक्षित तिथियाँ, अभी आधिकारिक नहीं/.test(visibleText(html)))
        err(`links to a news report but the page does not label the dates "Expected dates, not yet official" (Hindi: "अपेक्षित तिथियाँ, अभी आधिकारिक नहीं"): ${a[1]}`);
      // Map credits under the Ujjain map (data/ujjain-map.json → credits) are attribution, required by the data licences.
      const mapCredit = MAP_CREDIT_HOSTS.has(host);
      // Our own paid PDF guide (owner, 25 Dec 2026), sold on a hosted checkout: only from the labelled card,
      // which must say it is paid, show the price and say we are not the temple.
      const ownProduct = OWN_PRODUCT_HOSTS.has(host) && /\bdata-own-product\b/.test(a[0]);
      if (ownProduct) {
        const text = visibleText(html);
        if (!/Our paid PDF guide · ₹\d+|हमारी पेड PDF गाइड · ₹\d+/.test(text)) err(`own-product link without the "paid PDF guide · ₹price" label: ${a[1]}`);
        if (!/not the temple|मंदिर की नहीं/.test(text)) err(`own-product link without the "not the temple" notice: ${a[1]}`);
      }
      if (!own && !OFFICIAL_SOURCES.has(host) && !sponsored && !news && !mapCredit && !ownProduct) err(`guide links to a non-official, non-partner site: ${a[1]}`);
    }
  }
}

for (const [from, page, id] of pendingAnchors) {
  if (!idsByPage.get(page)?.has(id)) errors.push(`${from}: link to missing anchor ${page}#${id}`);
}

// sitemap ↔ pages
const sitemap = await readFile(path.join(DIST, 'sitemap.xml'), 'utf8');
for (const m of sitemap.matchAll(/<loc>https?:\/\/[^/]+(\/[^<]*)<\/loc>/g)) {
  const f = targetFile(m[1]);
  if (!existsSync(f)) errors.push(`sitemap lists missing page ${m[1]}`);
  else if (/<meta name="robots" content="noindex/.test(await readFile(f, 'utf8')))
    notes.push(`sitemap page ${m[1]} is noindex (expected while pre-launch)`);
}
if (!existsSync(path.join(DIST, 'robots.txt'))) errors.push('robots.txt missing');

console.log(`Checked ${htmlFiles.length} HTML pages, ${files.length} files.`);
if (external.size) console.log(`External links (${external.size}):\n  ${[...external].join('\n  ')}`);
if (notes.length) console.log(`Notes: ${notes.length} (e.g. ${notes[0]})`);
if (errors.length) {
  console.error(`\n✗ ${errors.length} error(s):`);
  for (const e of errors) console.error(`  • ${e}`);
  process.exit(1);
}
console.log('✓ No errors: links, assets, anchors, ids, headings, alt text, meta tags and JSON-LD all OK.');
