import { esc, icon } from './_lib.mjs';

/**
 * Our own paid PDF guide (owner, 25 Dec 2026): a clearly labelled card that links to the hosted
 * checkout (Instamojo), which takes the payment and delivers the file. The site never takes payments.
 * Always says it is paid, shows the price, and repeats that we are not the temple and sell no passes.
 * Renders nothing when data/products.json → mahakalPlanner.enabled is false.
 * Props: lang="hi" for the Hindi guide.
 */
const TEXT = {
  en: {
    label: 'Our paid PDF guide',
    title: 'Mahakal Darshan &amp; Bhasma Aarti Planner',
    body: (p) => `A ${p.pages}-page PDF in English and Hindi, built from official sources: the 2027 booking calendar, checklists for the day, where to stay for an early start, and a one-day Ujjain plan.`,
    button: 'Get the PDF guide',
    fine: (p) => `Secure payment and instant download on ${esc(p.platform)}. An independent guide by HotelsUjjain.in, not the temple: it does not include any darshan or aarti pass. Everything you need to book is free on this page and on the official temple website.`,
    cover: 'Planner',
  },
  hi: {
    label: 'हमारी पेड PDF गाइड',
    title: 'महाकाल दर्शन और भस्म आरती प्लानर',
    body: (p) => `अंग्रेज़ी और हिंदी में ${p.pages} पेज की PDF, आधिकारिक स्रोतों के आधार पर: 2027 का बुकिंग कैलेंडर, आरती के दिन की चेकलिस्ट, जल्दी पहुँचने के लिए कहाँ ठहरें, और उज्जैन में एक दिन की योजना।`,
    button: 'PDF गाइड लें',
    fine: (p) => `${esc(p.platform)} पर सुरक्षित पेमेंट और तुरंत डाउनलोड। यह HotelsUjjain.in की स्वतंत्र गाइड है, मंदिर की नहीं: इसमें कोई दर्शन या आरती पास शामिल नहीं है। बुकिंग की सारी ज़रूरी जानकारी इस पेज पर और मंदिर की आधिकारिक वेबसाइट पर मुफ़्त है।`,
    cover: 'प्लानर',
  },
};

export default function pdfGuide({ data }, props = {}) {
  const p = data.products?.mahakalPlanner;
  if (!p?.enabled || !p.url || !p.priceInr) return '';
  const t = TEXT[props.lang === 'hi' ? 'hi' : 'en'];
  const price = `₹${Number(p.priceInr)}`;
  return `<aside class="pdf-guide" aria-labelledby="pdf-guide-title" data-own-product>
  <div class="pdf-guide__book" aria-hidden="true">
    <span class="pdf-guide__cover"><span class="pdf-guide__brand">HOTELS UJJAIN</span><span class="pdf-guide__name">Mahakal<br>Darshan &amp;<br><em>Bhasma Aarti</em></span><span class="pdf-guide__tag">EN · हिंदी · PDF</span></span>
  </div>
  <div class="pdf-guide__body">
    <p class="pdf-guide__label">${t.label} · ${price}</p>
    <h2 class="pdf-guide__title" id="pdf-guide-title">${t.title}</h2>
    <p>${t.body(p)}</p>
    <p class="pdf-guide__action"><a class="btn btn--primary" href="${esc(p.url)}" rel="noopener" target="_blank" data-own-product>${t.button} · ${price} ${icon('external')}</a></p>
    <p class="pdf-guide__fine">${t.fine(p)}</p>
  </div>
</aside>`;
}
