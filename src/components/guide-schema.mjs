/**
 * Structured data for a travel guide: Article + BreadcrumbList.
 * Only facts we can stand behind: headline, description, dates, and
 * HotelsUjjain.in as author/publisher. No ratings, reviews or prices.
 * Props: headline="…" published="YYYY-MM-DD" modified="YYYY-MM-DD" crumb="…"
 *        section="Travel guides" section-path="/guides/" (parent breadcrumb; defaults shown)
 */
export default function guideSchema({ site, page }, props = {}) {
  const base = site.url.replace(/\/$/, '');
  const url = `${base}${page.path}`;
  const org = { '@type': 'Organization', name: site.domainLabel, url: `${base}/` };
  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: props.headline || page.title,
    description: page.description,
    mainEntityOfPage: url,
    inLanguage: site.lang,
    ...(props.published ? { datePublished: props.published } : {}),
    ...(props.modified || props.published ? { dateModified: props.modified || props.published } : {}),
    author: org,
    publisher: { ...org, logo: { '@type': 'ImageObject', url: `${base}/assets/icons/logo-512.png` } },
  };
  const crumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${base}/` },
      { '@type': 'ListItem', position: 2, name: props.section || 'Travel guides', item: `${base}${props.sectionPath || '/guides/'}` },
      { '@type': 'ListItem', position: 3, name: props.crumb || props.headline || page.title, item: url },
    ],
  };
  const script = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
  return script(article) + script(crumbs);
}
