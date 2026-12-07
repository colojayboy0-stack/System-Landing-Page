/* =====================================================
   Professional LMS - scroll-fx.js
   Scroll-linked animations for the landing page.
   Content fades in slowly AS you scroll (and reverses when you scroll back up).
   Load this AFTER js/script.js in index.html.
   ===================================================== */
(function () {
  const root = document.documentElement;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => 1 - Math.pow(1 - t, 3);
  root.classList.add('fx');

  /* 1. hand control over from the old one-time reveal to the scroll-linked one */
  $$('main > section:not(#home) .rv, .band .rv, footer .rv, .sec-reveal').forEach(el =>
    el.classList.remove('rv', 'rv-left', 'rv-right', 'rv-zoom', 'sec-reveal', 'in', 'done'));

  /* 2. what animates (the hero at the top is left alone) */
  const FADE = [
    '.band-grid > div', '.trusted',
    'section:not(#home) .eyebrow', 'section:not(#home) .sub', '.head > p',
    '.cards3 > *', '.bento > *', '.slider', '.arrows',
    '.step', '.c-tools', '.tabs', '.goal', '.path', '.free-strip li', '.quote', '.car-foot',
    '.faq', '.demo', '.demo-text > p', '.contact li', '.form .row', '.form > label', '.form > button',
    '.f-grid > div', '.copy'
  ].join(',');

  let items = [];
  function collect() {
    items = $$(FADE + ', #grid .course').filter(el => !el.closest('#home'));
    items.forEach(el => {
      el.setAttribute('data-fx', '');
      /* side-by-side items get a small delay so they appear one after another */
      const sibs = [...el.parentElement.children].filter(c => c.hasAttribute('data-fx') || c.matches(FADE + ', .course'));
      el._d = (Math.max(0, sibs.indexOf(el)) % 4) * 0.12;
      if (el._p === undefined) el._p = 0;
    });
  }

  /* 3. section titles light up word by word while you scroll */
  const titles = $$('main > section:not(#home) h2');
  titles.forEach(h => {
    let i = 0;
    [...h.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const s = document.createElement('span'); s.className = 'fx-w'; s.textContent = part; s.style.setProperty('--i', i++);
          frag.appendChild(s);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) { n.classList.add('fx-w'); n.style.setProperty('--i', i++); }
    });
    h.style.setProperty('--n', i); h._p = 0;
  });

  /* 4. the hero drifts away as you scroll past it */
  const heroText = document.querySelector('.hero-inner > div:first-child');
  const heroDash = document.querySelector('.hero .dash');

  /* progress of an element: 0 when it enters at the bottom, 1 when it reaches ~60% of the screen */
  function progress(el, start = 0.98, end = 0.6) {
    const r = el.getBoundingClientRect(), vh = innerHeight;
    if (!r.height && !r.width) return 1;
    return clamp((vh * start - r.top) / (vh * (start - end)));
  }

  let running = false;
  function frame() {
    let moving = false;
    /* at the very bottom of the page nothing can scroll higher, so show everything that is on screen */
    const atEnd = scrollY + innerHeight >= root.scrollHeight - 4;
    for (const el of items) {
      const onScreen = el.getBoundingClientRect().top < innerHeight;
      const target = atEnd && onScreen ? 1 : ease(clamp(progress(el) - el._d));
      el._p += (target - el._p) * 0.12;              /* smooth, slow follow */
      if (Math.abs(target - el._p) > 0.002) moving = true; else el._p = target;
      el.style.setProperty('--p', el._p.toFixed(3));
    }
    for (const h of titles) {
      const target = clamp(progress(h, 0.95, 0.45));
      h._p += (target - h._p) * 0.12;
      if (Math.abs(target - h._p) > 0.002) moving = true; else h._p = target;
      h.style.setProperty('--hp', h._p.toFixed(3));
    }
    const y = scrollY, vh = innerHeight;
    if (heroText && y < vh * 1.2) {
      const t = clamp(y / (vh * 0.9));
      heroText.style.setProperty('--hero', t.toFixed(3));
      if (heroDash) heroDash.style.setProperty('--hero', t.toFixed(3));
    }
    if (moving) requestAnimationFrame(frame); else running = false;
  }
  function kick() { if (!running) { running = true; requestAnimationFrame(frame); } }
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', kick);

  /* courses arrive later from the database: pick them up when they appear */
  const grid = document.getElementById('grid');
  if (grid) new MutationObserver(() => { collect(); kick(); }).observe(grid, { childList: true });
  /* filter tabs / search re-show cards: let them animate in again */
  document.getElementById('tabs')?.addEventListener('click', () => { $$('#grid .course').forEach(c => c._p = 0); kick(); });

  /* 5. magnetic buttons: they lean toward the mouse */
  if (matchMedia('(hover:hover)').matches) {
    $$('.btn, .arrow, .totop, .soc a').forEach(b => {
      b.addEventListener('mousemove', e => {
        const r = b.getBoundingClientRect();
        b.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.25}px ${(e.clientY - r.top - r.height / 2) * 0.35}px`;
      });
      b.addEventListener('mouseleave', () => { b.style.translate = ''; });
    });
  }

  collect(); kick();
})();
