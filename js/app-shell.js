/* =====================================================
   Professional LMS - app-shell.js
   Shared by dashboard.html and learn.html: theme, mobile menu, logout,
   page transitions and small helpers (window.App).
   ===================================================== */
window.App = (function () {
  const $ = (s, r = document) => r.querySelector(s);
  const root = document.documentElement;
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const initials = n => String(n || '?').split(' ').filter(Boolean).map(w => w[0]).slice(0, 2).join('').toUpperCase();
  const ROLES = { student: 'Student', professional: 'Professional', business: 'Business / HR', instructor: 'Instructor', admin: 'Administrator' };

  function go(url) { document.body.classList.add('leaving'); setTimeout(() => { location.href = url; }, 320); }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]'); if (!a) return;
    const h = a.getAttribute('href');
    if (!h || h.startsWith('#') || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (/^(https?:)?\/\//.test(h) || /^(mailto|tel):/.test(h)) return;
    /* links to another section of the same dashboard just switch the panel */
    if (h.startsWith('dashboard.html#') && /dashboard\.html$/.test(location.pathname)) { e.preventDefault(); location.hash = h.split('#')[1]; return; }
    e.preventDefault(); go(h);
  });
  addEventListener('pageshow', e => { if (e.persisted) document.body.classList.remove('leaving'); });

  /* theme */
  function setTheme(t) {
    root.setAttribute('data-theme', t);
    try { localStorage.setItem('lms-theme', t); } catch (e) {}
    document.dispatchEvent(new CustomEvent('themechange', { detail: t }));
  }
  $('#themeBtn')?.addEventListener('click', () => setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'));

  /* mobile drawer */
  const side = $('#side'), scrim = $('#scrim');
  const drawer = open => { side?.classList.toggle('open', open); scrim?.classList.toggle('show', open); };
  $('#menuBtn')?.addEventListener('click', () => drawer(true));
  scrim?.addEventListener('click', () => drawer(false));
  addEventListener('keydown', e => { if (e.key === 'Escape') drawer(false); });

  /* logout */
  $('#logoutBtn')?.addEventListener('click', async () => {
    try { await LMS.logout(); } catch (e) {}
    LMS.toast('You have been signed out.');
    setTimeout(() => go('login.html'), 600);
  });

  function showUser(u) {
    $('#uName') && ($('#uName').textContent = u.name.split(' ')[0]);
    $('#uAv') && ($('#uAv').textContent = initials(u.name));
  }

  /* make sure someone is signed in; otherwise send them to the login page */
  async function requireUser(next) {
    const d = await LMS.me(true);
    if (d.offline) {
      $('#content').innerHTML = `<div class="empty-box"><span class="big">&#9888;</span><h3>Can't reach the server</h3>
        <p>Start Apache and MySQL in XAMPP, then open this page through <b>http://localhost/professional-lms/</b>.</p>
        <a class="btn btn-green" href="index.html">Back to home</a></div>`;
      return null;
    }
    if (!d.user) { go('login.html?next=' + (next || 'dashboard.html')); return null; }
    showUser(d.user);
    return d;
  }

  function countUp(el, end, ms = 1100) {
    if (!el) return;
    const t0 = performance.now();
    (function tick(t) {
      const p = Math.min((t - t0) / ms, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  }

  function confetti() {
    const box = document.createElement('div'); box.className = 'confetti';
    const colors = ['#a78bfa', '#22d3ee', '#f472b6', '#34d399', '#fbbf24'];
    for (let i = 0; i < 90; i++) {
      const c = document.createElement('i');
      c.style.left = Math.random() * 100 + 'vw';
      c.style.background = colors[i % colors.length];
      c.style.animationDuration = (2.2 + Math.random() * 2) + 's';
      c.style.animationDelay = (Math.random() * .6) + 's';
      c.style.transform = `rotate(${Math.random() * 360}deg)`;
      box.appendChild(c);
    }
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 5000);
  }

  return { $, esc, initials, ROLES, go, setTheme, drawer, showUser, requireUser, countUp, confetti };
})();
