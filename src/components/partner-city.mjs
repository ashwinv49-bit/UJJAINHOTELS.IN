import { partnerBlock } from './partner-links.mjs';
import { partnerLinksFor } from '../../scripts/lib/partner-links.mjs';

/**
 * City-level partner buttons ("All Ujjain stays") for the homepage and guides
 * (owner, 18 Dec 2026: partner links everywhere). Same rules as area pages:
 * only tracked, enabled, host-checked links (scripts/lib/partner-links.mjs),
 * labelled "Partner link", with the disclosure. Renders nothing when no
 * partner is live, so a guide never shows a "coming soon" box.
 * Props: lang="en-IN" on pages in another language (this block is in English).
 */
export default function partnerCity({ data }, props = {}) {
  const links = partnerLinksFor('all', data);
  if (!links.length) return '';
  return partnerBlock(links, { kind: 'all', ...(props.lang ? { lang: props.lang } : {}) });
}
