# AGENT PROMPT: Eco-Friendly Marketplace (Eco-Score, Impact Calculator, Refill & Bottle Return, WhatsApp Handoff)

## Step 0: Work inside this folder
This `AGENT_PROMPT.md` is already inside the project folder `eco-friendly-marketplace/`. Write every file **inside this same folder**. Do not create another project folder.

```
eco-friendly-marketplace/
├── AGENT_PROMPT.md     # this file (leave it)
├── README.md           # how to customise (brand, products, impact factors, WhatsApp)
├── index.html          # landing (hero, eco-score finder, categories, best swaps, impact strip, footer)
├── product.html        # product detail + eco-score breakdown (reads ?id=...)
├── impact.html         # impact calculator (basket → plastic/CO₂ saved) + swap suggestions
├── checkout.html       # basket → refill & return-bottle flow → WhatsApp handoff
├── policy.html         # privacy, terms, delivery, refill/return and refund policy (tabs)
└── assets/
    ├── CREDITS.md      # source + licence of every online image used
    ├── css/style.css   # design tokens, ledger rules, stamp motifs, animations
    ├── img/            # fallback SVGs, logo, favicon
    └── js/
        ├── config.js   # brand, WhatsApp number, fees, bottle credit, storage keys (EDIT HERE ONLY)
        ├── data.js     # products, categories, impact factors, swaps, reviews (+ asset URLs)
        ├── eco.js      # shared eco-score + impact calculator (single source of truth)
        ├── store.js    # basket/draft/return-log store + toasts (window.EcoStore)
        ├── app.js      # landing UI
        ├── product.js  # product page logic
        ├── impact.js   # impact calculator page
        └── checkout.js # refill/return flow + reference ID + WhatsApp message
```

## Goal
A warm, trustworthy **marketplace website for everyday eco-friendly goods** sold in Bangladesh — refillable cleaning and personal-care liquids, bamboo and areca-leaf tableware, cloth pads, jute bags, steel and glass bottles, compost bins, solid shampoo bars, recycled-paper stationery. The centrepiece is a **transparent eco-score** (0–100) for every product plus an **impact calculator** that turns a basket into "plastic avoided, refills reused, bottles returned, estimated CO₂e avoided". Visitors can order **refill pouches** and **return empty bottles for credit**, and the order is handed to the shop on **WhatsApp** with a reference ID. The shop confirms stock, delivery charge and the bottle-credit amount manually. No backend, no payment gateway, no live stock.

Out of scope: real payments, courier tracking APIs, user accounts, verified environmental certification claims. Every eco number is an **estimate from published per-item factors in `data.js`** and is labelled as an estimate.

## Quality bar: this is a premium, sellable theme
This site is sold as a **commercial website theme**, so it must look and feel like a top template on a premium marketplace, not a quick demo.
- **Own visual identity.** Follow the design direction below exactly. It must not look like a generic Tailwind starter (no default blue, no centred everything, no identical card grids). Use asymmetric layouts, ruled columns, stamp motifs and generous whitespace.
- **Design tokens in one place.** Put colours, fonts, radius and shadows in `tailwind.config` (inline `<script>` before the Tailwind CDN config runs) **and** as CSS variables in `style.css`, so a buyer rebrands the theme by changing a few values.
- **Typography.** Maximum two families plus one mono for scores, weights and ledger labels. Fluid sizes with `clamp()`. Tight letter-spacing on large headings, comfortable line-height (1.6–1.7) on body text, max ~70 characters per line.
- **Spacing and depth.** 8px rhythm, consistent radius, soft layered shadows, hairline rules. Sections breathe (96–128px vertical padding on desktop).
- **States.** Every interactive element has hover, `focus-visible`, active and disabled states. Design empty, error, loading and success states.
- **Micro-interactions.** Button press feedback, animated counters for saved plastic/CO₂, a score dial that draws itself, image fade-in, smooth accordions, animated toasts. Animate only `transform` and `opacity`, 150–600ms, custom easing (`cubic-bezier(.22,1,.36,1)`), parallax via `requestAnimationFrame`.
- **Mobile first.** Full-screen mobile menu with staggered links, sticky bottom action bar ("Add to basket" / "Send order") on detail and checkout pages, 44px minimum tap targets, no horizontal scroll at 360px.
- **Real content.** No lorem ipsum. Realistic Bangladesh-context copy, product names, BDT prices (৳) formatted with Bangladeshi grouping (`৳1,250`), real-sounding refill sizes (500 ml, 1 L, 5 L).
- **Consistency.** Header, footer, drawer, WhatsApp bubble and toasts look and behave identically on every page.
- **SEO and sharing.** Unique `<title>` and meta description per page, Open Graph tags, SVG favicon, and JSON-LD (`Store` + `ItemList`) that fits the business.
- **Accessibility.** WCAG AA contrast, semantic landmarks, `alt` text, `aria-label` on icon buttons, keyboard navigation, focus trap in drawers/modals, `Esc` closes overlays, respect `prefers-reduced-motion`.
- **Performance.** No heavy libraries. Lazy-load images, set `width`/`height`, size CDN images through URL parameters.

## Dual theme: light and dark (required)
Every page ships with **both a light and a dark theme** of equal quality. Neither may look like an afterthought.
- The palette in the design direction defines this theme's **default** mood. Design the other theme as a true counterpart with the same identity (same moss/clay accent hues, tuned for contrast). It must not be a simple colour inversion.
- Tailwind `darkMode: 'class'` on `<html>`. All colours come from CSS variables (`--bg`, `--surface`, `--surface-2`, `--text`, `--muted`, `--border`, `--primary`, `--accent`, `--clay`, `--shadow` …) defined for `:root` and `.dark`, and mapped into `tailwind.config` colours, so components never hardcode a theme colour.
- **Theme toggle** in the navbar and mobile menu (sun/moon icon with a smooth rotate/morph animation). First visit follows `prefers-color-scheme`; the choice is saved in `localStorage` (`ec.theme.v1`) and shared by all pages.
- **No flash:** a tiny inline script in `<head>` (before CSS paints) applies the saved/system theme class. Theme changes cross-fade colours in ~250ms (respect reduced motion).
- Check both themes for: AA contrast, the paper texture, ruled lines, score dial, credit chips, form fields, focus rings, toasts, drawer, WhatsApp bubble, footer and the logo (provide light and dark variants).
- Set `<meta name="theme-color">` for both schemes and update it on toggle. Print styles (`@media print`) always use the light theme (the order sheet must print cleanly).

## Tech rules (strict)
- Pure HTML, CSS, vanilla JavaScript. No frameworks, no build tools, no chart libraries.
- Tailwind CSS via CDN: `https://cdn.tailwindcss.com` (configure theme tokens with `tailwind.config`).
- Lucide icons via CDN, pinned: `https://unpkg.com/lucide@0.460.0/dist/umd/lucide.min.js`. Call `lucide.createIcons()` after every dynamic render.
- Google Fonts: **"Bricolage Grotesque"** for headings, **"Inter"** for body, **"IBM Plex Mono"** for scores, ledger labels and reference IDs.
- Opens by double-clicking `index.html`, no server needed (no `fetch` of local JSON; data lives in JS files).
- Fully responsive (test at 360px, 768px, 1024px, 1440px).

## Proven patterns to reuse (reference theme)
A reviewed theme in this kit already solves the shop mechanics well: `shopkhana/` in this repo (branch `main`: https://github.com/SyedAmirAli/templates/tree/main/shopkhana) (read `js/store.js`, `js/checkout.js` and the scripts at the bottom of `index.html` and `product.html`). **Learn the patterns, do not copy its look, copy or brand.**
- **One shared store module** — an IIFE exposing `window.EcoStore = { basket, addItem, setQty, removeItem, draft, saveDraft, returnLog, addReturn, profile, saveProfile, toast, onChange }` — used by every page so the basket, the refill/return log and the calculator stay in sync.
- **One shared calculator** — `eco.js` exposes `window.Eco = { score(product), impact(basket), bottleCredit(returns) }`. The landing strip, the product page and `impact.html` all call the same functions; never duplicate the formula in page scripts.
- **Event delegation with data attributes** (`data-add`, `data-qty`, `data-swap`, `data-copy`, `data-open-drawer`) on `document`, so dynamically rendered cards work without re-binding.
- **Safe storage:** versioned keys (`ec.basket.v1`, `ec.draft.v1`, `ec.returns.v1`, `ec.profile.v1`), every `localStorage` read/write wrapped in `try/catch`, parsed data validated, unknown product IDs dropped.
- **Escape every string** inserted with `innerHTML` through an `esc()` helper (names, notes, addresses).
- **Forms:** 16px input text on mobile (prevents iOS zoom), correct `type`, `inputmode` and `autocomplete`, Bangladesh district `<select>`, inline errors in one error box that scrolls into view.
- **Overlays:** drawer/modal/menu share one scrim, lock body scroll only while an overlay is open, return focus to the trigger on close, `Esc` closes the top one.
- **Listing UX:** search with a removable query chip, live result count, filter reset, designed "nothing found" state, "Show more" pagination, sort select.
- **Detail UX:** breadcrumb, tabs, sticky summary card, related products, "recently viewed" strip from `localStorage`.
- **Engagement:** trust marquee that pauses on hover, guarantee badges, testimonial slider, "load more" reviews, FAQ accordion.

## Images and video assets (important)
- When the design needs photos, **search the internet and use copyright-free assets loaded straight from their CDN**. Do not download them into the project.
- Allowed sources: **Unsplash** (`images.unsplash.com`), **Pexels** (`images.pexels.com`, `videos.pexels.com`), **Pixabay** (`cdn.pixabay.com`), **Mixkit** (free video). For avatars use Unsplash portraits or `i.pravatar.cc`.
- **Every asset must match its context.** Refill pouches show a bottle being refilled, bamboo tableware shows the actual utensils, cloth pads and jute bags show those products, the hero shows a market shelf of glass jars and refill bottles in daylight. Keep a warm daylight mood (oat, linen, clay, moss) consistent across all photos — no cold blue stock shots.
- Open every URL once to confirm it loads and shows the right subject. Add size parameters (for example `?w=900&q=80&auto=format&fit=crop`) so pages load fast.
- No assets from Google Images, brand websites, watermarked stock, or anything needing attribution you cannot give. **No real brand logos** and no fake certification seals (no invented "certified organic" badge): show claims as plain text with the word *claimed* where it applies.
- Every `<img>` needs `alt` text, `loading="lazy"` (except the hero), and an `onerror` fallback to a local SVG in `assets/img/`. Videos need a `poster` and `muted autoplay loop playsinline`.
- List every asset in `assets/CREDITS.md` (URL, source, what it shows, licence).

## Design direction: "Market Ledger"
- Mood: a market stall run like an honest ledger — warm paper, ruled columns, ink stamps, hand-numbered scores. Tactile and calm, not "greenwashed leaf graphics".
- Palette (light): oat paper `#F6F1E7`, surface `#FFFCF5`, ink `#1D2620`, muted `#6C7566`, hairline `#E2DAC9`, deep moss `#2F5D3A` (structure), sprout `#A9C46C` (score good), clay `#C4683F` (score weak / caution), ledger green `#3F7A52` (links).
- Palette (dark): base `#12160F`, surface `#191F15`, surface-2 `#202719`, text `#EDF1E4`, muted `#9CA894`, border `#2A3326`; moss becomes a soft glow, sprout and clay stay the score colours at reduced saturation for large fills.
- Type: Bricolage Grotesque headlines (tight, slightly condensed), Inter body, IBM Plex Mono for `SCORE 78/100`, `−2.4 kg`, `EC-261205-K7Q2` and column labels (`REFILL · 500 ML`).
- Shape: 10–14px radius, 1px hairline rules everywhere, at most one solid moss block per section. A faint ruled-ledger background (1px lines at 4–6% opacity) only as a section accent, never behind body text.
- **Hero signature:** a "ledger page" panel with a left column of products and a right column that totals impact live (plastic avoided, bottles returned, CO₂e). A hand-drawn score dial and a rubber-stamp badge ("ESTIMATE, NOT A CERTIFICATE") sit on the page at an angle with subtle mouse parallax.
- **Product cards:** flat paper cards with a hairline border, a mono score chip in the corner, and a 3-segment score bar (material / packaging / end-of-life). Hover lifts 2px and the score chip fills with its colour.
- **Signature component:** the **score breakdown sheet** — an expandable ruled table (material, packaging, refillability, transport, end-of-life) with weight percentages that always adds to 100, plus the plain-language sentence "why this score".

## Landing page sections (index.html)
1. Navbar: logo, links (Shop, Refill, Return bottles, Impact, How it works, About), **theme toggle**, basket button with a count badge, and a moss **"Shop the market"** button.
2. Ledger hero: headline, short promise, the live impact ledger panel, the score dial, and two CTAs — "Find your eco-score" (scrolls to the score finder) and "Calculate my impact" → `impact.html`.
3. Infinite trust marquee (refill in your own bottle, bottle credit, no single-use packaging, BDT prices, delivery inside Dhaka) that pauses on hover.
4. **Eco-score finder:** 4 quick questions (what are you buying, material, packaging, will you refill it?) → a provisional score out of 100 with a plain reason and 3 recommended products. Label it "a guide, not a certificate".
5. **Category grid:** 8 categories (Refill liquids, Kitchen & tableware, Bags & carry, Personal care, Bottles & flasks, Compost & garden, Stationery, Home cleaning) with icon, count and an asymmetric 2-1-1 layout.
6. **Best swaps strip:** "instead of this → choose this" pairs with the plastic/CO₂ delta for each swap, horizontally scrollable with snap points.
7. **Product grid** with search, category chips, score-range filter (70+, 50–69, under 50), sort (score, price low→high, newest) and "Show more".
8. **Refill & return explainer:** 3-column ruled diagram — bring/order refill → use → return empty bottle → get credit on the next order. Include the credit amounts from `CONFIG`.
9. **Impact counter band:** four animated numbers (bottles saved by customers, litres refilled, kg plastic avoided, kg CO₂e avoided) explicitly labelled "since launch, as reported by this shop".
10. **How ordering works:** 4 steps — build a basket → choose delivery + refill/return → send the order on WhatsApp → shop confirms stock, charge and credit.
11. Reviews (4–6, name, area, product, stars) and FAQ accordion (refill hygiene, bottle condition, credit rules, delivery charge, returns, score method).
12. **Big footer**.

## Data (data.js)
```js
categories: [{ id, name, icon, blurb }]                      // 8 items

products:   [{ id, name, category, image, unit, price, priceFrom,
               sizes: [{ label: "500 ml", price }],           // refill liquids only
               material: "glass" | "bamboo" | "cloth" | "steel" | "paper" | "areca",
               packaging: "none" | "paper" | "recycled-card" | "plastic",
               refillable: true|false, returnsBottle: true|false,
               score: { material, packaging, refillability, transport, endOfLife }, // 5 weights, total 100
               why: "one plain sentence explaining the score",
               impact: { plasticG: 120, co2eG: 340, refills: 1 },  // per unit estimates
               summary, details: [], care: [], tags: [] }]

swaps:      [{ fromName, fromImage, toId, plasticG, co2eG, note }]   // 6 pairs
questions:  [{ id, label, options: [{ id, label, weight }] }]        // 4 quiz questions
reviews:    [{ name, area, product, rating, text, date }]
faq:        [{ q, a }]
```
At least 18 products across all 8 categories, 6 swaps, 4 quiz questions and 8 FAQ entries. Every `score` object must sum to 100 and every product's `why` sentence must mention the two biggest weights. Prices are **indicative** and the impact figures are **estimates**, both labelled as such in the UI and README.

## Config (config.js): the owner edits only this
```js
const CONFIG = {
  brandName: "YOUR ECO MARKET",
  tagline: "Everyday goods, honestly scored.",
  refPrefix: "EC",
  whatsappNumber: "8801XXXXXXXXX",   // international format, no + or spaces
  currency: "৳",
  shop: { address: "Shop address, Dhaka", hours: "Sat–Thu 10:00–20:00", email: "hello@example.com" },
  delivery: { insideDhaka: 60, outsideDhaka: 120, freeAbove: 2500, areas: ["Dhaka", "Chattogram", "Sylhet", "Khulna", "Rajshahi", "Barishal", "Rangpur", "Mymensingh"] },
  refill: { enabled: true, bottleDeposit: 100, minLitres: 1 },
  returns: { bottleCredit: { small: 20, medium: 30, large: 40 }, maxPerOrder: 6, conditionNote: "Clean, uncracked bottles with the cap on." },
  impactFactors: { plasticPerBottleG: 28, co2ePerKgPlasticG: 1800 },  // documented estimate basis
  storageKeys: { basket: "ec.basket.v1", draft: "ec.draft.v1", returns: "ec.returns.v1", profile: "ec.profile.v1", theme: "ec.theme.v1" }
};
```
Never hardcode these values elsewhere. Read them everywhere through `CONFIG`. Show delivery charge, bottle deposit and estimated credit **before** submit. State in the UI that the shop confirms the final credit after inspecting returned bottles.

## Eco-score and impact engine (eco.js)
- `Eco.score(product)` returns the stored 0–100 score plus a band: **75–100 "Strong"**, **55–74 "Fair"**, **0–54 "Weak"**, with the matching colour token (sprout / moss / clay). It must clamp out-of-range input and return a neutral `null` band for a missing product rather than throwing.
- `Eco.impact(items)` sums `plasticG`, `co2eG` and `refills` per line (`qty × unit`), returns `{ plasticG, co2eG, refills, bottlesReturned, credit }`. Empty basket returns zeros, never `NaN`.
- `Eco.bottleCredit(returns)` maps each returned bottle size to `CONFIG.returns.bottleCredit`, caps the count at `maxPerOrder`, and returns `{ count, credit }`.
- Round display values: plastic in g under 1000, otherwise kg with one decimal; CO₂e always in kg with one decimal. Every number on screen carries the word **estimate** nearby (chip, caption or tooltip) — never presented as measured fact.
- The same three functions power the hero ledger, the product sheet, `impact.html` and the checkout summary. No page may re-implement the math.

## Product page (product.html?id=...)
- Breadcrumb, title, mono category label, image panel with 2–3 thumbnails, price (or "from" price when sizes exist), unit and size selector.
- **Score sheet:** big score dial, the 5-row breakdown table (each row shows weight %, contribution and a one-line reason), the total row that must equal 100, and a "how we score" disclosure that explains it is the shop's own estimate.
- Impact line: "one unit ≈ 120 g plastic avoided · 340 g CO₂e avoided (estimate)".
- Refill panel for liquids: choose 500 ml / 1 L / 5 L, or "refill my own bottle" with a note about bottle deposit and hygiene.
- Return-bottle panel: what counts as returnable, the credit per size, and a link to the return flow on `checkout.html`.
- Tabs: Details, How to use & care, Refill & return, Shipping. Sticky buy card with qty stepper, "Add to basket" and "Ask on WhatsApp". Related products (same category, similar score) and a designed "not found" state.

## Impact calculator (impact.html)
- Reads the live basket. If empty, shows a designed empty state with 3 quick-add starter products and a "how this works" note.
- Editable basket table (qty steppers, remove), live totals: plastic avoided (g/kg), CO₂e avoided (kg), refills enabled, bottles to return, estimated credit.
- **Equivalent strip:** friendly comparisons computed from the numbers (e.g. "≈ N plastic bottles not bought", "≈ N km of car travel avoided" — state the assumption used for the km figure).
- **Swap suggestions:** the two lowest-scoring lines in the basket get a higher-scoring alternative from the same category with the delta shown ("+18 score, +90 g plastic avoided").
- A simple horizontal bar chart drawn with divs (no library) comparing this basket against an all-plastic baseline basket, labelled clearly.
- Shareable summary is **not** a fake backend: "Copy my impact summary" copies formatted text to the clipboard, plus "Send this basket on WhatsApp".

## Checkout page (checkout.html): order + refill + return
- Step 1 — **Basket review:** line items with score chip, qty stepper, remove, per-line impact, subtotal.
- Step 2 — **Refill & return:** for each refillable liquid choose "new bottle" (deposit applies), "refill pouch", or "refill my own bottle"; then a return section where the customer picks bottle sizes and counts to return (capped at `CONFIG.returns.maxPerOrder`) with the credit previewed.
- Step 3 — **Delivery:** name, phone (valid BD `01XXXXXXXXX`), district + area select, full address, preferred date and slot (10–12, 2–6, 6–9), landmark, optional note. Show the delivery fee, free-delivery threshold progress bar and the total maths (subtotal + delivery + deposit − estimated credit).
- Step 4 — **Review & send:** full summary, the estimate labels, a required acknowledgement ("bottle credit is confirmed after inspection by the shop") and a save-profile checkbox.
- Validate everything, show one error box, and only then build the WhatsApp message. Save the draft as the visitor types; on reload offer a "resume draft?" chip.
- Never claim stock is reserved, never claim a guaranteed credit amount, never imply payment has been taken.

## WhatsApp handoff and bubble
- Every order opens `https://wa.me/<CONFIG.whatsappNumber>?text=<encodeURIComponent(message)>` in a new tab. Nothing is sent until the customer presses send in WhatsApp. The shop confirms everything **manually** on WhatsApp.
- Build the message with line breaks and emoji exactly in this format, skip empty optional fields, and include the reference ID:
  ```text
  🌿 ECO ORDER — Ref: EC-261205-K7Q2

  👤 Customer: ... · 📞 ...
  📍 Area: ... · Address: ...
  🧺 Items:
     • Glass spray bottle 500 ml × 2 — ৳1,240
     • Dishwash refill 5 L × 1 — ৳1,650
  ♻️ Refill: own bottle × 2 · pouch × 1
  🔁 Bottles to return: medium × 3 (est. credit ৳90)
  🚚 Delivery: Dhaka · Sat 6 Dec, 2–6 · Fee ৳60
  💰 Subtotal ৳2,890 · Deposit ৳200 · Credit (est.) ৳90 · Total (est.) ৳3,060
  ```
- Every submission gets a **reference ID** (prefix + date + 4 random characters, e.g. `EC-261205-K7Q2`), shown on the success screen and at the top of the message, and kept in the local order list. Keep the encoded message under ~1,800 characters; truncate item lines with "+N more items" if needed.
- Success screen: animated stamp, the reference ID with a **copy** button, "Open WhatsApp again", "View my impact" and "Keep shopping".
- Next to the send button: a short line saying nothing is charged here, plus links to the terms and refund tabs of `policy.html`.
- **Floating WhatsApp bubble** on every page: fixed bottom-right, official WhatsApp green, soft pulse ring, tooltip ("Not sure which size? Ask us") on hover and once after 4s on first visit. Opens `wa.me/<number>?text=Assalamu alaikum, I have a question about refills`. It must never overlap back-to-top, toasts or the mobile sticky bar.

## Big footer
Dark, rich, multi-column footer (it is a selling point of the theme):
- Brand column: logo, one-line about text, social icons (Facebook, Instagram, YouTube, TikTok, WhatsApp).
- Shop column: the 8 categories, "New this month" placeholder, "Refill sizes".
- Learn column: how we score, impact method, refill guide, bottle return guide, FAQ.
- Help column: order on WhatsApp, delivery charges, returns & refunds, privacy, terms.
- Contact column: WhatsApp (click to chat), email and address placeholders, opening hours, "Get directions".
- A refill CTA strip ("Return 3 bottles, get credit on your next refill") and the credit table.
- Bottom bar: copyright with auto year, links to `policy.html` tabs, trust chips as styled text (no real logos, no fake certifications), back-to-top button.

## policy.html and README.md
- `policy.html` with tabs: Privacy, Terms of service, Delivery & charges, Refill & bottle return, Returns & refunds, Eco-score method. Plain, honest wording — a demo theme, not legal advice. The eco-score tab must state the method is the shop's own estimate, not a third-party certification.
- `README.md`: what the theme is, file map, how to change brand/colours/fonts, how to edit products, sizes, prices and score weights, how to change delivery fees, bottle deposit and credits, how the impact estimates are calculated, how WhatsApp works, image sources, and a short "sell this theme" checklist.

## Quality checklist (verify every item before finishing)
- [ ] All files inside `eco-friendly-marketplace/`; works by opening `index.html`; no console errors.
- [ ] Every product's score weights sum to 100 and the breakdown table shows the same total; the correct band colour appears for all three ranges.
- [ ] Impact calculator handles an empty basket, huge quantities, removed lines and returns zeros (never `NaN` or `Infinity`).
- [ ] Bottle credit is capped, previewed and always labelled as an estimate confirmed by the shop.
- [ ] No page claims a final price, verified certification, reserved stock or measured environmental savings.
- [ ] Checkout validation, draft restore, fee + deposit + credit maths and the WhatsApp message all match this prompt.
- [ ] Both themes polished; toggle saved across pages; no flash; system preference respected.
- [ ] Images match context, load, have fallbacks and complete credits.
- [ ] Meta, Open Graph, JSON-LD, favicon, README and policy complete.
- [ ] Layout checked at 360px, 768px, 1024px, 1440px; no horizontal scroll; keyboard and reduced motion respected.

## Output
Build in this order: `index.html` → `product.html` → `impact.html` → `checkout.html` → `policy.html` → `README.md`. Write files in full (no TODO placeholders). Finish with a short guide to editing products, score weights, impact factors, delivery fees, bottle deposit/credit and WhatsApp.
