// Voicia: the aligner on load, the jaws on scroll, the smiles, the loose teeth and the booking window.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, light = !!(navigator.connection && navigator.connection.saveData);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t);
  const fix = w => { if (w.classList.contains('on')) return; w.classList.add('on'); setTimeout(() => w.classList.add('done'), 2300); };

  // the aligner goes on: opening words first, the rest when they come into view
  const stage = $('.stage'), opening = $$('.jaw .w');
  const start = () => { opening.forEach((w, i) => setTimeout(() => fix(w), w.closest('.low') ? 1050 : 800)); };
  const ready = Promise.all($$('.jaw .tray img').filter(i => i.offsetParent).map(i => i.decode ? i.decode().catch(() => 0) : 0));
  if (stage) { if (calm) opening.forEach(fix); else Promise.race([ready, new Promise(r => setTimeout(r, 2500))]).then(start); }
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { fix(e.target); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -24% 0px' });
  $$('.w, .shot').filter(w => !w.closest('.jaw')).forEach(w => seen.observe(w));
  // the last word sits at the very bottom of the page, so it may never reach the line above
  addEventListener('scroll', () => { if (innerHeight + scrollY > document.documentElement.scrollHeight - 60) $$('.mail .w').forEach(fix); }, { passive: true });

  // loose teeth: touch one and it wobbles back into place
  $$('.t').forEach(t => t.addEventListener('pointerenter', () => { if (calm || !t.closest('.done')) return; t.style.transform = `rotate(${(Math.random() < .5 ? -1 : 1) * (7 + Math.random() * 6)}deg)`; setTimeout(() => { t.style.transform = ''; }, 140); }));

  // the address is also copied, for people without a mail app
  const said = $('#said'), was = said && said.textContent; let back = 0;
  $$('a[href^="mailto:"]').forEach(m => m.addEventListener('click', () => { if (!navigator.clipboard) return; navigator.clipboard.writeText('team@voicia.si').then(() => { said.textContent = 'Copied: team@voicia.si'; clearTimeout(back); back = setTimeout(() => { said.textContent = was; }, 4000); }, () => 0); }));

  // five faces: a closed mouth first, then the smile
  const faces = $$('.f'); let films = [], smiled = false;
  if (stage && !calm && !light && faces.length) {
    faces.forEach(f => { const i = $('img', f); i.dataset.smile = i.src; i.loading = 'eager'; i.src = i.dataset.start; });
    const load = () => { if (films.length) return; films = faces.map(f => { const i = $('img', f), v = document.createElement('video'); v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.preload = 'auto'; v.poster = i.dataset.start; v.setAttribute('aria-hidden', 'true'); v.src = i.dataset.film; f.append(v);
      f.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && smiled && (v.ended || v.paused)) { v.currentTime = 0; v.play().catch(() => 0); } }); return v; }); };
    addEventListener('load', () => setTimeout(load, 700)); addEventListener('scroll', load, { once: true, passive: true });
  }
  const smile = () => { if (smiled) return; smiled = true; films.forEach((v, k) => setTimeout(() => { const p = v.play(); if (p) p.catch(() => { const i = $('img', v.parentNode); i.src = i.dataset.smile; v.remove(); }); }, 260 + k * 210)); };

  // the jaws open with the scroll
  if (stage && !calm) {
    const hero = $('.hero'), up = $('.up'), low = $('.low'), box = $('.faces'); let a = 0, b = 0, su = 1, sl = 1, U, L, room = 1, last = -1, wait = false;
    // the letters are squeezed a little so both words stay readable above and below the faces
    const measure = () => { up.style.transform = low.style.transform = ''; const vis = s => $$(s).find(e => e.offsetParent); U = vis('.up .w'); L = vis('.low .w'); U.style.transform = L.style.transform = ''; const s = stage.getBoundingClientRect(), f = box.getBoundingClientRect(), u = U.getBoundingClientRect(), l = L.getBoundingClientRect(), gap = f.height * .035, edge = Math.max(16, gap * 1.9);
      a = u.bottom - (f.top - gap); b = (f.bottom + gap) - l.top; su = clamp((f.top - gap - s.top - edge) / u.height, .35); sl = clamp((s.bottom - edge - f.bottom - gap) / l.height, .35); room = hero.offsetHeight - stage.offsetHeight; last = -1; draw(); };
    const draw = () => { wait = false; const p = clamp(-hero.getBoundingClientRect().top / room), o = ease(clamp((p - .06) / .62)); if (o === last) return; last = o;
      up.style.transform = `translate3d(0,${(-a * o).toFixed(1)}px,0)`; low.style.transform = `translate3d(0,${(b * o).toFixed(1)}px,0)`; U.style.transform = `translateX(-50%) scaleY(${(1 - (1 - su) * o).toFixed(4)})`; L.style.transform = `translateX(-50%) scaleY(${(1 - (1 - sl) * o).toFixed(4)})`; box.style.opacity = clamp((o - .04) / .3); stage.classList.toggle('open', o > .3); if (o > .55) smile(); if (o > .02) opening.forEach(fix); };
    addEventListener('scroll', () => { if (!wait) { wait = true; requestAnimationFrame(draw); } }, { passive: true });
    let w0 = innerWidth; addEventListener('resize', () => { if (innerWidth !== w0 || matchMedia('(hover: hover)').matches) { w0 = innerWidth; measure(); } }); addEventListener('orientationchange', () => setTimeout(measure, 250));
    measure(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  }

  // booking opens on the page; without script the button is a normal link to the calendar
  const box = $('#book'); let cal = false;
  const loadCal = () => { if (cal) return; cal = true; const el = document.createElement('div'); el.id = 'cal'; box.append(el); const wait = $('.wait', box), oops = $('.oops', box);
    (function (C, A, L) { const p = (a, ar) => a.q.push(ar), d = C.document; C.Cal = C.Cal || function () { const c = C.Cal, ar = arguments; if (!c.loaded) { c.ns = {}; c.q = c.q || []; const s = d.head.appendChild(d.createElement('script')); s.src = A; s.onerror = () => { wait.hidden = true; oops.hidden = false; }; c.loaded = true; } if (ar[0] === L) { const api = function () { p(api, arguments); }, ns = ar[1]; api.q = api.q || []; if (typeof ns === 'string') { c.ns[ns] = c.ns[ns] || api; p(c.ns[ns], ar); p(c, ['initNamespace', ns]); } else p(c, ar); return; } p(c, ar); }; })(window, 'https://app.cal.com/embed/embed.js', 'init');
    Cal('init', '15min', { origin: 'https://app.cal.com' });
    Cal.ns['15min']('inline', { elementOrSelector: '#cal', config: { layout: 'month_view', theme: 'light' }, calLink: 'voicia/15min' });
    Cal.ns['15min']('ui', { theme: 'light', cssVarsPerTheme: { light: { 'cal-brand': '#3d0712' } }, hideEventTypeDetails: innerWidth < 720, layout: 'month_view' });
    Cal.ns['15min']('on', { action: 'linkReady', callback: () => { wait.hidden = true; oops.hidden = true; } });
    setTimeout(() => { if (!wait.hidden) { wait.hidden = true; oops.hidden = false; } }, 14000); };
  if (box && box.showModal) {
    document.addEventListener('click', e => { const b = e.target.closest('[data-book]'); if (b && !e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); box.showModal(); document.documentElement.style.overflow = 'hidden'; loadCal(); } if (e.target === box || e.target.closest('[data-close]')) box.close(); });
    box.addEventListener('close', () => { document.documentElement.style.overflow = ''; });
  }
})();
