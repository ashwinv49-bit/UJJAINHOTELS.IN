# Outstanding decisions requiring your approval

Each decision lists my recommendation first. Nothing below has been actioned.

## A. Needed before the next task

### 1. Primary domain
The brief names **HotelsUjjain.in**, but the repository and live WordPress site use **ujjainhotels.in**.
- **Recommended:** make **hotelsujjain.in** canonical (it matches the brand and tagline). Once the new site is live, 301-redirect ujjainhotels.in to it page by page. Keep both registered.
- Alternative: build on ujjainhotels.in, which already has SSL and about one month of history. Either way the SEO history to lose is negligible.
- Changing it later is one line: `data/site.json → url`.

### 2. Future of the WordPress site on ujjainhotels.in
It currently takes bookings (VikBooking) and has a refund policy and terms built around payments, which conflicts with the non-OTA model.
- **Recommended:** leave it untouched until the new site launches, then back it up and 301-redirect it (mapping in `DEPLOYMENT.md` §5). In the meantime, consider switching off the VikBooking search so no one tries to book.
- Please confirm you own **both** domains and that the WordPress site is yours to change.

### 3. Hosting: ✅ Netlify, live at https://hotelsujjain.in
GitHub is linked; `main` is the production branch and every push to it deploys automatically. Remaining:
- 🔒 **GitHub default branch → `main`** (GitHub → Settings → General → Default branch). This environment can't change repository settings.
- 🔒 **Revoke the Netlify personal access token** used for the first manual deploys. Continuous deployment doesn't need it.
- **Free-plan badge:** Netlify shows a "Powered by Netlify" badge that can't be hidden on the Free plan, and the CSP is relaxed slightly to let it render. A paid plan removes both trade-offs; this is your call before launch.

### 4. DNS for hotelsujjain.in: ✅ done
Netlify DNS is active (nameservers switched at GoDaddy 21 Nov 2026), HTTPS certificate issued, `www` redirects to the apex.
- ✅ **Email anti-spoofing records added** (approved): SPF `v=spf1 -all` and DMARC `v=DMARC1; p=reject; adkim=s; aspf=s`. **If you later add a mailbox on this domain**, update both to your email provider's values first.
- ✅ **Google Search Console verification TXT record added** (21 Nov 2026). Keep it permanently: Google re-checks it.

### 5. Photography
No licensed photos are in the site yet. Commons downloads were blocked from this cloud environment.
- **Recommended:** your **own photos** of Mahakal Temple, Ram Ghat, the station area and city streets. They're unique, need no attribution, and can be reused on social media. Five or six landscape shots of at least 2000 px wide are enough to start.
- Alternative: the licence-checked Wikimedia Commons shortlist in `assets-src/photos/manifest.json` (CC BY / CC BY-SA). This requires visible credit, and CC BY-SA images keep that licence. Download them from a normal connection, then run `python3 scripts/images.py`.
- Hotel photos: only from the property with written permission.

### 6. Build approach and URL structure: ✅ implemented (Task 02)
- Zero-dependency generator (`scripts/build.mjs`): collections at `/hotels/<area-or-type>/`, hotels at `/hotels/<hotel-slug>/`, guides later at `/guides/<slug>/`.
- "Luxury" renamed **"Premium"** (`/hotels/premium/`; the old `/hotels/luxury/` 301-redirects).
- WhatsApp enquiries go to the **hotel's own number**; only **verified** listings are public. See `docs/HOTELS.md`.
- **Next:** collect and verify the first real hotels.

### 7. Area list and wording
The six areas (Mahakal Temple area, Ram Ghat & Shipra riverfront, Railway Station area, Freeganj, Nanakheda, Dewas Road) and their one-line descriptions are deliberately general. **Please check them with your local knowledge**, especially Freeganj, Nanakheda and Dewas Road, and add or replace areas if needed.

## B. Needed before launch

### 8. Contact and enquiry routing
- ⏸ **Traveller WhatsApp enquiries paused (25 Nov 2026, #21).** Your WhatsApp number is now needed only for the **hotel-owner registration** button.
- WhatsApp **business number** and contact email (`data/site.json → contact`).
- **Recommended:** route all enquiries to your number at first, so you can help travellers and measure demand. Add hotels' own numbers later, for paid featured listings.

### 9. Language
Many visitors, and your existing About page, are Hindi-first.
- **Recommended:** English-first, with Hindi versions of key pages (home, areas, Mahakal guide) using `hreflang`. This needs a Devanagari font (e.g. Noto Sans Devanagari) added to the design system.

### 10. Analytics and consent
- **Recommended:** a cookie-free analytics tool (e.g. Cloudflare Web Analytics, free; or Netlify's analytics add-on), so no consent banner is needed.
- Alternative: Google Analytics 4, which needs a cookie-consent banner and a privacy-policy update.
- **New (22 Nov):** with affiliate-first (decision 17), we'll want to count clicks on partner buttons. GA4 can do this but needs consent; cookie-free tools generally can't report clicks per partner. Partner dashboards (with sub-IDs) report bookings either way. See `docs/SEO-AUDIT.md` T18.

### 11. Affiliate programmes: plan ready → `docs/AFFILIATE-PLAN.md`
**Recommended:** phase 1 = MakeMyTrip + Goibibo through one Indian network (Cuelinks or vCommission; flat ₹ per booking, INR payouts), plus **Agoda Partners** once real area pages are live. Booking.com (via CJ), OYO and Expedia later. Decisions listed in the plan §8.
- ✅ **Joined Cuelinks (22 Nov 2026).** Area booking links researched → `docs/AFFILIATE-LINKS.md`.
- ⚠️ Cuelinks' campaign pages say **"Deeplink: No"** for MakeMyTrip Hotels, Goibibo and Agoda. **Pending:** check in your dashboard or with Cuelinks support whether links to area pages (e.g. "near Ram Ghat") are paid, and send me one generated test link.
- **25 Nov:** trying **EarnKaro** (Goibibo deep links: Yes) and **INRDeals** (MakeMyTrip Domestic Hotels deep links: Yes). Full table → `docs/AFFILIATE-LINKS.md` §0.

### 12. Paid listings and advertising
⏸ **Paused (25 Nov 2026, #21).** Revisit when hotel listings restart.
- Pricing model for **featured listings** (monthly or seasonal), and whether hotels can also pay for leads.
- Confirm the on-page label **"Featured · Paid"** (my recommendation: keep "Paid" visible; it builds trust).

### 13. Verification promise
⏸ **Paused with hotel listings (25 Nov 2026, #21).** The homepage no longer makes this promise.
Previously: the homepage said every listing *will show where its details came from and when they were last checked*. The hotel schema supports this (`verification.lastVerified`, `method`). **Confirm you're happy to operate this process**, or I'll soften the wording.

### 14. Legal pages
Privacy policy (DPDP Act 2023), terms of use and the final affiliate disclosure. Need: legal owner or entity name and address. **Recommended:** have a lawyer review them before launch.
- ✅ **12 Dec 2026:** About, Contact, Privacy policy and Terms written from your answers: name shown as "HotelsUjjain.in" only, run by an individual, Ujjain MP, courts at Ujjain.
- ✅ **14 Dec 2026:** contact email set (`data/site.json → contact.email`), and the site launched on Google (indexing on, your go).
- **Still recommended:** a **lawyer review** of the privacy policy and terms.

### 15. Logo
The temple-spire mark is original working artwork. Keep it, refine it, or supply a professionally designed logo.

### 16. Merging this work
The work is on branch `ccr-db98cbba-h9x0d2`. Say when you'd like a pull request to `main`.

## C. SEO (from `docs/SEO-AUDIT.md` v2, 22 Nov 2026)

### 17. Decided by you (22 Nov 2026): ✅
- **`/hotels/` owns "Hotels in Ujjain".** The homepage becomes the welcome/discovery page and links to `/hotels/`.
- **Affiliate-first.** On hotel cards and profiles, the partner booking button comes first and Call/WhatsApp the hotel second. Where a hotel has no valid partner link, Call/WhatsApp stays the main button.
- Both are **future site changes**, each with its own plan → preview → "go". Nothing has been built yet.

### 18. "Premium" page vs "luxury" searches (audit C11)
People search "luxury hotels in Ujjain" (720) and "4-star hotels in Ujjain" (1,600) (OpenSEO, India, directional).
- **Recommended:** keep the `/hotels/premium/` address but title the page **"Luxury & Premium Hotels in Ujjain"**. Mention 4-star only where the star category is confirmed.

### 19. URL style (audit C12)
OpenSEO suggests flat addresses like `/hotels-in-ujjain/` and `/hotels-near-mahakal/`.
- **Recommended:** keep the current `/hotels/near-mahakal-temple/`-style addresses. They're built and tested, they already contain the keywords, and keywords in addresses matter little.
- Nothing is indexed yet, so switching now would still be cheap if you prefer.

### 20. Connect Search Console to OpenSEO: ✅ done
Connected (checked 23 Nov 2026). It shows 0 searches so far, as expected while the site is hidden from Google before launch.

## D. Business model (25 Nov 2026)

### 21. Affiliate-only phase: ✅ decided by you
- **Now:** income is affiliate links only. Visitors choose an area here, then go to booking sites through labelled partner links.
- **Hotel owners:** a "For hotel owners" page with a **Register on WhatsApp** button. Listings open later; registering is free and promises nothing.
- **Paused** until you restart them: hotel listings, paid "Featured" placements, traveller WhatsApp enquiries, advertising (#8, #12, #13).
- The hotel-listing code stays in place, dormant. It shows nothing until verified hotels are added again.
- **Your to-dos:**
  1. Send your WhatsApp business number (it will be public on the site).
  2. Send tracked area links (EarnKaro → Goibibo; INRDeals → MakeMyTrip). Partner buttons switch on only with your tracked links.

### 23. Puja WhatsApp enquiries: ✅ decided by you (11 Dec 2026)
- **Why:** Ujjain's equivalent of the Nalkheda havan. India searches per month (OpenSEO, English, directional): "kaal sarp dosh puja ujjain" 2,400; "mangal dosh puja ujjain" 1,000.
- **Where:** on hotelsujjain.in (`/puja/`), because puja visitors also need hotels.
- **How:**
  - enquiries go to your WhatsApp; you connect verified local pandits,
  - we say clearly that we're independent, not the temple,
  - we may receive a fee from the pandit,
  - we never promise results or show prices.
- **Your to-dos:** WhatsApp number; find 2–3 pandits and agree prices and your fee (see `docs/PUJA-LEADS.md`); share Nalkheda numbers for an earnings comparison.

### 25. Hindi Simhastha page and prototype bar: ✅ decided by you (16 Dec 2026)
- **Hindi page:** `/hi/simhastha-2028/`, a full Hindi version of the Simhastha 2028 page with the same facts, sources and "अपेक्षित तिथियाँ, अभी आधिकारिक नहीं" label. Both pages link to each other ("यह पेज हिंदी में पढ़ें" / "Read this page in English") and tell Google about each other (hreflang). The menu, footer and the pages it links to stay in English for now; the page says so.
- **Prototype bar:** removed from the live site (`"prototype": false`). It still shows in local design builds with sample listings, because samples must carry a notice.
- **Visitor counting:** not now. You use Search Console, which shows Google search visitors only (not WhatsApp, social or direct visits).

### 26. Hindi Mahakal guide: ✅ chosen by you (18 Dec 2026, "Hindi Mahakal guide")
- **Page:** `/hi/guides/mahakal-darshan-bhasma-aarti/`, a Hindi version of the Mahakal darshan & Bhasma Aarti guide with the same facts and sources (no new facts). Both pages link to each other and carry hreflang, like the Simhastha pair. The Hindi Simhastha page now links to it.
- **Facts:** booking times and helpdesk re-checked on the official temple website (by search) on 18 Dec 2026; unchanged. See `docs/GUIDE-FACT-CHECK.md` §C.

### 27. Booking links through Stay22: decision pending (18 Dec 2026)
- **What:** Stay22 is a free affiliate network (commission only, no fee). One account gives tracked links to Booking.com, Agoda and Expedia, and a link can point to any page on those sites. That would cover the Booking.com and Agoda buttons: **18 of our 33 partner-link spots**, which no network we have joined can fill today.
- **Seen in use:** a competitor (hotelsinujjain.in) links to Booking.com, Agoda and Expedia this way.
- **Unknowns:** Stay22 publishes no commission rate for India. Payout is by PayPal or bank, from US$100. Read the terms at signup.
- **Your to-do (if yes):** sign up as a publisher and send me your Stay22 ID (`aid`). I then fill the Booking.com and Agoda links and switch the buttons on, after a preview and your "go".
- **Unchanged:** MakeMyTrip (INRDeals) and Goibibo (EarnKaro) still need links you create in those dashboards.

### 28. Use the Nalkheda.in affiliate links now: ✅ decided by you (18 Dec 2026)
- **Your words:** "use previous booking link MakeMyTrip and Booking.com everywhere, update later all the EarnKaro affiliated links"; "links are affiliated, used in nalkheda.in".
- **Links (from nalkheda.in `hotel-links.js`):**
  - Booking.com: `https://bitli.in/lYFh6JH`, a Booking.com search for Ujjain (it earned the Nalkheda bookings).
  - MakeMyTrip: `https://bitli.in/280AF5M`, which opens the MakeMyTrip **home page**, not Ujjain. The button says "Opens the MakeMyTrip home page: search “Ujjain”".
- **Where (22 pages; not on the legal, contact or about pages):**
  - every hotel page (`/hotels/`, all areas and categories);
  - the homepage (below "Where to stay in Ujjain");
  - the where-to-stay guide and the Mahakal guides (English and Hindi), using the `partner-city` component;
  - the "where to stay" block on the puja, Simhastha (English and Hindi) and other guide pages.
- **Labels:** "Partner link", `rel="sponsored nofollow noopener"`, with the disclosure. Other partners stay off.
- **Note:** both sites now share these links, so EarnKaro can't tell which site a booking came from.
- **Later (your to-do):** make links for this site in EarnKaro, such as an Ujjain MakeMyTrip link and area links where EarnKaro allows them. Send them and I'll swap them in.

### 30. 3D design across the site: ✅ chosen by you (23 Dec 2026, "3D feel, fast")
- **Your words:** "i want 3D design of graphics and all of the site". Your reference video: "How I Build 3D Cinematic Motion Websites using Claude", which uses AI-made cinematic clips plus scroll animation.
- **Built:**
  - a new 3D hero illustration (original art);
  - depth on all cards, buttons and icons;
  - the map moved up to right after the top of the homepage, with a 3D entrance (the card rises, pins drop, lines connect);
  - the homepage art moves in depth as you scroll;
  - pages open in a circle from the tapped map dot.
- **Rules kept:** no 3D library or WebGL, fast on budget phones, no motion for visitors who turn it off, still accessible (browser QA with axe passes).
- **Not done (needs your choice):** AI-generated cinematic video like the video's, for example with the connected vidIQ or ElevenLabs tools. It costs credits, makes pages heavier, and AI pictures of real temples could look like real photos, so they would need an "AI illustration" label.

### 29. Ujjain map with connecting dots (Option A): ✅ chosen by you (23 Dec 2026, "1a 2 also")
- **What:** our own 3D-look map of Ujjain, drawn as SVG when the site is built (`components/ujjain-map.mjs`, data in `data/ujjain-map.json`). It has a tilted map card, pins that stand up, and gold arcs joining the dots of the one-day route.
- **Where:**
  - homepage ("Ujjain at a glance");
  - each area page, showing "You are here";
  - the places, where-to-stay and Mahakal guides (English and Hindi);
  - the Simhastha pages (English and Hindi).
- **Rules:**
  - positions only from Wikidata (CC0) or OpenStreetMap, each with its id, never guessed;
  - credits under every map;
  - every dot is a link;
  - no library or map tiles, works without JavaScript, and motion only for visitors who allow it.
- **Network:** you allowed Wikidata, OpenStreetMap (Overpass) and OpenStreetMap search (Nominatim) in this project's environment (23 Dec 2026). Overpass never connected from here; the data came from Wikidata item pages and Nominatim.
- **On the map (13 places):** Mahakaleshwar, Mahakal Lok, Bade Ganesh, Chaubis Khamba, Ram Ghat, Kal Bhairav, Siddhavat, Chintaman Ganesh, Vedh Shala, Ujjain Junction, Freeganj, Nanakheda bus stand, and a point on Dewas Road. The Shipra river line also comes from OpenStreetMap.
- **Not on the map yet:** Harsiddhi, Mangalnath, Sandipani Ashram, Gadkalika, ISKCON and Bhartrihari Caves. Neither source has a position for them, so the numbered route is 1 Mahakaleshwar → 2 Ram Ghat → 3 Kal Bhairav for now.
- **Your check:** on the preview, tap through the map. Tell me if any dot looks in the wrong place; you know Ujjain best.
- **Option B (real 3D map with MapLibre + OpenFreeMap):** not now; possible later.

### 24. Simhastha 2028 as the main future focus: ✅ decided by you (15 Dec 2026)
- **Why:** "it will be main in future". Simhastha is held once every 12 years, and demand for rooms will peak in 2028.
- **Built:** a dedicated page `/simhastha-2028/` (in the menu and on the homepage), plus guides for places to visit, how to reach Ujjain, and Ujjain + Omkareshwar.
- **Rule (updated 15 Dec 2026, your choice "Add as expected"):** no official government notice of the 2028 dates yet. The page shows the dates **reported in the news** (27 March–27 May 2028; Shahi Snan 9 April, 23 April, 8 May), always labelled **"Expected dates, not yet official"**, with the news reports cited. No Event structured data for these dates. `scripts/qa.mjs` allows the two news sites only on this page, and only while the label is shown. When the MP government publishes the official schedule, replace the news citations with it and remove the label.
- **Fact list:** `docs/GUIDES-2-FACT-CHECK.md` (lines 1–59 approved; lines 60–63 for the expected dates).

### 22. Digital PDF products: ✅ platform chosen (25 Dec 2026)
- **Product:** "Mahakal Darshan & Bhasma Aarti Planner", 14 pages, English + Hindi (Edition 1, December 2026).
- **Platform:** Instamojo digital product. The buyer pays, then downloads the PDF straight away (link on screen and by email). The fee is 5% + ₹3 + GST per sale.
- **Suggested price:** ₹149, with no fake "discount" price.
- **Extras:** a preview video and a cover image have been made.
- **Product created (25 Dec 2026, by Claude via the Instamojo API at the owner's request):** https://www.instamojo.com/autobizzsolutions/mahakal-darshan-bhasma-aarti-planner-pdf-eng/ (short link https://imojo.in/4cb9ljc). One combined PDF (English + Hindi, 30 pages), ₹149, with cover image, description, "not the temple" note and photo credit.
- **Open:** the buy button shows "Unavailable" until Instamojo switches on payments for the account (owner to check in the app).
- **Website card (built 25 Dec 2026, owner: "button laga do"):** `src/components/pdf-guide.mjs` + `data/products.json`, on the Mahakal guide pages (EN/HI), after "On the day". It says "Our paid PDF guide · ₹149", links to the Instamojo page (`rel="noopener"`, our own product, so not "sponsored"), and repeats "not the temple, no passes". Terms and Privacy gained a "Paid PDF guides" paragraph. `scripts/qa.mjs` allows www.instamojo.com on guides only from this labelled card. **Merge only after the Instamojo page says "Buy Now" and the owner says "go".** Keep `priceInr` equal to the Instamojo price.
- **Security:** the API Auth Token is stored in this project's cloud environment (network secret for www.instamojo.com). The owner should reset the Instamojo keys, because they were shown in a screenshot.
- **Earlier notes (25 Nov):**
Research summary is in the plan of 25 Nov (also `docs/AFFILIATE-LINKS.md` §6). **Recommended first product:** a "Mahakal darshan & Bhasma Aarti planner" built only from official sources and checked by you, sold through a hosted checkout (Topmate or Instamojo; we never process payments ourselves). **You decide:** product, platform and price. **Plan (18 Dec 2026):** `docs/PDF-GUIDE-PLAN.md`.
