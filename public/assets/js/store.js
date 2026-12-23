/* store.js: basket, bottles to return, checkout draft and saved profile, shared by every page. */
'use strict';
window.EcoStore = (function () {
  const K = CONFIG.storageKeys, subs = [], MODES = ["pouch", "own", "new"], MAX = 99;
  const sizeOf = (p, label) => (p.sizes ? p.sizes.find((s) => s.label === label) || p.sizes[0] : null);
  const keyOf = (l) => l.id + "|" + (l.size || "") + "|" + (l.mode || "");
  function clean(list) {
    if (!Array.isArray(list)) return []; const out = [];
    list.forEach((l) => { const p = l && Eco.byId(l.id), q = Math.min(MAX, Math.floor(Number(l && l.qty))); if (!p || !(q > 0)) return; const s = sizeOf(p, l.size); const x = { id: p.id, size: s ? s.label : "", mode: p.refillable ? (MODES.includes(l.mode) ? l.mode : "pouch") : "", qty: q }; const same = out.find((o) => keyOf(o) === keyOf(x)); if (same) same.qty = Math.min(MAX, same.qty + q); else out.push(x); });
    return out;
  }
  const cleanReturns = (r) => { const o = {}; let left = CONFIG.returns.maxPerOrder; Object.keys(CONFIG.returns.bottleCredit).forEach((s) => { const q = Math.min(left, Math.max(0, Math.floor(Number(r && r[s]) || 0))); o[s] = q; left -= q; }); return o; };
  let basket = clean(UI.store.get(K.basket, [])), returns = cleanReturns(UI.store.get(K.returns, {}));
  const tell = () => subs.forEach((f) => f());
  const save = () => { basket = clean(basket); UI.store.set(K.basket, basket); tell(); };
  addEventListener("storage", (e) => { if (e.key === K.basket) { basket = clean(UI.store.get(K.basket, [])); tell(); } if (e.key === K.returns) { returns = cleanReturns(UI.store.get(K.returns, {})); tell(); } });
  const lines = () => basket.map((l) => { const p = Eco.byId(l.id), s = sizeOf(p, l.size), price = s ? s.price : p.price; return Object.assign({ key: keyOf(l), product: p, price, total: price * l.qty, name: p.name + (s ? ", " + s.label : "") }, l); });
  return {
    keyOf, lines, get basket() { return basket.slice(); }, get returnLog() { return Object.assign({}, returns); },
    addItem(id, o) { basket.push(Object.assign({ id, qty: 1 }, o)); save(); }, setQty(key, q) { const l = basket.find((x) => keyOf(x) === key); if (!l) return; if (q < 1) basket = basket.filter((x) => x !== l); else l.qty = Math.min(MAX, q); save(); },
    removeItem(key) { basket = basket.filter((x) => keyOf(x) !== key); save(); }, setMode(key, mode) { const l = basket.find((x) => keyOf(x) === key); if (l) { l.mode = mode; save(); } }, clear() { basket = []; returns = cleanReturns({}); UI.store.set(K.returns, returns); save(); },
    addReturn(size, d) { returns = cleanReturns(Object.assign({}, returns, { [size]: (returns[size] || 0) + d })); UI.store.set(K.returns, returns); tell(); },
    count: () => basket.reduce((t, l) => t + l.qty, 0), subtotal: () => lines().reduce((t, l) => t + l.total, 0),
    deposit: () => (CONFIG.refill.enabled ? basket.reduce((t, l) => t + (l.mode === "new" ? l.qty * CONFIG.refill.bottleDeposit : 0), 0) : 0),
    delivery(district) { if (!basket.length) return 0; if (this.subtotal() >= CONFIG.delivery.freeAbove) return 0; return district && district !== "Dhaka" ? CONFIG.delivery.outsideDhaka : CONFIG.delivery.insideDhaka; },
    get draft() { return UI.store.get(K.draft, null); }, saveDraft(d) { if (d) UI.store.set(K.draft, d); else UI.store.del(K.draft); }, get profile() { return UI.store.get(K.profile, {}); }, saveProfile(d) { if (d) UI.store.set(K.profile, d); else UI.store.del(K.profile); },
    toast: UI.toast, onChange(f) { subs.push(f); f(); }
  };
})();
/* Shared pieces: product card, basket drawer and the add, quantity and remove buttons. */
window.Shop = (function () {
  const { $, $$, esc, money, icon } = UI;
  const MODE = { pouch: "Refill pouch", own: "Own bottle", new: "New bottle" };
  const stepper = (key, q, label) => '<div class="stepper" role="group" aria-label="Quantity of ' + esc(label) + '"><button type="button" data-qty="-1" data-key="' + esc(key) + '" aria-label="One less">' + icon('minus') + '</button><output>' + q + '</output><button type="button" data-qty="1" data-key="' + esc(key) + '" aria-label="One more">' + icon('plus') + '</button></div>';
  function card(p) {
    const s = Eco.score(p), seg = ["material", "packaging", "endOfLife"].map((k) => '<i style="--p:' + p.marks[k] + '%"></i>').join('');
    return '<article class="good ' + s.key + '"><a href="/product?id=' + p.id + '" tabindex="-1" aria-hidden="true">' + UI.img(p.image, '', 500, 500) + '</a><span class="chipc" title="Shop estimate">' + s.score + '/100</span><div class="in"><h3><a href="/product?id=' + p.id + '">' + esc(p.name) + '</a></h3><div class="seg3" role="img" aria-label="Material ' + p.marks.material + ', packaging ' + p.marks.packaging + ', end of life ' + p.marks.endOfLife + '">' + seg + '</div><p class="muted" style="font-size:.9rem">' + s.band + ' score, an estimate</p><div class="foot"><span class="mono" style="font-weight:600;font-size:1.05rem">' + (p.sizes ? 'from ' : '') + money(p.price) + '</span><button type="button" class="btn btn-ghost btn-sm" data-add="' + p.id + '" aria-label="Add ' + esc(p.name) + ' to basket">Add</button></div></div></article>';
  }
  const line = (l) => '<li>' + UI.img(l.product.image, '', 160, 160) + '<div><strong>' + esc(l.name) + '</strong><p class="muted">' + (l.mode ? MODE[l.mode] + '. ' : '') + 'Score ' + Eco.score(l.product).score + '. About ' + Eco.plastic(l.product.impact.plasticG * l.qty) + ' plastic avoided (estimate).</p><button type="button" class="linkish" data-remove="' + esc(l.key) + '">Remove</button></div><div class="rt"><span class="mono" style="font-weight:600">' + money(l.total) + '</span>' + stepper(l.key, l.qty, l.name) + '</div></li>';
  const again = (fn) => { const a = document.activeElement, d = a && a.dataset, sel = d && d.key && d.qty ? '[data-key="' + CSS.escape(d.key) + '"][data-qty="' + d.qty + '"]' : '', root = a && a.closest('#drawer,main'); fn(); UI.icons(); if (sel && root && !a.isConnected) { const b = $(sel, root); if (b) b.focus({ preventScroll: true }); } };
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-add],[data-qty],[data-remove]'); if (!t) return;
    if (t.dataset.add) { EcoStore.addItem(t.dataset.add); UI.toast(Eco.byId(t.dataset.add).name + ' added'); }
    else if (t.dataset.key) { const l = EcoStore.basket.find((x) => EcoStore.keyOf(x) === t.dataset.key); if (l) EcoStore.setQty(t.dataset.key, l.qty + Number(t.dataset.qty)); }
    else if (t.dataset.remove) EcoStore.removeItem(t.dataset.remove);
  });
  EcoStore.onChange(() => again(() => {
    const c = EcoStore.count(); $$('[data-count-badge]').forEach((b) => { b.textContent = c; b.hidden = !c; });
    const list = EcoStore.lines(), im = Eco.impact(EcoStore.basket);
    $('#drawer-body').innerHTML = list.length ? '<ul class="lines">' + list.map(line).join('') + '</ul>' : '<div class="empty">' + icon('shopping-basket') + '<h3>Your basket is empty</h3><p>Add something from the market and its impact shows up here.</p></div>';
    $('#drawer-foot').innerHTML = list.length ? '<p style="display:flex;justify-content:space-between;margin-bottom:6px"><strong>Subtotal</strong><strong class="mono">' + money(EcoStore.subtotal()) + '</strong></p><p class="hint" style="margin-bottom:14px">About ' + Eco.plastic(im.plasticG) + ' plastic and ' + Eco.co2(im.co2eG) + ' CO₂e avoided (estimate)</p><div class="btn-row"><a class="btn btn-primary" style="flex:1" href="/checkout">Checkout</a><a class="btn btn-ghost" href="/impact">My impact</a></div>' : '<a class="btn btn-primary btn-block" href="/#shop" data-close>Shop the market</a>';
  }));
  return { card, line, stepper, again, MODE };
})();
