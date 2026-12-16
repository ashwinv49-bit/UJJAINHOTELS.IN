import { icon } from './_lib.mjs';

/**
 * Notice bar at the top of every page.
 * - Local design builds with sample listings: always shown (rule 2: sample content needs a visible notice).
 * - Otherwise only while data/site.json → "prototype": true.
 *   The owner switched it off on 16 Dec 2026, after the site launched on Google.
 */
export default function prototypeBar({ site }) {
  if (!site.prototype && !site.showSamples) return '';
  const text = site.showSamples
    ? 'listings shown are labelled samples, not real hotels.'
    : 'this guide is still being built.';
  return `<div class="proto-bar" role="note">
  <div class="container">${icon('info')}<span><strong>Prototype preview:</strong> ${text}</span></div>
</div>`;
}
