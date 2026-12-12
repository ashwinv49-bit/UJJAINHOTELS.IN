import { esc, icon } from './_lib.mjs';

/**
 * Puja WhatsApp enquiry button (owner's decision, 11 Dec 2026).
 * Enquiries go to the business number in data/site.json → contact.whatsapp;
 * the owner connects the visitor with a verified local pandit.
 * Until the number is set, we say enquiries open soon — never a broken link.
 * The first message never asks for birth details (privacy).
 * Props: topic="kaal-sarp|mangal-dosh|general", more="/puja/" (optional link).
 */
export const ENQUIRY_MESSAGES = {
  'kaal-sarp': 'Namaste! I would like to know about Kaal Sarp Dosh puja in Ujjain. Preferred date: … Number of people: …',
  'mangal-dosh': 'Namaste! I would like to know about Mangal Dosh puja in Ujjain. Preferred date: … Number of people: …',
  general: 'Namaste! I would like help planning a puja in Ujjain. Puja: … Preferred date: …',
};

export function enquiryHref(number, topic = 'general') {
  if (!number) return null;
  const message = ENQUIRY_MESSAGES[topic] ?? ENQUIRY_MESSAGES.general;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export default function enquiryCta({ site }, props = {}) {
  const href = enquiryHref(site.contact?.whatsapp, props.topic);
  const more = props.more ? `<a class="btn btn--ghost" href="${esc(props.more)}">Learn more</a>` : '';
  const main = href
    ? `<a class="btn btn--whatsapp" href="${esc(href)}" rel="noopener" target="_blank" data-enquiry-whatsapp>${icon('whatsapp')}Ask on WhatsApp</a>`
    : `<p class="owner-cta__soon" data-enquiry-soon>${icon('info')}<span>WhatsApp enquiries open soon.</span></p>`;
  return `<div class="cluster enquiry-cta">${main}${more}</div>`;
}
