/* =====================================================
   Course detail pop-up (shared by the landing page and dashboard)
   CourseModal.open(course, fromElement, ctx)
   ctx = { user, enrolled:Set, live:bool, onEnrolled(id) }
   ===================================================== */
window.CourseModal = (function () {
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  let el, ctx, course, lastFocus, closing;

  function build() {
    el = document.createElement('div');
    el.className = 'cm'; el.hidden = true;
    el.innerHTML = `
      <div class="cm-bg"></div>
      <div class="cm-panel" role="dialog" aria-modal="true" aria-labelledby="cmTitle">
        <button class="cm-x" type="button" aria-label="Close">&times;</button>
        <aside class="cm-side">
          <div class="cm-art"><span class="cat"></span><b></b></div>
          <div class="cm-buy">
            <div class="cm-price st" style="--i:3"><small>Price</small><b></b></div>
            <button class="btn btn-green full btn-shine cm-cta st" style="--i:4" type="button"><span class="t">Enroll now</span></button>
            <ul class="cm-inc st" style="--i:5"></ul>
          </div>
        </aside>
        <div class="cm-main">
          <h2 id="cmTitle" class="st" style="--i:0"></h2>
          <div class="cm-meta st" style="--i:1"></div>
          <p class="cm-desc st" style="--i:2"></p>
          <h4 class="st" style="--i:3">What you will learn</h4>
          <ul class="cm-out"></ul>
          <h4 class="st" style="--i:6">Course content</h4>
          <ol class="cm-mods"></ol>
        </div>
      </div>`;
    document.body.appendChild(el);
    el.querySelector('.cm-bg').addEventListener('click', close);
    el.querySelector('.cm-x').addEventListener('click', close);
    el.querySelector('.cm-cta').addEventListener('click', enroll);
    addEventListener('keydown', e => { if (e.key === 'Escape' && el && !el.hidden) close(); });
  }

  function fill(c) {
    const $ = s => el.querySelector(s);
    $('.cm-art').style.background = `linear-gradient(135deg,${c.color1},${c.color2})`;
    $('.cm-art .cat').textContent = c.category;
    $('.cm-art b').textContent = c.icon;
    $('#cmTitle').textContent = c.title;
    $('.cm-price b').textContent = 'Free';
    $('.cm-meta').innerHTML =
      `<span class="cm-chip rate">&#9733; ${Number(c.rating).toFixed(1)}</span>` +
      `<span class="cm-chip">${esc(c.level || 'All levels')}</span>` +
      (c.duration ? `<span class="cm-chip">${esc(c.duration)}</span>` : '') +
      (c.lessons ? `<span class="cm-chip">${c.lessons} lessons</span>` : '') +
      `<span class="cm-chip">By ${esc(c.instructor)}</span>`;
    $('.cm-desc').textContent = c.description || 'Details for this course are coming soon.';
    $('.cm-out').innerHTML = (c.outcomes || []).map((t, i) => `<li class="st" style="--i:${4 + i * .5}">${esc(t)}</li>`).join('');
    $('.cm-mods').innerHTML = (c.modules || []).map((t, i) => `<li class="st" style="--i:${6 + i * .5}"><span>${i + 1}</span>${esc(t)}</li>`).join('');
    $('.cm-inc').innerHTML = [c.lessons ? c.lessons + ' video lessons' : '', c.duration ? c.duration + ' of content' : '', 'Certificate of completion', 'Free, no credit card']
      .filter(Boolean).map(t => `<li>${esc(t)}</li>`).join('');
    cta();
  }

  function cta() {
    const b = el.querySelector('.cm-cta'), t = b.querySelector('.t');
    b.classList.remove('busy', 'ok');
    if (ctx.enrolled && ctx.enrolled.has(course.id) && ctx.user) { t.textContent = 'Start learning →'; b.classList.add('ok'); }
    else if (!ctx.user) t.textContent = 'Sign in to enroll for free';
    else t.textContent = 'Enroll for free';
  }

  async function enroll() {
    const b = el.querySelector('.cm-cta'), t = b.querySelector('.t');
    if (b.classList.contains('busy')) return;
    if (b.classList.contains('ok')) { location.href = 'learn.html?id=' + course.id; return; }
    if (!ctx.live) { LMS.toast('Start Apache and MySQL in XAMPP to turn on enrollment.', 'err'); return; }
    if (!ctx.user) { LMS.toast('Please sign in to enroll.', 'err'); setTimeout(() => { location.href = 'login.html?next=index.html'; }, 900); return; }
    b.classList.add('busy'); t.innerHTML = '<span class="spin"></span>';
    try {
      const r = await LMS.post('enroll.php', { course_id: course.id });
      if (r.ok) {
        ctx.enrolled.add(course.id);
        LMS.toast(r.json.message);
        if (ctx.onEnrolled) ctx.onEnrolled(course.id);
        cta(); b.classList.add('pop-ok');
      } else { LMS.toast((r.json && r.json.message) || 'Could not enroll.', 'err'); cta(); }
    } catch (e) { LMS.toast('Could not reach the server.', 'err'); cta(); }
  }

  function open(c, from, context) {
    if (!el) build();
    ctx = context || {}; course = c; closing = false;
    lastFocus = document.activeElement;
    fill(c);
    const panel = el.querySelector('.cm-panel');
    /* the panel grows out of the card that was clicked */
    el.hidden = false; el.classList.remove('open');
    panel.style.removeProperty('--dx'); panel.style.removeProperty('--dy');
    if (from && from.getBoundingClientRect) {
      const r = from.getBoundingClientRect();
      panel.style.setProperty('--dx', (r.left + r.width / 2 - innerWidth / 2) + 'px');
      panel.style.setProperty('--dy', (r.top + r.height / 2 - innerHeight / 2) + 'px');
    }
    el.querySelector('.cm-main').scrollTop = 0; panel.scrollTop = 0;
    void el.offsetWidth;
    el.classList.add('open');
    document.documentElement.classList.add('cm-lock');
    setTimeout(() => el.querySelector('.cm-x').focus({ preventScroll: true }), 450);
  }

  function close() {
    if (!el || closing || el.hidden) return;
    closing = true; el.classList.remove('open');
    document.documentElement.classList.remove('cm-lock');
    setTimeout(() => { el.hidden = true; closing = false; if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); }, 450);
  }
  return { open, close };
})();
