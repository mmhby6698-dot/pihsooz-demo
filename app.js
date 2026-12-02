(() => {
  const fa = new Intl.NumberFormat('fa-IR');
  const dfa = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { day: 'numeric', month: 'long' });
  const dfP = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const full = (d, yr = true) => { const p = Object.fromEntries(dfP.formatToParts(d).map(x => [x.type, x.value])); return `${p.weekday} ${p.day} ${p.month}` + (yr ? ` ${p.year}` : ''); };
  const DAY = 864e5;
  const today = new Date(); today.setHours(12, 0, 0, 0);
  const addDays = (d, n) => new Date(d.getTime() + n * DAY);
  const $ = s => document.querySelector(s);
  $('#todayFa').textContent = full(today);

  // batches: poured N days ago, cure length in days
  const batches = [
    { no: '۰۴۳', name: 'گلاب قمصر', ago: 38, cure: 35, total: 48, taken: 31, price: 235000 },
    { no: '۰۴۱', name: 'کاستیل زیتون', ago: 50, cure: 56, total: 60, taken: 22, price: 185000 },
    { no: '۰۴۲', name: 'شیر بز و جو دوسر', ago: 27, cure: 42, total: 40, taken: 14, price: 210000 },
    { no: '۰۴۴', name: 'زغال فعال و نعناع', ago: 9, cure: 28, total: 36, taken: 5, price: 195000 },
    { no: '۰۴۵', name: 'کاستیل زیتون', ago: 2, cure: 56, total: 60, taken: 0, price: 185000 }
  ];
  const cart = new Map();
  const shelf = $('#shelf');
  batches.forEach((b, i) => {
    const poured = addDays(today, -b.ago), ready = addDays(poured, b.cure);
    const pct = Math.min(100, Math.round(b.ago / b.cure * 100));
    const left = Math.max(0, ready - today) / DAY | 0;
    const isReady = pct >= 100;
    b.ready = ready; b.isReady = isReady;
    const li = document.createElement('li');
    li.className = 'batch';
    li.innerHTML = `<div class="b-top"><span class="b-no">بچ ${b.no}</span><span class="b-name">${b.name}</span><span class="b-dates">قالب‌ریزی ${dfa.format(poured)} · آماده ${dfa.format(ready)}</span></div>
      <div class="meter" role="img" aria-label="${fa.format(pct)} درصد عمل‌آوری"><i style="width:${pct}%"></i><span>${isReady ? 'آماده' : fa.format(left) + ' روز مانده'}</span></div>
      <div class="b-foot"><span class="tag ${isReady ? 'ready' : 'wait'}">${isReady ? 'ارسال همین هفته' : fa.format(pct) + '٪ خشک'}</span><span class="b-left">${fa.format(b.total - b.taken)} قالب مانده</span><button class="bbtn" type="button" data-i="${i}">${isReady ? 'افزودن به سبد' : 'پیش‌خرید'}</button></div>`;
    shelf.append(li);
  });
  shelf.addEventListener('click', e => {
    const btn = e.target.closest('.bbtn'); if (!btn) return;
    const b = batches[+btn.dataset.i];
    if (b.taken >= b.total) return;
    b.taken++;
    const key = 'b' + b.no;
    const cur = cart.get(key) || { label: `صابون ${b.name} (بچ ${b.no})`, when: b.isReady ? 'آماده' : 'آماده از ' + dfa.format(b.ready), price: b.price, q: 0, b };
    cur.q++; cart.set(key, cur);
    btn.closest('.batch').querySelector('.b-left').textContent = fa.format(b.total - b.taken) + ' قالب مانده';
    if (b.taken >= b.total) btn.disabled = true;
    renderCart(); toast(b.isReady ? 'به سبد اضافه شد' : `کنار گذاشته شد؛ ${dfa.format(b.ready)} آماده می‌شود`);
  });

  // burn calculator
  const wax = $('#wax'), grams = $('#grams'), hours = $('#hours');
  function burn() {
    const h = Math.round(+grams.value / 100 * +wax.value);
    const nights = Math.ceil(h / +hours.value);
    $('#gOut').textContent = fa.format(+grams.value) + ' گرم';
    $('#hOut').textContent = fa.format(+hours.value) + ' ساعت';
    $('#burnHours').textContent = fa.format(h);
    $('#burnNights').textContent = fa.format(nights);
    $('#burnEnd').textContent = full(addDays(today, nights - 1), false);
  }
  [wax, grams, hours].forEach(el => el.addEventListener('input', burn)); burn();

  // cart
  const cartEl = $('#cart'), cartBtn = $('.cartbtn');
  function renderCart() {
    let n = 0, sum = 0; const list = $('#cartList'); list.textContent = '';
    cart.forEach((c, k) => {
      n += c.q; sum += c.q * c.price;
      const li = document.createElement('li');
      li.innerHTML = `<span>${fa.format(c.q)} × ${c.label}<br><small>${c.when}</small></span><span>${fa.format(c.q * c.price)}<br><button type="button" data-k="${k}">حذف</button></span>`;
      list.append(li);
    });
    if (!n) list.innerHTML = '<li>هنوز چیزی انتخاب نکرده‌اید. از قفسهٔ عمل‌آوری شروع کنید.</li>';
    $('#cartCount').textContent = fa.format(n);
    $('#cartTotal').textContent = fa.format(sum);
    const msg = 'سلام، سفارش از سایت پیه‌سوز:\n' + [...cart.values()].map(c => `${fa.format(c.q)} × ${c.label} (${c.when})`).join('\n') + `\nجمع: ${fa.format(sum)} تومان`;
    $('#cartSend').href = 'https://wa.me/989120000000?text=' + encodeURIComponent(msg);
  }
  $('#cartList').addEventListener('click', e => {
    const k = e.target.dataset.k; if (!k) return;
    const c = cart.get(k); c.b.taken -= c.q; cart.delete(k);
    const i = batches.indexOf(c.b), row = shelf.children[i];
    row.querySelector('.b-left').textContent = fa.format(c.b.total - c.b.taken) + ' قالب مانده';
    row.querySelector('.bbtn').disabled = false; renderCart();
  });
  const open = v => { cartEl.hidden = !v; cartBtn.setAttribute('aria-expanded', v); if (v) $('#cartClose').focus(); };
  cartBtn.addEventListener('click', () => open(true));
  $('#cartClose').addEventListener('click', () => open(false));
  cartEl.addEventListener('click', e => { if (e.target === cartEl) open(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !cartEl.hidden) { open(false); cartBtn.focus(); } });
  renderCart();

  let tt;
  function toast(t) {
    let el = $('.toast'); if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.append(el); }
    el.textContent = t; el.hidden = false; clearTimeout(tt); tt = setTimeout(() => el.hidden = true, 2600);
  }
})();
