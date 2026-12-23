/* app.js: landing page. */
'use strict';
(function () {
  const { $, $$, esc, money, icon } = UI;
  /* ---------- hero ledger: a sample basket the visitor can change ---------- */
  const sample = { "jute-bag": 1, "dish-refill": 2, "steel-bottle": 1, "shampoo-bar": 1 };
  function ledger() {
    const items = Object.entries(sample).map(([id, qty]) => ({ id, qty })), im = Eco.impact(items), had = document.activeElement && document.activeElement.dataset.ledger;
    $('#ledger-rows').innerHTML = items.map((l) => { const p = Eco.byId(l.id); return '<div><p><strong>' + esc(p.name) + '</strong><span class="mono">score ' + Eco.score(p).score + '/100</span></p><div class="stepper"><button type="button" data-ledger="' + l.id + '|-1" aria-label="Less ' + esc(p.name) + '"' + (l.qty ? '' : ' disabled') + '>' + icon('minus') + '</button><output>' + l.qty + '</output><button type="button" data-ledger="' + l.id + '|1" aria-label="More ' + esc(p.name) + '">' + icon('plus') + '</button></div></div>'; }).join('');
    $('#ledger-tot').innerHTML = [['Plastic avoided', Eco.plastic(im.plasticG)], ['CO₂e avoided', Eco.co2(im.co2eG)], ['Refills', im.refills]].map((x) => '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>').join('');
    UI.icons(); if (had) { const b = $('[data-ledger="' + had + '"]'); if (b) b.focus(); }
  }
  ledger();
  /* ---------- finder ---------- */
  $('#questions').innerHTML = QUESTIONS.map((q) => '<fieldset><legend>' + q.label + '</legend><div class="chips">' + q.options.map((o, i) => '<label class="chip opt"><input type="radio" name="q-' + q.id + '" value="' + o.id + '"' + (i ? '' : ' checked') + '>' + esc(o.label) + '</label>').join('') + '</div></fieldset>').join('');
  function guess() {
    const pick = (id) => { const q = QUESTIONS.find((x) => x.id === id); return q.options.find((o) => o.id === $('input[name="q-' + id + '"]:checked').value); };
    const cat = pick('category').id, a = pick('material'), b = pick('packaging'), c = pick('refill'), w = cat === 'refill' ? LIQUID : GOODS;
    const s = Eco.score({ score: w, marks: { material: a.weight, packaging: b.weight, refillability: c.weight, transport: 60, endOfLife: a.id === 'plastic' ? 15 : a.id === 'durable' ? 75 : 85 } });
    const low = [['its material', a.weight], ['its packaging', b.weight], ['single use', c.weight]].sort((x, y) => x[1] - y[1])[0];
    const best = PRODUCTS.filter((p) => p.category === cat).sort((x, y) => Eco.score(y).score - Eco.score(x).score).slice(0, 3);
    $('#finder-result').innerHTML = Eco.dial(s) + '<p>' + (low[1] < 60 ? 'The score is held back most by ' + low[0] + '.' : 'Nothing holds this one back. Use it until it wears out.') + '</p><div><p style="font-weight:600;margin-bottom:6px">Better scored in our shop</p>' + best.map((p) => '<a href="/product?id=' + p.id + '"><span>' + esc(p.name) + '</span><span class="mono">' + Eco.score(p).score + '</span></a>').join('') + '</div><p style="font-size:.9rem">A guide, not a certificate.</p>';
  }
  $('#questions').addEventListener('change', guess); guess();
  $('#cats').innerHTML = CATEGORIES.map((c) => '<button type="button" data-cat-go="' + c.id + '">' + icon(c.icon) + '<strong>' + esc(c.name) + '</strong><span class="mono">' + PRODUCTS.filter((p) => p.category === c.id).length + '</span><p>' + esc(c.blurb) + '</p></button>').join('');
  $('#swaps').innerHTML = SWAPS.map((s) => { const p = Eco.byId(s.toId); return '<article class="swap"><p class="from">' + esc(s.fromName) + '</p><div class="to">' + UI.img(p.image, p.name, 180, 180) + '<div><h3>' + esc(p.name) + '</h3><p class="mono">−' + Eco.plastic(p.impact.plasticG) + ' plastic<br>−' + Eco.co2(p.impact.co2eG) + ' CO₂e</p></div></div><p class="muted">' + esc(s.note) + ' (estimate)</p><button type="button" class="btn btn-ghost btn-sm" data-add="' + p.id + '">Make the swap, ' + money(p.price) + '</button></article>'; }).join('');
  /* ---------- shop ---------- */
  const f = { q: UI.param('q'), cat: CATEGORIES.some((c) => c.id === UI.param('cat')) ? UI.param('cat') : '', band: UI.param('band'), sort: UI.param('sort') || 'score' }; let shown = 8;
  $('#cat-chips').innerHTML = '<button type="button" class="chip" data-cat="">All</button>' + CATEGORIES.map((c) => '<button type="button" class="chip" data-cat="' + c.id + '">' + esc(c.name) + '</button>').join('');
  ['band', 'sort'].forEach((k) => { if (Array.from($('#s-' + k).options).some((o) => o.value === f[k])) $('#s-' + k).value = f[k]; else f[k] = $('#s-' + k).value; }); $('#s-q').value = f.q;
  const inBand = (s) => !f.band || (f.band === 'high' ? s >= 70 : f.band === 'mid' ? s >= 50 && s < 70 : s < 50);
  function shop(sync) {
    const q = f.q.toLowerCase(), list = PRODUCTS.filter((p) => (!f.cat || p.category === f.cat) && inBand(Eco.score(p).score) && (!q || (p.name + ' ' + p.summary + ' ' + p.tags.join(' ') + ' ' + p.material).toLowerCase().includes(q)));
    list.sort({ score: (a, b) => Eco.score(b).score - Eco.score(a).score, low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, new: (a, b) => b.added - a.added }[f.sort]);
    $('#goods').innerHTML = list.slice(0, shown).map(Shop.card).join(''); $('#goods-none').hidden = !!list.length;
    $('#goods-count').textContent = list.length + (list.length === 1 ? ' product' : ' products'); $('#more').hidden = list.length <= shown;
    $('#q-chip').hidden = !f.q; $('#q-chip span').textContent = f.q; $$('[data-cat]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === f.cat)));
    if (sync) { const p = new URLSearchParams(); ['q', 'cat', 'band'].forEach((k) => f[k] && p.set(k, f[k])); if (f.sort !== 'score') p.set('sort', f.sort); history.replaceState(null, '', location.pathname + (p.size ? '?' + p : '') + location.hash); }
    UI.icons();
  }
  const set = (k, v) => { f[k] = v; shown = 8; shop(true); };
  $('#s-q').addEventListener('input', (e) => set('q', e.target.value.trim())); $('#s-band').addEventListener('change', (e) => set('band', e.target.value)); $('#s-sort').addEventListener('change', (e) => set('sort', e.target.value));
  $('#more').addEventListener('click', () => { shown += 8; shop(false); });
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-cat],[data-cat-go],[data-reset],#q-chip,[data-ledger],#ledger-add'); if (!t) return;
    if (t.dataset.cat !== undefined) set('cat', t.dataset.cat);
    else if (t.dataset.catGo) { set('cat', t.dataset.catGo); $('#shop').scrollIntoView({ behavior: UI.reduced() ? 'auto' : 'smooth' }); }
    else if (t.id === 'q-chip') { $('#s-q').value = ''; set('q', ''); $('#s-q').focus(); }
    else if (t.dataset.ledger) { const v = t.dataset.ledger.split('|'); sample[v[0]] = UI.clamp(sample[v[0]] + Number(v[1]), 0, 20); ledger(); }
    else if (t.id === 'ledger-add') { Object.entries(sample).forEach(([id, qty]) => qty && EcoStore.addItem(id, { qty })); UI.toast('Sample basket added'); UI.open('drawer'); }
    else { f.q = f.cat = f.band = ''; $('#s-q').value = ''; $('#s-band').value = ''; shop(true); }
  });
  shop(false);
  const c = CONFIG.returns.bottleCredit; $('#credit').innerHTML = Object.keys(c).map((k) => '<span>' + k[0].toUpperCase() + k.slice(1) + ' bottle, ' + CONFIG.returns.sizeNote[k] + ': <strong class="mono">' + money(c[k]) + '</strong></span>').join('') + '<span class="muted">Up to ' + CONFIG.returns.maxPerOrder + ' bottles an order. The shop confirms credit after a check.</span>';
  const t = CONFIG.totals; [['bottles', 0], ['litres', 0], ['plasticKg', 1], ['co2eKg', 1]].forEach(([k, dp]) => { const e = $('[data-total="' + k + '"]'); e.dataset.count = t[k]; e.dataset.dp = dp; e.textContent = t[k].toLocaleString('en-IN'); });
})();
