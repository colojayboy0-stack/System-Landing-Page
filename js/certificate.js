/* =====================================================
   Professional LMS - certificate.js   (certificate.html?id=COURSE_ID)
   ===================================================== */
(async function () {
  const $ = s => document.querySelector(s);
  const id = +new URLSearchParams(location.search).get('id');
  const msg = (title, text) => { const m = $('#cMsg'); m.hidden = false; m.innerHTML = `<h3>${title}</h3><p>${text}</p>`; $('#printBtn').hidden = true; };
  $('#printBtn').addEventListener('click', () => print());

  let r;
  try { r = await LMS.get('lesson.php?course_id=' + id); } catch (e) { msg("Can't reach the server", 'Start Apache and MySQL in XAMPP and open the site through localhost.'); return; }
  if (r.status === 401) { location.href = 'login.html?next=dashboard.html'; return; }
  if (!r.ok) { msg('Certificate not found', r.json.message || 'You are not enrolled in this course.'); return; }
  if (!r.json.certificate) { msg('Not finished yet', `Complete all the lessons in ${r.json.course.title} to unlock this certificate.`); return; }

  const j = r.json, d = new Date(String(j.completed_at).replace(' ', 'T'));
  $('#cWho').textContent = j.user.name;
  $('#cCourse').textContent = j.course.title;
  $('#cInstr').textContent = j.course.instructor;
  $('#cDate').textContent = isNaN(d) ? '' : d.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
  $('#cCode').textContent = 'Certificate ID: ' + j.certificate;
  document.title = `Certificate - ${j.course.title} | Professional LMS Platform`;
  $('#cert').hidden = false;
})();
