/* =====================================================
   Professional LMS - dashboard.js
   Overview, My learning, Browse, Certificates and Settings panels.
   ===================================================== */
(function () {
  const { $, esc, initials, ROLES, go, setTheme, drawer, showUser, requireUser, countUp } = App;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const S = { user: null, mine: [], catalog: [], learnFilter: 'all', cat: 'all', q: '' };
  const TITLES = { overview: 'Overview', learning: 'My learning', browse: 'Browse courses', certificates: 'Certificates', settings: 'Settings' };

  /* ---------- panels (switched with the URL hash, so the back button works) ---------- */
  function show(view) {
    if (!TITLES[view]) view = 'overview';
    $$('.panel').forEach(p => p.classList.toggle('on', p.dataset.panel === view));
    $$('.nav-item[data-view]').forEach(b => b.classList.toggle('on', b.dataset.view === view));
    $('#pageTitle').textContent = TITLES[view];
    drawer(false);
    scrollTo({ top: 0 });
  }
  $$('.nav-item[data-view]').forEach(b => b.addEventListener('click', () => { location.hash = b.dataset.view; }));
  document.addEventListener('click', e => { const a = e.target.closest('[data-go]'); if (a) { e.preventDefault(); location.hash = a.dataset.go; } });
  addEventListener('hashchange', () => show(location.hash.slice(1)));

  /* ---------- helpers ---------- */
  const mineById = id => S.mine.find(m => m.course_id === id);
  const art = c => `<div class="art" style="background:linear-gradient(135deg,${esc(c.color1)},${esc(c.color2)})"><span class="cat">${esc(c.category)}</span><b>${esc(c.icon)}</b></div>`;
  const nextLesson = (c, p) => {
    const mods = (S.catalog.find(x => x.id === c.course_id) || {}).modules || [];
    if (!mods.length) return '';
    const i = Math.min(mods.length - 1, Math.floor(p / 100 * mods.length));
    return `Lesson ${i + 1} of ${mods.length}: <strong>${esc(mods[i])}</strong>`;
  };

  function myCard(m, k) {
    const done = m.progress >= 100;
    return `
    <article class="course" style="--k:${k}" data-learn="${m.course_id}" tabindex="0" role="button" aria-label="Open ${esc(m.title)}">
      ${done ? '<span class="done-chip">Completed</span>' : ''}${art(m)}
      <div class="info">
        <h3>${esc(m.title)}</h3>
        <div class="meta"><span>${esc(m.instructor)}</span><span class="rate">&#9733; ${Number(m.rating).toFixed(1)}</span></div>
        <div class="prog">
          <div class="pbar"><i style="width:${m.progress}%"></i></div>
          <div class="row"><small>${m.progress ? m.progress + '% complete' : 'Not started'}</small>
            <span class="enroll">${done ? 'Review' : m.progress ? 'Continue' : 'Start'} &rarr;</span></div>
        </div>
      </div>
    </article>`;
  }
  function catalogCard(c, k) {
    const m = mineById(c.id);
    return `
    <article class="course" style="--k:${k}" data-id="${c.id}" tabindex="0" role="button" aria-label="View ${esc(c.title)}">
      ${art(c)}
      <div class="info">
        <h3>${esc(c.title)}</h3>
        <div class="meta"><span>${esc(c.instructor)}</span><span class="rate">&#9733; ${Number(c.rating).toFixed(1)}</span></div>
        <div class="foot"><div class="price">Free</div>
          <span class="enroll${m ? ' done' : ''}">${m ? 'Enrolled &#10003;' : 'View course'}</span></div>
      </div>
    </article>`;
  }
  const emptyBox = (icon, title, text, btn) => `<div class="empty-box" style="grid-column:1/-1"><span class="big">${icon}</span><h3>${title}</h3><p>${text}</p>${btn || ''}</div>`;

  /* ---------- render ---------- */
  function renderOverview() {
    const u = S.user, h = new Date().getHours();
    $('#today').textContent = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
    $('#greet').textContent = (h < 12 ? 'Good morning, ' : h < 18 ? 'Good afternoon, ' : 'Good evening, ') + u.name.split(' ')[0];
    const active = S.mine.filter(m => m.progress < 100), done = S.mine.filter(m => m.progress >= 100);
    $('#greetSub').textContent = !S.mine.length ? 'Choose your first course to get started. It only takes a minute.'
      : active.length ? `You have ${active.length} course${active.length > 1 ? 's' : ''} in progress. Keep the streak going!`
      : 'You finished every course you enrolled in. Great work! Ready for the next one?';
    countUp($('#sEnrolled'), S.mine.length); countUp($('#sActive'), active.length); countUp($('#sDone'), done.length);
    countUp($('#sAvg'), S.mine.length ? Math.round(S.mine.reduce((a, m) => a + m.progress, 0) / S.mine.length) : 0);

    const r = active[0];
    $('#resume').innerHTML = r ? `
      <div class="resume" data-learn="${r.course_id}" role="button" tabindex="0">
        ${art(r)}
        <div>
          <span class="eyebrow-s">${esc(r.category)}</span>
          <h3>${esc(r.title)}</h3>
          <p class="next">${nextLesson(r, r.progress)}</p>
          <div class="pbar"><i style="width:0" data-w="${r.progress}"></i></div>
          <div class="pmeta"><span>${r.progress}% complete</span><span>By ${esc(r.instructor)}</span></div>
        </div>
        <a class="btn btn-green" href="learn.html?id=${r.course_id}">${r.progress ? 'Resume' : 'Start'} &rarr;</a>
      </div>`
      : emptyBox('&#127891;', S.mine.length ? 'Nothing in progress' : 'You have not enrolled yet',
          S.mine.length ? 'All your courses are complete. Find something new to learn.' : 'Browse the catalog and enroll in your first course.',
          '<a class="btn btn-green" href="#browse" data-go="browse">Browse courses</a>');
    requestAnimationFrame(() => $$('#resume [data-w]').forEach(i => i.style.width = i.dataset.w + '%'));

    const rec = S.catalog.filter(c => !mineById(c.id)).sort((a, b) => b.rating - a.rating).slice(0, 4);
    $('#recGrid').innerHTML = rec.length ? rec.map(catalogCard).join('')
      : emptyBox('&#127942;', 'You are enrolled in everything', 'New courses will show up here.');
  }

  function renderLearning() {
    const q = S.q;
    let list = S.mine.filter(m => S.learnFilter === 'all' || (S.learnFilter === 'done' ? m.progress >= 100 : m.progress < 100));
    if (q) list = list.filter(m => m.title.toLowerCase().includes(q));
    $('#myGrid').innerHTML = list.length ? list.map(myCard).join('')
      : S.mine.length ? emptyBox('&#128269;', 'No courses here', 'Try a different filter or search.')
      : emptyBox('&#128218;', 'Your learning list is empty', 'Courses you enroll in will appear here.', '<a class="btn btn-green" href="#browse" data-go="browse">Browse courses</a>');
  }

  function renderBrowse() {
    let list = S.catalog.filter(c => S.cat === 'all' || c.category === S.cat);
    if (S.q) list = list.filter(c => (c.title + ' ' + c.instructor + ' ' + c.category).toLowerCase().includes(S.q));
    $('#allGrid').innerHTML = list.length ? list.map(catalogCard).join('') : emptyBox('&#128269;', 'No courses found', 'Try another search or category.');
  }

  function renderCerts() {
    const done = S.mine.filter(m => m.progress >= 100);
    $('#certList').innerHTML = done.length ? done.map(m => `
      <div class="cert-item">
        <small>Completed ${m.completed_at ? new Date(String(m.completed_at).replace(' ', 'T')).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : ''}</small>
        <h3>${esc(m.title)}</h3>
        <a class="btn btn-green btn-sm2" href="certificate.html?id=${m.course_id}">View certificate</a>
        <a class="btn btn-ghost btn-sm2" href="learn.html?id=${m.course_id}">Review course</a>
      </div>`).join('')
      : emptyBox('&#127941;', 'No certificates yet', 'Complete all the lessons in a course and your certificate will appear here.', '<a class="btn btn-green" href="#learning" data-go="learning">Go to my learning</a>');
  }

  function renderSettings() {
    const u = S.user;
    $('#pAv').textContent = initials(u.name); $('#pName').textContent = u.name; $('#pRole').textContent = ROLES[u.role] || 'Learner';
    $('#fName').value = u.name; $('#fEmail').value = u.email;
    const d = new Date(String(u.created_at).replace(' ', 'T'));
    $('#fSince').value = isNaN(d) ? '' : d.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
    markTheme();
  }
  const markTheme = () => $$('#themePick button').forEach(b => b.classList.toggle('on', b.dataset.t === document.documentElement.getAttribute('data-theme')));

  function renderAll() {
    $('#c-learning').textContent = S.mine.length || '';
    $('#c-certificates').textContent = S.mine.filter(m => m.progress >= 100).length || '';
    renderOverview(); renderLearning(); renderBrowse(); renderCerts(); renderSettings();
  }

  /* ---------- interactions ---------- */
  function openCourse(card) {
    const learnId = card.dataset.learn;
    if (learnId) { go('learn.html?id=' + learnId); return; }
    const c = S.catalog.find(x => x.id === +card.dataset.id); if (!c) return;
    if (mineById(c.id)) { go('learn.html?id=' + c.id); return; }
    CourseModal.open(c, card, {
      user: S.user, live: true, enrolled: new Set(S.mine.map(m => m.course_id)),
      startUrl: id => 'learn.html?id=' + id,
      onEnrolled: () => load(true)
    });
  }
  $('#content').addEventListener('click', e => {
    if (e.target.closest('a,[data-go]')) return;
    const card = e.target.closest('.course,.resume'); if (card) openCourse(card);
  });
  $('#content').addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    const card = e.target.closest('.course,.resume'); if (card) openCourse(card);
  });
  $('#learnSeg').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('#learnSeg button').forEach(x => x.classList.toggle('on', x === b)); S.learnFilter = b.dataset.f; renderLearning();
  });
  $('#catSeg').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('#catSeg button').forEach(x => x.classList.toggle('on', x === b)); S.cat = b.dataset.f; renderBrowse();
  });
  $('#topSearch').addEventListener('input', e => {
    S.q = e.target.value.trim().toLowerCase();
    const view = location.hash.slice(1);
    if (view !== 'learning' && view !== 'browse' && S.q) location.hash = 'browse';
    renderBrowse(); renderLearning();
  });
  addEventListener('keydown', e => {
    if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); $('#topSearch').focus(); }
  });

  /* settings forms */
  function fieldErrors(form, errors) {
    $$('.fld', form).forEach(f => { f.classList.remove('bad'); const s = $('.err', f); if (s) s.textContent = ''; });
    Object.entries(errors || {}).forEach(([name, msg]) => {
      const input = form.querySelector(`[name="${name}"]`); if (!input) return;
      const f = input.closest('.fld'); f.classList.add('bad'); $('.err', f).textContent = msg;
    });
  }
  async function submit(form, data, onOk) {
    const btn = $('button[type=submit]', form); btn.disabled = true;
    try {
      const r = await LMS.post('profile.php', data);
      fieldErrors(form, r.ok ? null : r.json.errors);
      LMS.toast(r.json.message || (r.ok ? 'Saved.' : 'Something went wrong.'), r.ok ? 'ok' : 'err');
      if (r.ok && onOk) onOk(r.json);
    } catch (e) { LMS.toast('Could not reach the server.', 'err'); }
    btn.disabled = false;
  }
  $('#nameForm').addEventListener('submit', e => {
    e.preventDefault();
    submit(e.target, { action: 'name', name: $('#fName').value }, j => { S.user = j.user; showUser(j.user); renderSettings(); renderOverview(); });
  });
  $('#pwForm').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target;
    submit(f, { action: 'password', current_password: f.current_password.value, password: f.password.value, password_confirmation: f.password_confirmation.value }, () => f.reset());
  });
  $('#themePick').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setTheme(b.dataset.t); });
  document.addEventListener('themechange', markTheme);

  /* ---------- load ---------- */
  async function load(force) {
    const d = force ? await LMS.me(true) : await requireUser('dashboard.html');
    if (!d || !d.user) return;
    S.user = d.user; S.mine = d.enrollments || [];
    if (!S.catalog.length) {
      const r = await LMS.get('courses.php');
      S.catalog = (r.json && r.json.courses) || [];
    }
    renderAll();
  }
  show(location.hash.slice(1) || 'overview');
  load(false);
})();
