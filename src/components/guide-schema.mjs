/**
 * Structured data for a travel guide: Article + BreadcrumbList.
 * Only facts we can stand behind: headline, description, dates, and
 * HotelsUjjain.in as author/publisher. No ratings, reviews or prices.
 * Props: headline="…" published="YYYY-MM-DD" modified="YYYY-MM-DD" crumb="…"
 *        section="Travel guides" section-path="/guides/" (parent breadcrumb; defaults shown)
 *        top="true" for a top-level page (Home › page, no parent section)
 *        home="…" the "Home" crumb in the page's language (default "Home")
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
    inLanguage: page.lang || site.lang,
    ...(props.published ? { datePublished: props.published } : {}),
    ...(props.modified || props.published ? { dateModified: props.modified || props.published } : {}),
    author: org,
    publisher: { ...org, logo: { '@type': 'ImageObject', url: `${base}/assets/icons/logo-512.png` } },
  };
  const trail = [
    { name: props.home || 'Home', item: `${base}/` },
    ...(props.top === 'true' ? [] : [{ name: props.section || 'Travel guides', item: `${base}${props.sectionPath || '/guides/'}` }]),
    { name: props.crumb || props.headline || page.title, item: url },
  ];
  const crumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((c, i) => ({ '@type': 'ListItem', position: i + 1, ...c })),
  };
  const script = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
  return script(article) + script(crumbs);
}
