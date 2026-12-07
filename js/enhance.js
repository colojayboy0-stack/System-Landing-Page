/* =====================================================
   Professional LMS - enhance.js  (upgrade pack)
   Load LAST, after script.js / scroll-fx.js / theme-aurora.js.
   ===================================================== */
(function () {
  const root = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  /* ---------- background layer ---------- */
  const bg = document.createElement('div'); bg.className = 'en-bg'; bg.setAttribute('aria-hidden', 'true');
  document.body.prepend(bg);

  /* ---------- product tour: scroll moves the slides (wide screens only) ---------- */
  const tour = $('#tour'), track = $('#slides'), slides = $$('#slides .slide');
  const n = slides.length;
  let pinned = false;
  if (tour && n) {
    tour.style.setProperty('--n', n);
    const chapters = document.createElement('div');
    chapters.className = 'en-chapters'; chapters.style.setProperty('--n', n);
    chapters.innerHTML = slides.map((s, i) => {
      const t = (s.querySelector('.eyebrow')?.textContent || 'Slide ' + (i + 1)).replace(/^\s*\d+\s*·\s*/, '');
      return `<button type="button" data-i="${i}"><span><i></i></span>${String(i + 1).padStart(2, '0')} &middot; ${t}</button>`;
    }).join('');
    $('#slider').after(chapters);

    /* while pinned, the arrows and chapter buttons scroll the page to that slide */
    const scrollToSlide = i => {
      const r = tour.getBoundingClientRect(), span = tour.offsetHeight - innerHeight;
      const target = scrollY + r.top + span * ((clamp(i, 0, n - 1) + .5) / n);
      scrollTo({ top: target, behavior: 'smooth' });
    };
    chapters.addEventListener('click', e => { const b = e.target.closest('button'); if (b) scrollToSlide(+b.dataset.i); });
    document.addEventListener('click', e => {
      if (!pinned) return;
      const a = e.target.closest('#prev,#next'); if (!a) return;
      e.stopPropagation();
      const cur = $$('#slides .slide').findIndex(s => s.classList.contains('on'));
      scrollToSlide(cur + (a.id === 'next' ? 1 : -1));
    }, true);

    const setPin = () => {
      pinned = innerWidth >= 900 && innerHeight >= 640;
      root.classList.toggle('en-pin', pinned);
      if (!pinned) { track.style.removeProperty('--tf'); slides.forEach(s => s.classList.remove('on')); }
    };
    setPin(); addEventListener('resize', setPin);

    var updateTour = () => {
      if (!pinned) return;
      const r = tour.getBoundingClientRect(), span = tour.offsetHeight - innerHeight;
      const p = clamp(-r.top / span);
      const seg = p * n, i = Math.min(n - 1, Math.floor(seg)), t = seg - i;
      /* each slide rests in place for a while, then glides to the next */
      const glide = i < n - 1 ? ease(clamp((t - .55) / .45)) : 0;
      const f = i + glide;
      track.style.setProperty('--tf', f.toFixed(4));
      const active = Math.round(f);
      slides.forEach((s, k) => { s.style.setProperty('--off', (k - f).toFixed(3)); s.classList.toggle('on', k === active); });
      $$('button', chapters).forEach((b, k) => {
        b.classList.toggle('on', k === active);
        b.style.setProperty('--f', clamp(seg - k).toFixed(3));
      });
    };
  }

  /* ---------- how it works: process line ---------- */
  const steps = $('.steps'), stepEls = $$('.steps .step');
  const updateSteps = () => {
    if (!steps) return;
    const r = steps.getBoundingClientRect(), vh = innerHeight;
    const tl = clamp((vh * .85 - r.top) / (vh * .5));
    steps.style.setProperty('--tl', tl.toFixed(3));
    stepEls.forEach((s, i) => s.classList.toggle('lit', tl >= (stepEls.length === 1 ? 0 : i / (stepEls.length - 1)) - .02 && tl > 0.02));
  };

  /* ---------- stats band: mini charts ---------- */
  const bandIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('go'); bandIO.unobserve(e.target); } }), { threshold: .5 });
  $$('.band-grid > div').forEach((d, k) => {
    const s = document.createElement('div'); s.className = 'en-spark'; s.setAttribute('aria-hidden', 'true');
    s.innerHTML = Array.from({ length: 8 }, (_, i) => `<i style="--i:${i};--h:${30 + Math.round(Math.abs(Math.sin((i + 1) * (k + 2) * 1.7)) * 70)}"></i>`).join('');
    d.appendChild(s); bandIO.observe(s);
  });

  /* ---------- learning paths (replaces pricing) ---------- */
  const PATHS = { dev: ['Development'], biz: ['Business'], creative: ['Design', 'Marketing'] };
  const pathCards = $$('.path');
  const escH = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function fillPaths(list) {
    pathCards.forEach(card => {
      const cats = PATHS[card.dataset.path] || [];
      const courses = list.filter(c => cats.includes(c.category));
      const lessons = courses.reduce((n, c) => n + (+c.lessons || 0), 0);
      const hours = courses.reduce((n, c) => n + (parseInt(c.duration, 10) || 0), 0);
      const put = (k, v) => { const el = $(`[data-k="${k}"]`, card); if (el) el.textContent = v; };
      put('courses', courses.length); put('lessons', lessons || '-'); put('hours', hours || '-');
      $('.path-list', card).innerHTML = courses.length
        ? courses.map((c, i) => `<li><span>${i + 1}</span>${escH(c.title)}</li>`).join('')
        : '<li class="muted">New courses for this path are coming soon.</li>';
    });
  }
  document.addEventListener('lms:courses', e => fillPaths(e.detail || []));
  if (window.LMS_COURSES) fillPaths(window.LMS_COURSES);   /* courses may already be loaded */
  /* signed-in learners go straight to the course catalog in their dashboard */
  LMS.me().then(d => { if (d.user) $$('.path-cta').forEach(a => { a.setAttribute('href', 'dashboard.html#browse'); a.innerHTML = 'Browse these courses &rarr;'; }); });

  /* "I want to ..." goal picker highlights the matching path */
  const goal = $('#goal');
  function pickPath(key, scroll) {
    $$('button', goal).forEach(b => { const on = b.dataset.path === key; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    pathCards.forEach(c => c.classList.toggle('en-rec', c.dataset.path === key));
    if (scroll && innerWidth < 900) $(`.path[data-path="${key}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  if (goal) {
    goal.addEventListener('click', e => { const b = e.target.closest('button'); if (b) pickPath(b.dataset.path, true); });
    pickPath('dev', false);
  }

  /* ---------- section indicator ---------- */
  const hud = document.createElement('div'); hud.className = 'en-hud'; hud.setAttribute('aria-hidden', 'true');
  hud.innerHTML = '<b>01</b><span>Home</span><i></i>';
  document.body.appendChild(hud);
  const secs = $$('main > section[id]');
  const labelOf = s => document.querySelector(`.dotnav a[data-id="${s.id}"]`)?.getAttribute('aria-label') || s.id;
  let curSec = -1;
  const updateHud = () => {
    hud.classList.toggle('show', scrollY > innerHeight * .6);
    let idx = 0;
    secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .45) idx = i; });
    if (idx !== curSec) {
      curSec = idx;
      const sp = $('span', hud); sp.classList.add('swap');
      setTimeout(() => { $('b', hud).textContent = String(idx + 1).padStart(2, '0') + ' / ' + String(secs.length).padStart(2, '0'); sp.textContent = labelOf(secs[idx]); sp.classList.remove('swap'); }, 200);
    }
  };

  /* ---------- "/" jumps to the course search ---------- */
  const search = $('#search');
  if (search) {
    const k = document.createElement('span'); k.className = 'en-kbd'; k.textContent = '/'; search.after(k);
    addEventListener('keydown', e => {
      if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName)) {
        e.preventDefault(); $('#courses').scrollIntoView({ behavior: 'smooth' }); setTimeout(() => search.focus({ preventScroll: true }), 500);
      }
    });
  }

  /* ---------- one scroll loop for everything ---------- */
  let ticking = false;
  const update = () => {
    ticking = false;
    const max = root.scrollHeight - innerHeight;
    root.style.setProperty('--sp', (max > 0 ? scrollY / max : 0).toFixed(4));
    bg.style.setProperty('--sy', scrollY);
    if (typeof updateTour === 'function') updateTour();
    updateSteps(); updateHud();
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
  update();
})();
