import { esc, icon } from './_lib.mjs';
import { partnerBlock } from './partner-links.mjs';
import { partnerLinksFor } from '../../scripts/lib/partner-links.mjs';

/**
 * "Staying in Ujjain for your puja?" — sends puja visitors to hotels
 * (owner, 12 Dec 2026: hotels are the primary business; puja brings traffic).
 * Shows links to our hotel pages and the where-to-stay guide, plus the
 * city-level partner buttons once tracked partner links exist (same rules as
 * area pages: only tracked, enabled, host-checked links — scripts/lib/partner-links.mjs).
 */
const STAY_LINKS = [
  ['/guides/where-to-stay-in-ujjain/', 'Where to stay in Ujjain: choosing the right area'],
  ['/hotels/near-mahakal-temple/', 'Hotels near Mahakal Temple'],
  ['/hotels/near-ram-ghat/', 'Hotels near Ram Ghat'],
  ['/hotels/near-railway-station/', 'Hotels near the railway station'],
  ['/hotels/budget/', 'Budget hotels'],
  ['/hotels/family/', 'Family hotels'],
];

// Hindi labels for the Hindi Simhastha page (16 Dec 2026). The pages they open are in English, so the block says so.
const STAY_LINKS_HI = [
  'उज्जैन में कहाँ ठहरें: सही इलाका कैसे चुनें',
  'महाकाल मंदिर के पास होटल',
  'राम घाट के पास होटल',
  'रेलवे स्टेशन के पास होटल',
  'बजट होटल',
  'परिवार के लिए होटल',
];

// Props (optional): heading="…" intro="…" — guides reuse the block with their own wording.
//                   lang="hi" — Hindi link labels, plus a note that the linked pages are in English.
export default function stayBlock({ data, site }, props = {}) {
  const links = partnerLinksFor('all', data);
  const hi = props.lang === 'hi';
  const list = STAY_LINKS.map(([href, label], i) => [href, hi ? STAY_LINKS_HI[i] : label]).map(
    ([href, label]) => `<li><a class="link-arrow" href="${esc(href)}">${esc(label)} ${icon('arrow-right')}</a></li>`
  ).join('');
  return `<section class="stay-block" aria-labelledby="stay">
  <h2 id="stay">${esc(props.heading || 'Staying in Ujjain for your puja?')}</h2>
  <p>${esc(props.intro || 'Choose the area that suits your plans, then check hotels on trusted booking sites.')}</p>
  <ul class="stay-block__links" role="list">${list}</ul>
  ${hi ? '<p class="stay-block__note">ये पेज अभी अंग्रेज़ी में हैं।</p>' : ''}
  ${links.length ? partnerBlock(links, { kind: 'all', ...(hi ? { lang: site.lang } : {}) }) : ''}
</section>`;
}
