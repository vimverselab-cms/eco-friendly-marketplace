/* config.js: the only file you need to edit for business settings. */
'use strict';
const CONFIG = {
  brandName: "Shobuj Khata",
  tagline: "Everyday goods, honestly scored.",
  refPrefix: "EC",
  whatsappNumber: "8801817807594",        // international format, no + or spaces
  whatsappHello: "Assalamu alaikum, I have a question about refills",
  currency: "৳",
  contact: { phone: "01817807594", email: "hello@shobujkhata.example", address: "Shop 12, Ring Road, Mohammadpur, Dhaka 1207", hours: "Sat–Thu, 10:00–20:00" },
  delivery: { insideDhaka: 60, outsideDhaka: 120, freeAbove: 2500, maxDaysAhead: 14, slots: ["10:00–12:00", "14:00–18:00", "18:00–21:00"] },
  refill: { enabled: true, bottleDeposit: 100, minLitres: 1 },
  returns: { bottleCredit: { small: 20, medium: 30, large: 40 }, sizeNote: { small: "up to 500 ml", medium: "500 ml to 1 L", large: "over 1 L" }, maxPerOrder: 6, conditionNote: "Clean, uncracked bottles with the cap on." },
  /* Basis for the friendly comparisons: one 500 ml plastic bottle weighs about 28 g, a small petrol car emits about 170 g of CO2e per km. */
  impactFactors: { plasticPerBottleG: 28, carCo2ePerKmG: 170 },
  /* Shop totals for the counter band. Update by hand. */
  totals: { bottles: 4820, litres: 6350, plasticKg: 312.5, co2eKg: 874.2 },
  storageKeys: { basket: "ec.basket.v1", draft: "ec.draft.v1", returns: "ec.returns.v1", profile: "ec.profile.v1", recent: "ec.recent.v1", history: "ec.history.v1", tip: "ec.tip.v1", theme: "ec.theme.v1" }
};
