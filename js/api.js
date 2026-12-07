/* =====================================================
   Professional LMS Platform - api.js
   Small helper shared by every page: talks to the PHP backend in /api
   and shows toast notifications.
   ===================================================== */
window.LMS = (function () {
  const BASE = 'api/';
  let token = null;

  async function csrf(force) {
    if (token && !force) return token;
    const res = await fetch(BASE + 'csrf.php', { credentials: 'same-origin' });
    const json = await res.json();
    token = json.token;
    return token;
  }

  async function parse(res) {
    let json = {};
    try { json = await res.json(); } catch (e) { /* server did not return JSON (is PHP running?) */ }
    return { ok: res.ok && json.ok !== false, status: res.status, json };
  }

  async function get(path) {
    const res = await fetch(BASE + path, { credentials: 'same-origin', headers: { Accept: 'application/json' } });
    return parse(res);
  }

  async function post(path, data, retry) {
    const t = await csrf();
    const res = await fetch(BASE + path, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-CSRF-Token': t },
      body: JSON.stringify(data || {})
    });
    /* session or token expired: fetch a new token and try once more */
    if (res.status === 419 && retry !== false) { await csrf(true); return post(path, data, false); }
    return parse(res);
  }

  /* ---------- toast notifications ---------- */
  function toast(message, type) {
    let box = document.getElementById('toasts');
    if (!box) {
      box = document.createElement('div');
      box.id = 'toasts'; box.className = 'toasts'; box.setAttribute('aria-live', 'polite');
      document.body.appendChild(box);
    }
    const t = document.createElement('div');
    t.className = 'toast ' + (type || 'ok');
    t.textContent = message;
    box.appendChild(t);
    requestAnimationFrame(() => t.classList.add('show'));
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 500); }, 3600);
  }

  /* cached "who am I" call used by the navbar and dashboard */
  let mePromise = null;
  function me(force) {
    if (!mePromise || force) {
      mePromise = get('me.php').then(r => (r.ok ? r.json : { user: null, enrollments: [] }))
                               .catch(() => ({ user: null, enrollments: [], offline: true }));
    }
    return mePromise;
  }

  async function logout() {
    await post('logout.php', {});
    mePromise = null;
  }

  return { get, post, csrf, toast, me, logout };
})();
