/* =====================================================
   Professional LMS - learn.js   (learn.html?id=COURSE_ID)
   Lesson player: curriculum, progress ring, mark lessons complete.
   ===================================================== */
(function () {
  const { $, esc, go, requireUser, confetti } = App;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const id = +new URLSearchParams(location.search).get('id');
  const S = { course: null, done: new Set(), cur: 0, progress: 0, cert: null, busy: false };

  function lessonText(c, i, name) {
    const total = c.modules.length;
    return `In this lesson of ${c.title}, you will work through "${name}". ` +
      (i === 0 ? 'It sets up the foundations you will build on for the rest of the course.'
        : i === total - 1 ? 'This is the final lesson, where you bring together everything you have learned.'
        : `It builds on lesson ${i} and prepares you for what comes next.`) +
      ' When you are done, mark it as complete to track your progress.';
  }

  function renderLesson(animate) {
    const c = S.course, i = S.cur, name = c.modules[i];
    const screen = $('#screen');
    screen.style.background = `linear-gradient(135deg,${c.color1},${c.color2})`;
    if (animate) { screen.classList.remove('swap'); void screen.offsetWidth; screen.classList.add('swap'); }
    $('#sTitle').textContent = name;
    $('#sCount').textContent = `Lesson ${i + 1} of ${c.modules.length}`;
    $('#lEyebrow').textContent = `Lesson ${i + 1}` + (S.done.has(i) ? ' · Completed' : '');
    $('#lTitle').textContent = name;
    $('#lText').textContent = lessonText(c, i, name);
    $('#prevBtn').disabled = i === 0;
    $('#nextBtn').disabled = i === c.modules.length - 1;
    const doneBtn = $('#doneBtn'), isDone = S.done.has(i);
    doneBtn.classList.toggle('is-done', isDone);
    doneBtn.innerHTML = isDone ? '&#10003; Completed' : 'Mark as complete';
    doneBtn.title = isDone ? 'Click to mark as not complete' : '';
    $$('#lessons li').forEach((li, k) => { li.classList.toggle('cur', k === i); li.classList.toggle('done', S.done.has(k)); });
    history.replaceState(null, '', `learn.html?id=${id}&l=${i + 1}`);
  }

  function renderProgress() {
    const c = S.course;
    $('#ring').style.setProperty('--v', S.progress);
    $('#ringTxt').textContent = S.progress + '%';
    $('#cMeta').textContent = `${S.done.size} of ${c.modules.length} lessons complete`;
    $('#finishBox').innerHTML = S.cert ? `
      <div class="finish"><b>&#127881; Course complete!</b><p>You finished every lesson. Your certificate is ready.</p>
        <a class="btn btn-green btn-sm2" href="certificate.html?id=${id}">View certificate</a></div>` : '';
  }

  function renderAll() {
    const c = S.course;
    document.title = c.title + ' | Professional LMS Platform';
    $('#pageTitle').textContent = c.title;
    $('#crumb').textContent = `My learning · ${c.category}`;
    $('#cTitle').textContent = c.title;
    $('#lessons').innerHTML = c.modules.map((m, k) => `
      <li data-i="${k}" tabindex="0"><span class="num">${k + 1}</span><span class="lt">${esc(m)}<small>Lesson ${k + 1}</small></span></li>`).join('');
    renderLesson(false); renderProgress();
  }

  async function setDone(i, done) {
    if (S.busy) return; S.busy = true;
    const btn = $('#doneBtn'); btn.disabled = true;
    const wasComplete = !!S.cert;
    try {
      const r = await LMS.post('lesson.php', { course_id: id, lesson: i, done });
      if (!r.ok) { LMS.toast(r.json.message || 'Could not save your progress.', 'err'); }
      else {
        S.done = new Set(r.json.done); S.progress = r.json.progress; S.cert = r.json.certificate;
        renderProgress();
        if (S.cert && !wasComplete) { confetti(); LMS.toast('Congratulations! You completed the course.'); }
        /* move on to the next unfinished lesson automatically */
        if (done && !S.cert) {
          const next = S.course.modules.findIndex((_, k) => k > i && !S.done.has(k));
          if (next > -1) { S.cur = next; renderLesson(true); } else renderLesson(false);
        } else renderLesson(false);
      }
    } catch (e) { LMS.toast('Could not reach the server.', 'err'); }
    btn.disabled = false; S.busy = false;
  }

  /* ---------- events ---------- */
  $('#doneBtn').addEventListener('click', () => setDone(S.cur, !S.done.has(S.cur)));
  $('#prevBtn').addEventListener('click', () => { if (S.cur > 0) { S.cur--; renderLesson(true); } });
  $('#nextBtn').addEventListener('click', () => { if (S.cur < S.course.modules.length - 1) { S.cur++; renderLesson(true); } });
  $('#lessons').addEventListener('click', e => { const li = e.target.closest('li'); if (li) { S.cur = +li.dataset.i; renderLesson(true); App.drawer(false); } });
  $('#lessons').addEventListener('keydown', e => { if (e.key === 'Enter') { const li = e.target.closest('li'); if (li) { S.cur = +li.dataset.i; renderLesson(true); } } });
  $('#playBtn').addEventListener('click', () => LMS.toast('Add a video link to this lesson and it will play here.'));
  addEventListener('keydown', e => {
    if (!S.course || /input|textarea|select/i.test(document.activeElement.tagName)) return;
    if (e.key === 'ArrowRight') $('#nextBtn').click();
    if (e.key === 'ArrowLeft') $('#prevBtn').click();
  });

  /* ---------- load ---------- */
  (async function () {
    const d = await requireUser('dashboard.html'); if (!d) return;
    if (!id) { go('dashboard.html#learning'); return; }
    const r = await LMS.get('lesson.php?course_id=' + id);
    if (!r.ok) {
      $('#content').innerHTML = `<div class="empty-box"><span class="big">&#128274;</span><h3>${esc(r.json.message || 'This course is not available.')}</h3>
        <p>Enroll in the course first, then come back to start learning.</p><a class="btn btn-green" href="dashboard.html#browse">Browse courses</a></div>`;
      $('#pageTitle').textContent = 'Course';
      return;
    }
    S.course = r.json.course; S.done = new Set(r.json.done); S.progress = r.json.progress; S.cert = r.json.certificate;
    if (!S.course.modules.length) {
      $('#content').innerHTML = '<div class="empty-box"><span class="big">&#128679;</span><h3>Lessons are coming soon</h3><p>This course has no lessons yet.</p><a class="btn btn-green" href="dashboard.html">Back to dashboard</a></div>';
      return;
    }
    const l = +new URLSearchParams(location.search).get('l');
    const firstOpen = S.course.modules.findIndex((_, k) => !S.done.has(k));
    S.cur = l >= 1 && l <= S.course.modules.length ? l - 1 : Math.max(0, firstOpen);
    renderAll();
  })();
})();
