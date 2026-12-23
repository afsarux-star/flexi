/* =========================================================
   FlexiNex — site interactions (shared by every page)
   ========================================================= */
(() => {
'use strict';
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FX = window.FX || { products: [], projects: [], industries: [] };
const CFG = Object.assign({ contactEndpoint: '/api/contact', email: 'sales@flexinextechnologies.com' }, window.FX_CONFIG || {});
const ICON = {
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M20 6 9 17l-5-5"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M7 17 17 7M8 7h9v9"/></svg>',
  right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
};
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- smooth scroll ---------- */
let lenis = null;
if (window.Lenis && !reduce) {
  lenis = new window.Lenis({ duration: 1.15, easing: t => 1 - Math.pow(1 - t, 4), smoothWheel: true });
  const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf);
}
const scrollToY = (y) => lenis ? lenis.scrollTo(y, { duration: 1.2 }) : scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const id = a.getAttribute('href'); if (id.length < 2) return;
  const t = document.getElementById(id.slice(1)); if (!t) return;
  e.preventDefault(); closeDrawer();
  scrollToY(t.getBoundingClientRect().top + scrollY - 90);
});

/* ---------- page transitions ---------- */
const veil = $('.veil');
function revealPage() {
  if (!veil) return;
  veil.classList.remove('in', 'start'); requestAnimationFrame(() => veil.classList.add('out'));
  if (window.FXT) window.FXT.reveal();
}
addEventListener('pageshow', e => { if (e.persisted) revealPage(); });
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]'); if (!a || !veil || reduce) return;
  const href = a.getAttribute('href');
  if (a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin) return;
  if (url.pathname === location.pathname && url.hash) return;
  e.preventDefault();
  if (window.FXT) { veil.classList.remove('out'); window.FXT.cover(() => { location.href = a.href; }); return; }
  veil.classList.remove('out'); veil.classList.add('start');
  requestAnimationFrame(() => { veil.classList.remove('start'); veil.classList.add('in'); });
  setTimeout(() => { location.href = a.href; }, 620);
});

/* ---------- nav ---------- */
const nav = $('.nav'), prog = $('.progress');
let lastY = scrollY;
function onScroll() {
  const y = scrollY;
  nav && nav.classList.toggle('solid', y > 20);
  if (nav && !document.body.classList.contains('drawer-open')) nav.classList.toggle('hide', y > 500 && y > lastY + 4);
  if (y < lastY - 4) nav && nav.classList.remove('hide');
  lastY = y;
  if (prog) { const h = document.documentElement.scrollHeight - innerHeight; prog.style.transform = `scaleX(${h > 0 ? y / h : 0})`; }
}
addEventListener('scroll', onScroll, { passive: true }); onScroll();
const burger = $('.burger');
function closeDrawer() { document.body.classList.remove('drawer-open'); burger && burger.setAttribute('aria-expanded', 'false'); lenis && lenis.start(); }
burger && burger.addEventListener('click', () => {
  const open = document.body.classList.toggle('drawer-open');
  burger.setAttribute('aria-expanded', String(open));
  if (lenis) open ? lenis.stop() : lenis.start();
  $$('.drawer a.big').forEach((a, i) => a.style.transitionDelay = open ? (.15 + i * .05) + 's' : '0s');
});
addEventListener('keydown', e => { if (e.key === 'Escape') { closeDrawer(); closeModal(); } });

/* ---------- text split + entrance ---------- */
$$('.split').forEach(el => {
  const ac = el.dataset.accentFrom ? +el.dataset.accentFrom : 1e9;
  el.innerHTML = el.textContent.trim().split(/\s+/).map((w, i) => `<span class="w${i >= ac ? ' ac' : ''}" style="transition-delay:${.25 + i * .08}s">${esc(w)}</span>`).join(' ');
});
addEventListener('load', () => {
  revealPage();
  setTimeout(() => { $$('.split').forEach(s => s.classList.add('go')); $$('[data-enter]').forEach(s => s.classList.add('go')); }, reduce ? 0 : 450);
});
// in case load already fired
if (document.readyState === 'complete') dispatchEvent(new Event('load'));

/* ---------- reveal on scroll ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -50px 0px' });
$$('.r,.r-clip,.flow').forEach(el => {
  const sib = [...el.parentElement.children].filter(c => c.classList.contains('r'));
  if (el.classList.contains('r')) el.style.transitionDelay = (Math.max(0, sib.indexOf(el)) % 4) * 90 + 'ms';
  io.observe(el);
});

/* ---------- magnetic buttons + spotlight cards ---------- */
if (matchMedia('(pointer:fine)').matches && !reduce) {
  $$('.btn').forEach(b => {
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .12}px,${(e.clientY - r.top - r.height / 2) * .2}px)`; });
    b.addEventListener('pointerleave', () => { b.style.transition = 'transform .6s cubic-bezier(.22,.8,.24,1)'; b.style.transform = ''; setTimeout(() => b.style.transition = '', 600); });
  });
}
$$('.card.spot').forEach(c => c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); c.style.setProperty('--x', e.clientX - r.left + 'px'); c.style.setProperty('--y', e.clientY - r.top + 'px'); }));

/* ---------- custom cursor: turned off (client prefers the default pointer). Set to true to bring it back. ---------- */
const CUSTOM_CURSOR = false;
if (CUSTOM_CURSOR && matchMedia("(pointer:fine)").matches && !reduce) {
  const root = document.documentElement, body = document.body;
  const dot = document.createElement('div'); dot.className = 'cur-dot';
  const ring = document.createElement('div'); ring.className = 'cur-ring'; ring.innerHTML = '<span></span>';
  body.append(dot, ring); root.classList.add('cur-ready');
  const label = ring.firstChild;
  let mx = -100, my = -100, rx = -100, ry = -100;
  const HOVER = 'a,button,[role="button"],label[for],.need,.conn-item,.fchip,.ptab,summary';
  const DARK = '.dark,.on-dark,.hero-card,.ph,.cta-card,.hs,.mega-feat,.result,.pc,.step:hover,.veil';
  const LABEL = (el) => el.closest('[data-cursor]')?.dataset.cursor
    || (el.closest('.pc[data-project],button.pc') ? 'View' : '')
    || (el.closest('.net,[data-network]') ? 'Drag' : '')
    || (el.closest('.mega-list a,.prow .btn,.ind,.card[href],a.card') ? 'Open' : '');
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    mx = e.clientX; my = e.clientY; body.classList.add('cur-on');
    const t = e.target;
    const txt = t.closest('input,textarea,select,[contenteditable]');
    const lb = txt ? '' : LABEL(t);
    body.classList.toggle('cur-text', !!txt);
    body.classList.toggle('cur-label', !!lb);
    body.classList.toggle('cur-hover', !lb && !txt && !!t.closest(HOVER));
    body.classList.toggle('cur-dark', !!t.closest(DARK));
    if (lb && label.textContent !== lb) label.textContent = lb;
  }, { passive: true });
  document.addEventListener('pointerleave', () => body.classList.remove('cur-on'));
  addEventListener('blur', () => body.classList.remove('cur-on'));
  addEventListener('pointerdown', () => body.classList.add('cur-down'));
  addEventListener('pointerup', () => body.classList.remove('cur-down'));
  (function tick() {
    rx += (mx - rx) * .17; ry += (my - ry) * .17;
    dot.style.transform = `translate3d(${mx}px,${my}px,0)` + (body.classList.contains('cur-hover') || body.classList.contains('cur-label') ? ' scale(0)' : '');
    ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
    requestAnimationFrame(tick);
  })();
}

/* ---------- toast ---------- */
const toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl);
let toastT; function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('show'), 3200); }

/* =========================================================
   HOME — hero laptop reveal + live dashboard
   ========================================================= */
const heroWrap = $('#heroWrap');
if (heroWrap) {
  const copy = $('#heroCopy'), laptop = $('#laptop'), screen = $('#screen'), inner = $('#screenIn');
  const fit = () => { const s = screen.clientWidth / 1440; inner.style.transform = `scale(${s})`; screen.style.height = 880 * s + 'px'; };
  new ResizeObserver(fit).observe(screen); fit();
  const d = new Date();
  $('#macDate').textContent = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  $('#macTime').textContent = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

  let played = false;
  const hero = () => {
    if (innerWidth <= 860) return;
    const max = heroWrap.offsetHeight - innerHeight;
    const p = Math.min(1, Math.max(0, scrollY / max)), e = 1 - Math.pow(1 - p, 3);
    copy.style.transform = `translateY(${-e * 130}px)`;
    copy.style.opacity = 1 - Math.min(1, p * 1.9);
    laptop.style.transform = `translate(-50%,${70 - e * 72}%) scale(${.92 + e * .1})`;
    if (p > .2 && !played) { played = true; playDash(); }
  };
  addEventListener('scroll', hero, { passive: true }); hero();
  setTimeout(() => { if (!played) { played = true; playDash(); } }, 2200);

  const VIEWS = [
    { tab: 'Business Dashboard', k: [['Revenue (YTD)', 4.82, '₹', ' Cr', 'vs target 92%'], ['Gross Margin', 31.4, '', '%', '+2.1 pts', 'ink'], ['Receivables', 86.2, '₹', ' L', '42 invoices'], ['Overdue', 12.7, '₹', ' L', '9 customers', 'neg'], ['Inventory Value', 2.41, '₹', ' Cr', '3 warehouses'], ['Payroll (Nov)', 38.6, '₹', ' L', '486 employees', 'ink']], bars: [['Chennai — Ambattur', 78], ['Sriperumbudur', 64], ['Coimbatore', 51], ['Bengaluru', 36]], bt: 'Stock by warehouse' },
    { tab: 'Sales Orders', k: [['Orders (Month)', 148, '', '', '+12 this week'], ['Order Value', 62.4, '₹', ' L', 'avg ₹42k', 'ink'], ['Dispatched', 91, '', '%', '135 orders'], ['Pending', 13, '', '', '4 overdue', 'neg'], ['Quotes Open', 37, '', '', '₹1.1 Cr'], ['Win Rate', 34.5, '', '%', 'last 90 days', 'ink']], bars: [['South region', 82], ['West region', 58], ['North region', 44], ['Exports', 22]], bt: 'Sales by region' },
    { tab: 'Payroll', k: [['Headcount', 486, '', '', '12 joined'], ['Present Today', 452, '', '', '93%', 'ink'], ['On Leave', 18, '', '', '6 pending'], ['Late Marks', 9, '', '', 'this week', 'neg'], ['Payroll (Nov)', 38.6, '₹', ' L', 'posted to GL'], ['PF / ESI', 4.1, '₹', ' L', 'due 15th', 'ink']], bars: [['Production', 96], ['Stores & Logistics', 91], ['Sales — Field', 84], ['Admin & Accounts', 100]], bt: 'Attendance by department' }
  ];
  let vi = 0, vt;
  function renderView(i, animate) {
    const v = VIEWS[i];
    $$('.d-tabs span').forEach(s => s.classList.toggle('on', s.dataset.v == i));
    $$('.d-k[data-k]').forEach((el, j) => {
      const [lb, val, pre, suf, sub, cls] = v.k[j];
      el.querySelector('small').textContent = lb; el.querySelector('.sub').textContent = sub;
      const vEl = el.querySelector('.v'); vEl.className = 'v ' + (cls || '');
      count(vEl, val, pre, suf, animate ? 1300 : 0);
    });
    $('#dBarsT').textContent = v.bt;
    $('#dBars').innerHTML = v.bars.map(b => `<div class="d-hb"><div><span>${b[0]}</span><span>${b[1]}%</span></div><span class="t"><i style="width:0"></i></span></div>`).join('');
    requestAnimationFrame(() => requestAnimationFrame(() => $$('#dBars i').forEach((el, j) => el.style.width = v.bars[j][1] + '%')));
  }
  function count(el, to, pre, suf, dur) {
    const dec = (String(to).split('.')[1] || '').length, st = performance.now();
    if (!dur) { el.textContent = pre + to.toFixed(dec) + suf; return; }
    (function f(n) { const k = Math.min(1, (n - st) / dur), v = to * (1 - Math.pow(1 - k, 3)); el.textContent = pre + v.toFixed(dec) + suf; if (k < 1) requestAnimationFrame(f); })(st);
  }
  function playDash() {
    renderView(0, true);
    $$('.d-line').forEach(p => { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; p.getBoundingClientRect(); p.style.transition = 'stroke-dashoffset 2.2s cubic-bezier(.22,.8,.24,1)'; p.style.strokeDashoffset = 0; });
    vt = setInterval(() => { vi = (vi + 1) % VIEWS.length; renderView(vi, true); }, 5200);
  }
  $$('.d-tabs span[data-v]').forEach(s => s.addEventListener('click', () => { clearInterval(vt); vi = +s.dataset.v; renderView(vi, true); }));
}

/* ---------- statement word light-up ---------- */
$$('.statement[data-words]').forEach(st => {
  st.innerHTML = st.textContent.trim().split(/\s+/).map(w => `<span class="wd">${esc(w)}</span>`).join(' ');
  const ws = $$('.wd', st);
  const f = () => { const r = st.getBoundingClientRect(); const p = Math.min(1, Math.max(0, (innerHeight * .85 - r.top) / (r.height + innerHeight * .3))); const n = Math.round(p * ws.length); ws.forEach((w, i) => w.classList.toggle('lit', i < n)); };
  addEventListener('scroll', f, { passive: true }); f();
});

/* ---------- counters ---------- */
$$('[data-count]').forEach(el => {
  const to = +el.dataset.count; el.textContent = '0';
  new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); const st = performance.now();
    (function f(n) { const k = Math.min(1, (n - st) / 1400); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); })(st); }, { threshold: .6 }).observe(el);
});

/* ---------- connected platform list <-> 3D network ---------- */
const connItems = $$('.conn-item');
function selectConn(i, emit) {
  connItems.forEach((c, k) => { c.classList.toggle('on', k === i); c.setAttribute('aria-expanded', String(k === i)); });
  if (emit) document.dispatchEvent(new CustomEvent('conn:select', { detail: { index: i } }));
}
connItems.forEach((c, i) => {
  c.addEventListener('click', () => { selectConn(i, true); clearInterval(connT); });
  c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); c.click(); } });
});
document.addEventListener('net:select', e => { selectConn(e.detail.index, false); clearInterval(connT); });
let connT; if (connItems.length) { selectConn(0, true); connT = setInterval(() => { const cur = connItems.findIndex(c => c.classList.contains('on')); selectConn((cur + 1) % connItems.length, true); }, 4500); }

/* ---------- connected platform: flat flow diagram ---------- */
const flowEl = $('[data-flow]');
if (flowEl) {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = $('.f-lines', flowEl), cards = $$('.f-card', flowEl), hub = $('.f-hub', flowEl);
  const names = cards.map(c => $('b', c).textContent);
  const FLOWS = [[1, 0, 'Payroll posted to ledger'], [2, 0, 'Quotation → sales order'], [3, 0, 'Depreciation posted to books'], [0, 2, 'Invoice status → customer view'],
    [0, 3, 'Purchase → asset register'], [1, 3, 'Laptop issued to new joiner'], [0, 1, 'Expense claim approved'], [3, 1, 'Asset returned on exit']];
  let paths = [], flows = [], active = 0;
  function draw() {
    const R = flowEl.getBoundingClientRect(), hb = hub.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${R.width} ${R.height}`);
    svg.innerHTML = '<defs><linearGradient id="fgrad" x1="0" x2="1"><stop offset="0" stop-color="#4f46e5"/><stop offset="1" stop-color="#dc143c"/></linearGradient></defs>';
    const hx = hb.left - R.left + hb.width / 2, hy = hb.top - R.top + hb.height / 2;
    paths = []; flows = [];
    cards.forEach((c, i) => {
      const b = c.getBoundingClientRect();
      const left = i % 2 === 0, top = i < 2;
      const sx = b.left - R.left + b.width / 2, sy = top ? b.bottom - R.top : b.top - R.top;
      const ex = left ? hb.left - R.left : hb.right - R.left, ey = hy + (top ? -14 : 14);
      const d = `M${sx},${sy} C${sx},${ey} ${sx + (ex - sx) * .35},${ey} ${ex},${ey}`;
      const base = document.createElementNS(NS, 'path'); base.setAttribute('d', d); base.setAttribute('class', 'base'); svg.appendChild(base);
      const fl = document.createElementNS(NS, 'path'); fl.setAttribute('d', d); fl.setAttribute('class', 'flow' + (i === active ? ' on' : '')); svg.appendChild(fl);
      paths.push(base); flows.push(fl);
    });
  }
  new ResizeObserver(draw).observe(flowEl); draw();

  // live-sync row below the diagram
  const feed = document.createElement('div'); feed.className = 'net-feed';
  feed.innerHTML = '<span class="nf-h"><i></i>Live sync</span><div class="nf-row"><span class="nf-wait">Waiting for the next update…</span></div>';
  flowEl.after(feed);
  const row = $('.nf-row', feed);
  function log(f) {
    const it = document.createElement('div'); it.className = 'nf-item'; it.innerHTML = '<b></b><span></span><em></em>';
    $('b', it).textContent = `${names[f[0]]} → ${names[f[1]]}`; $('span', it).textContent = f[2];
    $('em', it).textContent = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    [...row.children].forEach(c => { c.classList.add('out'); setTimeout(() => c.remove(), 450); });
    row.appendChild(it);
  }
  const flash = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

  function send(f) {
    const [from, to, cap] = f, A = paths[from], B = paths[to]; if (!A || !B) return;
    const g = document.createElementNS(NS, 'g');
    g.innerHTML = '<circle class="pk-glow" r="14"/><circle class="pk" r="6"/><circle class="pk-core" r="2.4"/>';
    svg.appendChild(g);
    const chip = document.createElement('span'); chip.className = 'f-chip'; chip.textContent = cap; flowEl.appendChild(chip);
    const LA = A.getTotalLength(), LB = B.getTotalLength(), st = performance.now(), dur = reduce ? 0 : 2600;
    let midDone = false;
    (function step(now) {
      const k = dur ? Math.min(1, (now - st) / dur) : 1, e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const pt = e < .5 ? A.getPointAtLength(LA * (1 - e / .5)) : B.getPointAtLength(LB * ((e - .5) / .5));
      g.setAttribute('transform', `translate(${pt.x},${pt.y})`);
      chip.style.transform = `translate(-50%,-50%) translate(${pt.x}px,${pt.y - 26}px)`;
      chip.style.opacity = k < .08 ? k / .08 : k > .9 ? (1 - k) / .1 : 1;
      if (!midDone && e >= .5) { midDone = true; flash(hub, 'hit'); }
      if (k < 1) requestAnimationFrame(step);
      else { g.remove(); chip.remove(); const c = cards[to]; flash(c, 'hit'); $('em', c).textContent = 'Synced just now'; setTimeout(() => $('em', c).textContent = 'In sync', 2600); log(f); }
    })(st);
    flash(cards[from], 'hit');
  }
  function setFlow(i, emit) {
    active = i; cards.forEach((c, k) => c.classList.toggle('on', k === i)); flows.forEach((f, k) => f.classList.toggle('on', k === i));
    if (emit) flowEl.dispatchEvent(new CustomEvent('net:select', { bubbles: true, detail: { index: i } }));
  }
  cards.forEach((c, i) => c.addEventListener('click', () => { setFlow(i, true); const mine = FLOWS.filter(f => f[0] === i || f[1] === i); send(mine[Math.floor(Math.random() * mine.length)]); }));
  document.addEventListener('conn:select', e => setFlow(e.detail.index, false));
  setFlow(0, false);
  let fi = 0, vis = false;
  new IntersectionObserver(([en]) => vis = en.isIntersecting).observe(flowEl);
  setInterval(() => {
    if (!vis || document.hidden) return;
    const pref = FLOWS.filter(f => f[0] === active || f[1] === active);
    const pool = Math.random() < .6 && pref.length ? pref : FLOWS;
    send(pool[(fi++) % pool.length]);
  }, reduce ? 6000 : 2800);
}

/* ---------- product tabs (home) ---------- */
const ptabs = $('#ptabs');
if (ptabs && FX.products.length) {
  const pcopy = $('#pcopy'), mini = $('#pmini'), pill = document.createElement('span'); pill.className = 'pill'; ptabs.appendChild(pill);
  FX.products.forEach((p, i) => { const b = document.createElement('button'); b.className = 'ptab'; b.type = 'button'; b.textContent = p.short; b.setAttribute('role', 'tab'); b.onclick = () => setP(i, true); ptabs.appendChild(b); });
  const btns = $$('.ptab', ptabs);
  let pi = 0, pt;
  function setP(i, user) {
    pi = i; const p = FX.products[i];
    btns.forEach((b, j) => { b.classList.toggle('on', j === i); b.setAttribute('aria-selected', String(j === i)); });
    pill.style.left = btns[i].offsetLeft + 'px'; pill.style.width = btns[i].offsetWidth + 'px';
    pcopy.innerHTML = `<span class="eyebrow">${String(i + 1).padStart(2, '0')} — ${esc(p.short)}</span><h3>${esc(p.name)}</h3><p>${esc(p.intro)}</p>
      <ul class="flist">${p.features.slice(0, 6).map(f => `<li>${ICON.check}${esc(f[0])}</li>`).join('')}</ul>
      <div class="btns"><a href="${p.url}" class="btn sm ink"><span class="l">Explore ${esc(p.short)}</span><span class="a">${ICON.arrow}</span></a><a href="contact.html?modules=${p.slug}" class="tlink">Book a demo ${ICON.right}</a></div>`;
    mini.classList.add('swap');
    setTimeout(() => { mini.innerHTML = miniHTML(p.mini); mini.classList.remove('swap'); }, 220);
    clearTimeout(pt); if (!user) pt = setTimeout(() => setP((pi + 1) % FX.products.length), 7000);
  }
  addEventListener('resize', () => { pill.style.left = btns[pi].offsetLeft + 'px'; pill.style.width = btns[pi].offsetWidth + 'px'; });
  setTimeout(() => setP(0), 50);
}
function miniHTML(m) {
  return `<header><b>${esc(m.t)}</b><span>${esc(m.s)}</span></header>
    <div class="mk">${m.k.map(k => `<div><small>${esc(k[0])}</small><b>${esc(k[1])}</b></div>`).join('')}</div>
    <table>${m.rows.map(r => `<tr><td>${esc(r[0])}</td><td><span class="st ${r[2]}">${esc(r[1])}</span></td></tr>`).join('')}</table>`;
}
$$('[data-mini]').forEach(el => { const p = FX.products.find(x => x.slug === el.dataset.mini); if (p) el.innerHTML = miniHTML(p.mini); });

/* ---------- stack builder ---------- */
const needs = $$('.need');
if (needs.length) {
  const rmods = $$('.rmod'), note = $('#rNote'), go = $('#rGo');
  const names = Object.fromEntries(FX.products.map(p => [p.slug, p.short]));
  function upd() {
    const picked = new Set(); needs.forEach(n => { if (n.getAttribute('aria-pressed') === 'true') n.dataset.mods.split(',').forEach(m => picked.add(m)); });
    rmods.forEach(r => r.classList.toggle('on', picked.has(r.dataset.m)));
    const list = [...picked];
    note.textContent = list.length ? `Recommended: ${list.map(m => names[m]).join(' + ')}. All of them share one database, so you can start with one and add the rest later.` : 'Pick what your team needs to manage and we\'ll show which FlexiNex modules cover it.';
    go.href = 'contact.html' + (list.length ? '?modules=' + list.join(',') : '');
    $('.l', go).textContent = list.length ? `Request a demo of ${list.length} module${list.length > 1 ? 's' : ''}` : 'Request a demo';
  }
  needs.forEach(n => n.addEventListener('click', () => { n.setAttribute('aria-pressed', String(n.getAttribute('aria-pressed') !== 'true')); upd(); }));
  upd();
}

/* ---------- horizontal projects ---------- */
const hs = $('#hs');
if (hs) {
  const track = $('#hsTrack'), bar = $('#hsBar i'), now = $('#hsNow'), total = +$('#hsAll').textContent;
  let maxX = 0;
  const size = () => { if (innerWidth <= 860) { hs.style.height = ''; return; } maxX = track.scrollWidth - innerWidth + 40; hs.style.height = (maxX + innerHeight) + 'px'; move(); };
  const meta = p => { bar.style.transform = `scaleX(${p})`; now.textContent = String(Math.min(total, Math.max(1, Math.round(p * (total - 1)) + 1))).padStart(2, '0'); };
  const move = () => { if (innerWidth <= 860) return; const r = hs.getBoundingClientRect(); const p = Math.min(1, Math.max(0, -r.top / (hs.offsetHeight - innerHeight))); track.style.transform = `translate3d(${-p * maxX}px,0,0)`; meta(p); };
  const step = dir => { const span = hs.offsetHeight - innerHeight, card = track.children[1].offsetWidth + 24; scrollToY(scrollY + dir * card / maxX * span); };
  $('#hsPrev').onclick = () => step(-1); $('#hsNext').onclick = () => step(1);
  track.addEventListener('scroll', () => { if (innerWidth <= 860) meta(track.scrollLeft / ((track.scrollWidth - track.clientWidth) || 1)); }, { passive: true });
  addEventListener('scroll', move, { passive: true }); addEventListener('resize', size); addEventListener('load', size); size();
}

/* ---------- process line ---------- */
$$('.steps').forEach(s => {
  const steps = $$('.step', s);
  const f = () => { const r = s.getBoundingClientRect(); const p = Math.min(1, Math.max(0, (innerHeight * .75 - r.top) / (r.height * .9))); s.style.setProperty('--p', p); steps.forEach((st, i) => st.classList.toggle('lit', p >= (i + .3) / steps.length)); };
  addEventListener('scroll', f, { passive: true }); f();
});

/* ---------- FAQ ---------- */
$$('.qa button').forEach(b => b.addEventListener('click', () => {
  const qa = b.parentElement, open = !qa.classList.contains('open');
  $$('.qa', qa.parentElement).forEach(q => { q.classList.remove('open'); $('button', q).setAttribute('aria-expanded', 'false'); });
  if (open) { qa.classList.add('open'); b.setAttribute('aria-expanded', 'true'); }
}));

/* =========================================================
   PROJECTS — filter + modal
   ========================================================= */
const modal = $('#modal');
function openProject(i) {
  const p = FX.projects[i]; if (!p || !modal) return;
  $('.mimg', modal).style.backgroundImage = `url('${p.img}'),url('${p.art}')`;
  $('.mimg', modal).style.backgroundColor = p.c;
  $('.mbody', modal).innerHTML = `<span class="eyebrow">${esc(p.tag)}</span><h3>${esc(p.title)}</h3><p class="muted">${esc(p.desc)}</p>
    <h5>The challenge</h5><p>${esc(p.challenge)}</p><h5>What we delivered</h5><p>${esc(p.solution)}</p>
    <h5>Modules</h5><div class="mchips">${p.mods.map(m => `<span>${esc(m)}</span>`).join('')}</div>
    <p class="sample">Sample project — replace with a real FlexiNex case study.</p>
    <div class="btns" style="margin-top:1.6rem"><a href="contact.html?project=${encodeURIComponent(p.tag)}" class="btn sm"><span class="l">Discuss a similar project</span><span class="a">${ICON.arrow}</span></a></div>`;
  modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false'); lenis && lenis.stop();
  setTimeout(() => $('.x', modal).focus(), 100);
}
function closeModal() { if (!modal || !modal.classList.contains('open')) return; modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); lenis && lenis.start(); }
if (modal) { $('.bg', modal).onclick = closeModal; $('.x', modal).onclick = closeModal; }
document.addEventListener('click', e => { const c = e.target.closest('[data-project]'); if (c && modal) { e.preventDefault(); openProject(+c.dataset.project); } });

const fbar = $('#filters');
if (fbar) {
  const cards = $$('.pgrid .pc'), countEl = $('#fcount');
  let ind = 'all', mod = 'all';
  function apply() {
    let n = 0;
    cards.forEach(c => {
      const ok = (ind === 'all' || c.dataset.ind === ind) && (mod === 'all' || c.dataset.mods.split(',').includes(mod));
      if (ok) { n++; c.classList.remove('hidden'); requestAnimationFrame(() => c.classList.remove('fade')); }
      else { c.classList.add('fade'); setTimeout(() => c.classList.contains('fade') && c.classList.add('hidden'), 300); }
    });
    countEl.textContent = `${n} project${n === 1 ? '' : 's'}`;
  }
  $$('.fchip', fbar).forEach(b => b.addEventListener('click', () => {
    const g = b.dataset.g; $$(`.fchip[data-g="${g}"]`, fbar).forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true');
    if (g === 'ind') ind = b.dataset.v; else mod = b.dataset.v; apply();
  }));
  apply();
}

/* ---------- industries scroll-spy ---------- */
const indNav = $$('.ind-nav a');
if (indNav.length) {
  const spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) indNav.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id)); }), { rootMargin: '-40% 0px -55% 0px' });
  $$('.ind-block').forEach(b => spy.observe(b));
}

/* ---------- web development & mobility: service explorer with device stage ---------- */
$$('[data-dx]').forEach(box => {
  const items = $$('.dx-item', box), tabs = items.map(it => $('button', it));
  const stage = $('.dx-stage', box), tilt = $('.dx-tilt', box);
  const bs = $$('.bs', box), ps = $$('.ps', box), DUR = 6500;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cur = 0, timer = null, visible = false, hover = false;
  box.style.setProperty('--dx-dur', DUR / 1000 + 's');
  function show(i, user) {
    cur = (i + items.length) % items.length;
    items.forEach((it, k) => { const on = k === cur; it.classList.toggle('on', on); tabs[k].setAttribute('aria-selected', String(on)); tabs[k].tabIndex = on ? 0 : -1; });
    stage.dataset.s = cur;
    [bs, ps].forEach(list => list.forEach((el, k) => {
      if (k === cur) { el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); } else el.classList.remove('on');
    }));
    if (user) { box.classList.add('manual'); stop(); } else restart();
  }
  function restart() {
    const b = $('.bar', items[cur]); if (b) { b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; }
    stop(); if (!reduce && visible && !hover && !box.classList.contains('manual')) timer = setTimeout(() => show(cur + 1), DUR);
  }
  function stop() { clearTimeout(timer); timer = null; }
  tabs.forEach((t, k) => {
    t.addEventListener('click', () => show(k, true));
    t.addEventListener('keydown', e => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (d) { e.preventDefault(); show(cur + d, true); tabs[cur].focus(); }
    });
  });
  box.addEventListener('mouseenter', () => { hover = true; box.classList.add('paused'); stop(); });
  box.addEventListener('mouseleave', () => { hover = false; box.classList.remove('paused'); restart(); });
  new IntersectionObserver(es => es.forEach(e => { visible = e.isIntersecting; visible ? restart() : stop(); }), { threshold: .3 }).observe(box);
  if (reduce) box.classList.add('manual');
  show(0);
  // subtle 3D tilt that follows the pointer
  if (!reduce && matchMedia('(pointer:fine)').matches) {
    stage.addEventListener('pointermove', e => {
      const r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      tilt.style.setProperty('--ry', (x * 9).toFixed(2) + 'deg'); tilt.style.setProperty('--rx', (-y * 7).toFixed(2) + 'deg');
    });
    stage.addEventListener('pointerleave', () => { tilt.style.setProperty('--ry', '0deg'); tilt.style.setProperty('--rx', '0deg'); });
  }
  // service chips in the overview jump to the matching service
  $$('.dx-chip[data-go]').forEach(c => c.addEventListener('click', () => {
    show(+c.dataset.go, true);
    const y = box.getBoundingClientRect().top + scrollY - 110;
    if (lenis) lenis.scrollTo(y); else scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  }));
});

/* ---------- spotlight cards follow the pointer ---------- */
$$('.spot-card').forEach(c => c.addEventListener('pointermove', e => {
  const r = c.getBoundingClientRect();
  c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
}));

/* ---------- industry pages: capability explorer ---------- */
$$('[data-capx]').forEach(box => {
  const tabs = $$('[role=tab]', box), panels = $$('[role=tabpanel]', box), DUR = 7000;
  const auto = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cur = 0, timer = null, visible = false, hover = false;
  box.style.setProperty('--cx-dur', DUR / 1000 + 's');
  function show(i, user) {
    cur = (i + tabs.length) % tabs.length;
    tabs.forEach((t, k) => { const on = k === cur; t.classList.toggle('on', on); t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
    panels.forEach((p, k) => p.classList.toggle('on', k === cur));
    const t = tabs[cur], l = t.parentElement;                       // keep the active chip in view on mobile
    if (l.scrollWidth > l.clientWidth) l.scrollTo({ left: t.offsetLeft - 24, behavior: 'smooth' });
    if (user) { box.classList.add('manual'); stop(); } else restart();
  }
  function restart() {                                              // re-trigger the progress bar animation
    const b = $('.bar', tabs[cur]); if (b) { b.style.animation = 'none'; b.offsetWidth; b.style.animation = ''; }
    stop(); if (auto && visible && !box.classList.contains('manual')) timer = setTimeout(() => show(cur + 1), DUR);
  }
  function stop() { clearTimeout(timer); timer = null; }
  tabs.forEach((t, k) => {
    t.addEventListener('click', () => show(k, true));
    t.addEventListener('keydown', e => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (d) { e.preventDefault(); show(cur + d, true); tabs[cur].focus(); }
    });
  });
  box.addEventListener('mouseenter', () => { hover = true; box.classList.add('paused'); stop(); });
  box.addEventListener('mouseleave', () => { hover = false; box.classList.remove('paused'); if (!box.classList.contains('manual')) restart(); });
  new IntersectionObserver(es => es.forEach(e => { visible = e.isIntersecting; if (visible && !hover) restart(); else stop(); }), { threshold: .35 }).observe(box);
  if (!auto) box.classList.add('manual');
});

/* ---------- industry pages: two-sided comparison switch ---------- */
$$('[data-cmp]').forEach(box => {
  const btns = $$('.cmp-sw button', box);
  function set(s) {
    if (box.dataset.on === s) return;
    box.dataset.on = s;
    btns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.s === s)));
    const col = $(`.cmp-col[data-side="${s}"]`, box);
    col.classList.remove('pop'); col.offsetWidth; col.classList.add('pop');
  }
  btns.forEach(b => b.addEventListener('click', () => set(b.dataset.s)));
  $$('.cmp-col', box).forEach(c => c.addEventListener('mouseenter', () => { if (matchMedia('(min-width:641px)').matches) set(c.dataset.side); }));
});

/* ---------- manufacturing resource library ---------- */
const libGrid = $('#libGrid');
if (libGrid) {
  const cards = $$('.lib-card', libGrid), q = $('#libQ'), count = $('#libCount'), chips = $('#libChips'), empty = $('#libEmpty');
  const state = { product: '', industry: '', role: '', q: '' };
  const dds = $$('.dd');
  function apply() {
    const words = state.q.toLowerCase().split(/\s+/).filter(Boolean);
    let n = 0;
    cards.forEach(c => {
      const ok = (!state.product || c.dataset.product === state.product) && (!state.industry || c.dataset.industry === state.industry) &&
        (!state.role || c.dataset.role === state.role) && words.every(w => c.dataset.text.includes(w));
      c.classList.toggle('hide', !ok); if (ok) { n++; c.classList.add('in'); }
    });
    count.textContent = `${n} brochure${n === 1 ? '' : 's'}`;
    empty.hidden = n > 0;
    const act = ['product', 'industry', 'role'].filter(k => state[k]);
    chips.innerHTML = act.map(k => `<button type="button" class="lib-chip" data-k="${k}">${esc(state[k])}<i>×</i></button>`).join('') +
      (act.length || state.q ? '<button type="button" class="lib-chip clear" data-k="all">Clear all</button>' : '');
    dds.forEach(d => {
      const k = d.dataset.key, l = $('.dd-l', d);
      d.classList.toggle('set', !!state[k]); l.textContent = state[k] || l.dataset.label;
      $$('[role=option]', d).forEach(o => o.setAttribute('aria-selected', String(o.dataset.v === state[k])));
    });
  }
  function closeAll(except) { dds.forEach(d => { if (d !== except) { d.classList.remove('open'); $('.dd-btn', d).setAttribute('aria-expanded', 'false'); } }); }
  dds.forEach(d => {
    const b = $('.dd-btn', d);
    b.addEventListener('click', e => { e.stopPropagation(); const o = !d.classList.contains('open'); closeAll(d); d.classList.toggle('open', o); b.setAttribute('aria-expanded', String(o)); });
    $$('[role=option]', d).forEach(o => o.addEventListener('click', () => { state[d.dataset.key] = o.dataset.v; closeAll(); apply(); }));
  });
  document.addEventListener('click', e => { if (!e.target.closest('.dd')) closeAll(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });
  q.addEventListener('input', () => { state.q = q.value; apply(); });
  function clear(k) { if (k === 'all') { state.product = state.industry = state.role = state.q = ''; q.value = ''; } else state[k] = ''; apply(); }
  chips.addEventListener('click', e => { const c = e.target.closest('.lib-chip'); if (c) clear(c.dataset.k); });
  $('#libClear').addEventListener('click', () => clear('all'));
  apply();
}

/* =========================================================
   CONTACT FORM
   ========================================================= */
const form = $('#contactForm');
if (form) {
  const qs = new URLSearchParams(location.search);
  (qs.get('modules') || '').split(',').filter(Boolean).forEach(m => { const c = form.querySelector(`input[name="modules"][value="${CSS.escape(m)}"]`); if (c) c.checked = true; });
  const ind = qs.get('industry'); if (ind && form.industry) { [...form.industry.options].forEach(o => { if (o.value === ind) o.selected = true; }); }
  const broch = qs.get('brochure'); if (broch && form.message && !form.message.value) form.message.value = `Please send me the brochure: "${broch}".`;
  const proj = qs.get('project'); if (proj && form.message && !form.message.value) form.message.value = `We're interested in a project similar to your ${proj} implementation.`;

  const rules = {
    name: v => v.trim().length >= 2 || 'Please enter your name.',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Please enter a valid email address.',
    phone: v => !v.trim() || /^[+\d][\d\s-]{7,15}$/.test(v.trim()) || 'Please enter a valid phone number.',
    company: v => v.trim().length >= 2 || 'Please enter your company name.'
  };
  function check(name) {
    const el = form.elements[name]; if (!el || !rules[name]) return true;
    const res = rules[name](el.value), fld = el.closest('.fld');
    if (res === true) { fld.classList.remove('bad'); el.removeAttribute('aria-invalid'); return true; }
    fld.classList.add('bad'); el.setAttribute('aria-invalid', 'true'); $('.err', fld).textContent = res; return false;
  }
  Object.keys(rules).forEach(n => { const el = form.elements[n]; el && el.addEventListener('blur', () => check(n)); el && el.addEventListener('input', () => el.closest('.fld').classList.contains('bad') && check(n)); });

  const msg = $('#formMsg'), btn = $('.submit', form);
  // Web3Forms: emails the enquiry to the address the access key was created for.
  async function sendWeb3Forms(d) {
    const label = v => { const i = form.querySelector(`input[name="modules"][value="${CSS.escape(v)}"]`); const l = i && form.querySelector(`label[for="${i.id}"]`); return l ? l.textContent.trim() : v; };
    const opt = sel => (sel && sel.selectedIndex > 0) ? sel.options[sel.selectedIndex].text : '—';
    const payload = {
      access_key: CFG.web3formsKey,
      subject: `New demo request — ${d.company} (${d.name})`,
      from_name: 'FlexiNex website',
      botcheck: false,
      'Name': d.name, 'Company': d.company, email: d.email, 'Phone': d.phone || '—',
      'Team size': opt(form.size), 'Industry': opt(form.industry),
      'Modules': d.modules.length ? d.modules.map(label).join(', ') : '—',
      'Message': d.message || '—', 'Sent from page': location.href
    };
    const res = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload) });
    const out = await res.json().catch(() => ({}));
    if (!res.ok || !out.success) throw new Error((out.body && out.body.message) || out.message || `Request failed (${res.status})`);
  }
  form.addEventListener('submit', async e => {
    e.preventDefault(); msg.className = 'form-msg';
    const ok = Object.keys(rules).map(check).every(Boolean);
    if (!ok) { const bad = $('.fld.bad input,.fld.bad textarea', form); bad && bad.focus(); return; }
    if (!form.consent.checked) { msg.className = 'form-msg bad'; msg.textContent = 'Please agree to be contacted so we can reply.'; return; }
    const data = {
      name: form.name.value.trim(), company: form.company.value.trim(), email: form.email.value.trim(), phone: form.phone.value.trim(),
      size: form.size.value, industry: form.industry.value, contactPref: 'Email',
      modules: $$('input[name="modules"]:checked', form).map(i => i.value), message: form.message.value.trim(), website: form.website.value, page: location.pathname
    };
    btn.disabled = true; $('.t', btn).textContent = 'Sending…';
    try {
      if (data.website) { /* honeypot filled: a bot. Pretend success, send nothing. */ }
      else if (CFG.web3formsKey) await sendWeb3Forms(data);
      else {
        const res = await fetch(CFG.contactEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
        const out = await res.json().catch(() => ({}));
        if (!res.ok || !out.ok) throw new Error(out.error || `Request failed (${res.status})`);
      }
      $$('.form > *:not(.done)', form.parentElement).forEach(el => el.style.display = 'none');
      const done = $('.done', form); done.style.display = 'block';
      $('#doneName').textContent = data.name.split(' ')[0];
      scrollToY(form.getBoundingClientRect().top + scrollY - 120);
    } catch (err) {
      msg.className = 'form-msg bad';
      msg.innerHTML = `We couldn't send your request just now (${esc(err.message)}). Please email us at <a href="mailto:${CFG.email}"><u>${CFG.email}</u></a> or call +91 70922 03304.`;
    } finally { btn.disabled = false; $('.t', btn).textContent = 'Send request'; }
  });
}

/* ---------- misc ---------- */
$$('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
$$('[data-copy]').forEach(b => b.addEventListener('click', async () => { try { await navigator.clipboard.writeText(b.dataset.copy); toast('Copied to clipboard'); } catch (e) { toast(b.dataset.copy); } }));
})();
