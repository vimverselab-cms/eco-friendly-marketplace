/* checkout.js: basket, refill and return choices, delivery and the WhatsApp message. */
'use strict';
(function () {
  const { $, $$, esc, money, icon } = UI, form = $('#order'), R = CONFIG.returns, D = CONFIG.delivery; let done = false;
  $('#district').insertAdjacentHTML('beforeend', UI.DISTRICTS.map((d) => '<option>' + esc(d) + '</option>').join('')); $('#slot').insertAdjacentHTML('beforeend', D.slots.map((s) => '<option>' + s + '</option>').join(''));
  const today = new Date(); $('#date').min = UI.iso(UI.addDays(today, 1)); $('#date').max = UI.iso(UI.addDays(today, D.maxDaysAhead));
  UI.fill(form, EcoStore.profile);
  const draft = EcoStore.draft; if (draft && Object.values(draft).some((x) => typeof x === 'string' && x)) $('#resume').hidden = false;
  $('#resume-yes').addEventListener('click', () => { UI.fill(form, draft); $('#resume').hidden = true; totals(); });
  $('#resume-no').addEventListener('click', () => { EcoStore.saveDraft(null); $('#resume').hidden = true; });
  function math() { const sub = EcoStore.subtotal(), del = EcoStore.delivery($('#district').value), dep = EcoStore.deposit(), b = Eco.bottleCredit(EcoStore.returnLog), credit = Math.min(b.credit, sub + del + dep); return { sub, del, dep, credit, count: b.count, total: sub + del + dep - credit }; }
  function totals() {
    const m = math(), left = Math.max(0, D.freeAbove - m.sub), im = Eco.impact(EcoStore.basket);
    $('#sum').innerHTML = [['Subtotal', money(m.sub)], ['Delivery', m.del ? money(m.del) : 'Free'], ['Bottle deposit', money(m.dep)], ['Return credit (est.)', '−' + money(m.credit)]].map((x) => '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>').join('') + '<div class="sumt"><dt>Total (est.)</dt><dd>' + money(m.total) + '</dd></div>';
    $('#free').innerHTML = '<p class="hint" style="margin-bottom:8px">' + (left ? money(left) + ' more for free delivery' : 'You have free delivery') + '</p><div class="prog"><i style="--p:' + Math.min(100, m.sub / D.freeAbove * 100) + '%"></i></div>';
    $('#sum-impact').textContent = 'About ' + Eco.plastic(im.plasticG) + ' plastic avoided (estimate)'; $$('[data-bar-total]').forEach((x) => { x.textContent = money(m.total); });
  }
  EcoStore.onChange(() => {
    if (done) return; const list = EcoStore.lines(), a = document.activeElement, had = a && (a.dataset.mode ? '[data-mode="' + a.dataset.mode + '"][data-line="' + CSS.escape(a.dataset.line) + '"]' : a.dataset.ret ? '[data-ret="' + a.dataset.ret + '"][data-d="' + a.dataset.d + '"]' : '');
    $('#co-empty').hidden = !!list.length; $('#co-form').hidden = !list.length; const bar = $('.action-bar'); if (bar) bar.hidden = !list.length; if (!list.length) return;
    Shop.again(() => { $('#co-lines').innerHTML = list.map(Shop.line).join(''); });
    const liquids = list.filter((l) => l.product.refillable);
    $('#modes').innerHTML = liquids.length ? liquids.map((l) => '<div class="mode"><strong>' + esc(l.name) + ' × ' + l.qty + '</strong><div class="chips" role="group" aria-label="Bottle for ' + esc(l.name) + '">' + Object.entries(Shop.MODE).map(([k, t]) => '<button type="button" class="chip" data-mode="' + k + '" data-line="' + esc(l.key) + '" aria-pressed="' + (l.mode === k) + '">' + t + (k === 'new' ? ', +' + money(CONFIG.refill.bottleDeposit) : '') + '</button>').join('') + '</div></div>').join('') : '<p class="muted">Nothing in your basket needs a refill choice.</p>';
    const r = EcoStore.returnLog, used = Object.values(r).reduce((x, y) => x + y, 0);
    $('#rets').innerHTML = Object.keys(R.bottleCredit).map((s) => '<div class="ret"><div><strong>' + s[0].toUpperCase() + s.slice(1) + '</strong> <span class="muted">' + R.sizeNote[s] + ', ' + money(R.bottleCredit[s]) + ' each</span></div><div class="stepper" role="group" aria-label="' + s + ' bottles to return"><button type="button" data-ret="' + s + '" data-d="-1" aria-label="One less"' + (r[s] ? '' : ' disabled') + '>' + icon('minus') + '</button><output>' + r[s] + '</output><button type="button" data-ret="' + s + '" data-d="1" aria-label="One more"' + (used < R.maxPerOrder ? '' : ' disabled') + '>' + icon('plus') + '</button></div></div>').join('') + '<p class="hint" style="margin-top:12px">' + esc(R.conditionNote) + ' Up to ' + R.maxPerOrder + ' an order. Estimated credit: <strong>' + money(Eco.bottleCredit(r).credit) + '</strong>, confirmed after the shop checks the bottles.</p>';
    totals(); UI.icons(); if (had) { const b = $(had); if (b && !b.disabled) b.focus(); }
  });
  document.addEventListener('click', (e) => { const m = e.target.closest('[data-mode]'), r = e.target.closest('[data-ret]'); if (m) EcoStore.setMode(m.dataset.line, m.dataset.mode); if (r) EcoStore.addReturn(r.dataset.ret, Number(r.dataset.d)); });
  $('#district').addEventListener('change', totals);
  form.addEventListener('input', () => { const v = UI.values(form); delete v.ack; EcoStore.saveDraft(v); });
  form.addEventListener('submit', (e) => {
    e.preventDefault(); const v = UI.values(form), err = [];
    if (v.name.length < 2) err.push(['name', 'Enter your name']); if (!UI.phoneOk(v.phone)) err.push(['phone', 'Enter an 11 digit mobile number that starts with 01']);
    if (!v.district) err.push(['district', 'Choose a district']); if (v.area.length < 2) err.push(['area', 'Enter your area']); if (v.address.length < 6) err.push(['address', 'Enter the full address']);
    if (!v.date || v.date < $('#date').min || v.date > $('#date').max) err.push(['date', 'Choose a day in the next ' + D.maxDaysAhead + ' days']); if (!v.slot) err.push(['slot', 'Choose a time']); if (!v.ack) err.push(['ack', 'Confirm how bottle credit works']);
    if (!UI.report($('#errors'), err)) return;
    const m = math(), list = EcoStore.lines(), r = EcoStore.returnLog, id = UI.ref(), F = UI.fields, modes = { own: 0, pouch: 0, new: 0 }; list.forEach((l) => { if (l.mode) modes[l.mode] += l.qty; });
    const refill = [['own bottle', modes.own], ['pouch', modes.pouch], ['new bottle', modes.new]].filter((x) => x[1]).map((x) => x[0] + ' × ' + x[1]).join(' · '), back = Object.entries(r).filter((x) => x[1]).map((x) => x[0] + ' × ' + x[1]).join(', ');
    const text = UI.fit((n) => UI.lines('🌿 ECO ORDER — Ref: ' + id, '', F(['👤 Customer', v.name], ['📞', UI.cleanPhone(v.phone)]), F(['📍 Area', v.area + ', ' + v.district], ['Address', v.address], ['Landmark', v.landmark]), '🧺 Items:', list.slice(0, n).map((l) => '   • ' + l.name + ' × ' + l.qty + ' — ' + money(l.total)).join('\n'), n < list.length ? '   +' + (list.length - n) + ' more items' : null, refill ? '♻️ Refill: ' + refill : null, back ? '🔁 Bottles to return: ' + back + ' (est. credit ' + money(m.credit) + ')' : null, '🚚 Delivery: ' + v.district + ' · ' + UI.niceDate(v.date) + ', ' + v.slot + ' · Fee ' + money(m.del), '💰 Subtotal ' + money(m.sub) + ' · Deposit ' + money(m.dep) + ' · Credit (est.) ' + money(m.credit) + ' · Total (est.) ' + money(m.total), v.note ? '📝 Note: ' + v.note : null), list.length);
    if (v.save) EcoStore.saveProfile({ name: v.name, phone: v.phone, district: v.district, area: v.area, address: v.address, landmark: v.landmark, save: true }); else EcoStore.saveProfile(null);
    done = true; const link = UI.send(text, { ref: id, total: m.total });
    UI.success($('#checkout'), { title: 'Your order is ready to send', text: 'Press send in WhatsApp. The shop confirms stock, the delivery charge and your bottle credit.', ref: id, link: link, extra: '<p style="margin-top:20px"><span class="stamp">WAITING FOR<br>THE SHOP</span></p>', actions: '<a class="btn btn-ghost" href="/#shop">Keep shopping</a>' });
    const bar = $('.action-bar'); if (bar) bar.remove(); EcoStore.clear(); EcoStore.saveDraft(null);
  });
})();
