/* =====================================================
   Professional LMS - theme-aurora.js
   Animations for the Aurora theme. Load AFTER js/script.js (and scroll-fx.js).
   ===================================================== */
(function () {
  const root = document.documentElement;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* ---------- 1. course cards flip up one after another when they scroll into view ---------- */
  const grid = document.getElementById('grid');
  const cardIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const card = e.target;
      const visible = $$('#grid .course:not(.hide)');
      card.style.setProperty('--cd', ((visible.indexOf(card) % 4) * 0.13) + 's');
      requestAnimationFrame(() => { card.classList.remove('au-pre'); card.classList.add('au-in'); });
      setTimeout(() => card.style.setProperty('--cd', '0s'), 1500);   /* hover reacts instantly afterwards */
      cardIO.unobserve(card);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });

  function prepCards() {
    $$('#grid .course:not(.skel)').forEach(card => {
      if (card.classList.contains('au-in') || card.classList.contains('au-pre')) return;
      card.classList.add('au-pre'); cardIO.observe(card);
    });
  }
  /* replay the flip every time a tab or the search changes the list */
  function replay() {
    $$('#grid .course').forEach(card => { card.classList.remove('au-in'); card.classList.add('au-pre'); cardIO.unobserve(card); });
    requestAnimationFrame(() => requestAnimationFrame(() => $$('#grid .course:not(.hide)').forEach(c => cardIO.observe(c))));
  }
  if (grid) {
    new MutationObserver(prepCards).observe(grid, { childList: true });
    prepCards();
  }
  document.getElementById('tabs')?.addEventListener('click', e => { if (e.target.closest('.tab')) replay(); });
  let t; document.getElementById('search')?.addEventListener('input', () => { clearTimeout(t); t = setTimeout(replay, 200); });

  /* ---------- 2. decorations: cursor glow + floating shapes ---------- */
  const glow = document.createElement('div'); glow.className = 'au-glow'; document.body.prepend(glow);
  const shapes = document.createElement('div'); shapes.className = 'au-shapes'; shapes.setAttribute('aria-hidden', 'true');
  shapes.innerHTML = '<i></i><i></i><i></i><i></i>'; document.body.prepend(shapes);
  let mx = innerWidth / 2, my = innerHeight / 2, gx = mx, gy = my;
  addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });

  /* ---------- 3. scroll-linked values: page progress, section arrival ---------- */
  const sections = $$('main > section:not(#home)');
  function onScroll() {
    const max = root.scrollHeight - innerHeight;
    const sp = max > 0 ? scrollY / max : 0;
    root.style.setProperty('--sp', sp.toFixed(4));       /* aurora color shift + back-to-top ring */
    shapes.style.setProperty('--sy', scrollY);
    const vh = innerHeight;
    sections.forEach(s => {
      const top = s.getBoundingClientRect().top;
      s.style.setProperty('--sec', clamp((vh * 1.05 - top) / (vh * 0.55)).toFixed(3));
    });
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  (function loop() {                                       /* the glow trails the cursor smoothly */
    gx += (mx - gx) * 0.08; gy += (my - gy) * 0.08;
    glow.style.transform = `translate(${gx}px,${gy}px)`;
    requestAnimationFrame(loop);
  })();
})();
