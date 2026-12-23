/* eco.js: the only place where scores, impact and bottle credit are calculated. */
'use strict';
window.Eco = (function () {
  const ROWS = [["material", "Material"], ["packaging", "Packaging"], ["refillability", "Refill and reuse"], ["transport", "Transport"], ["endOfLife", "End of life"]];
  const n = (v) => (Number.isFinite(+v) ? +v : 0), whole = (v) => Math.max(0, Math.floor(n(v)));
  const byId = (id) => PRODUCTS.find((p) => p.id === id) || null;
  function band(v) {
    if (v === null) return { score: null, band: null, key: "" };
    const s = Math.round(Math.min(100, Math.max(0, n(v))));
    return s >= 75 ? { score: s, band: "Strong", key: "strong" } : s >= 55 ? { score: s, band: "Fair", key: "fair" } : { score: s, band: "Weak", key: "weak" };
  }
  const total = (p) => ROWS.reduce((t, r) => t + n(p.score[r[0]]) * Math.min(100, Math.max(0, n(p.marks[r[0]]))) / 100, 0);
  function bottleCredit(returns) {
    let left = CONFIG.returns.maxPerOrder, count = 0, credit = 0;
    /* The best-paid sizes count first when a visitor goes over the limit. */
    Object.entries(CONFIG.returns.bottleCredit).sort((a, b) => b[1] - a[1]).forEach(([size, value]) => { const q = Math.min(left, whole((returns || {})[size])); left -= q; count += q; credit += q * value; });
    return { count, credit };
  }
  return {
    ROWS, byId, band, bottleCredit,
    score: (p) => band(p && p.score && p.marks ? total(p) : null),
    rows: (p) => ROWS.map((r) => ({ key: r[0], label: r[1], weight: p.score[r[0]], mark: p.marks[r[0]], points: p.score[r[0]] * p.marks[r[0]] / 100 })),
    impact(items, returns) {
      const o = { plasticG: 0, co2eG: 0, refills: 0 };
      (items || []).forEach((l) => { const p = byId(l.id), q = whole(l.qty); if (!p) return; o.plasticG += p.impact.plasticG * q; o.co2eG += p.impact.co2eG * q; o.refills += p.impact.refills * q; });
      const b = bottleCredit(returns); return Object.assign(o, { bottlesReturned: b.count, credit: b.credit });
    },
    plastic: (g) => (n(g) < 1000 ? Math.round(n(g)) + " g" : (n(g) / 1000).toFixed(1) + " kg"), co2: (g) => (n(g) / 1000).toFixed(1) + " kg",
    dial: (s, note) => '<div class="dial ' + s.key + '" style="--v:' + (s.score || 0) + '" role="img" aria-label="Eco-score ' + s.score + ' out of 100, ' + s.band + '"><svg viewBox="0 0 100 100"><circle class="bg" cx="50" cy="50" r="42"/><circle class="fg" cx="50" cy="50" r="42"/></svg><div aria-hidden="true"><b>' + s.score + '</b><span>' + (note || s.band) + '</span></div></div>'
  };
})();
