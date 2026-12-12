import { esc, icon } from './_lib.mjs';

/**
 * Contact email line. Shows the address from data/site.json → contact.email
 * once the owner sets it; until then says honestly that it is being set up.
 * Props: style="inline" for a short in-sentence version (privacy/terms pages).
 */
export default function contactEmail({ site }, props = {}) {
  const email = site.contact?.email;
  if (props.style === 'inline') {
    return email
      ? `by email at <a href="mailto:${esc(email)}">${esc(email)}</a>`
      : 'through our <a href="/contact/">Contact page</a> (our contact email is being set up)';
  }
  return email
    ? `<p class="contact-email">${icon('chat')}<span>Email: <a href="mailto:${esc(email)}">${esc(email)}</a></span></p>`
    : `<p class="owner-cta__soon" data-email-soon>${icon('info')}<span>Our contact email is being set up.</span></p>`;
}
