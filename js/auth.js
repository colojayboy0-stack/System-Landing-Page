/* =====================================================
   Professional LMS Platform - auth.js
   Login, register, forgot-password and reset-password pages.
   Talks to the PHP backend through js/api.js
   ===================================================== */

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const page = document.body.dataset.page;

/* where to go after signing in: the ?next= page (same-site .html files only) or the dashboard */
function nextPage(fallback) {
  const n = new URLSearchParams(location.search).get('next');
  return n && /^[a-z0-9_-]+\.html$/i.test(n) ? n : fallback;
}

/* ---------- theme switch (shared with the main site) ---------- */
$('#themeBtn').addEventListener('click', () => {
  const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  root.setAttribute('data-theme', next);
  try { localStorage.setItem('lms-theme', next); } catch (e) {}
});

/* ---------- smooth page transitions ---------- */
function go(url) { document.body.classList.add('leaving'); setTimeout(() => { location.href = url; }, 380); }
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]'); if (!a) return;
  const h = a.getAttribute('href');
  if (!h || h.startsWith('#') || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey) return;
  if (/^(https?:)?\/\//.test(h) || /^(mailto|tel):/.test(h)) return;
  e.preventDefault(); go(h);
});
addEventListener('pageshow', e => { if (e.persisted) document.body.classList.remove('leaving'); });

/* already signed in? skip the login / register pages */
if (page === 'login' || page === 'register') {
  LMS.me().then(d => { if (d.user) go(nextPage('dashboard.html')); });
}

/* ---------- panes (login / forgot / success) ---------- */
function showView(id) {
  $$('.pane').forEach(v => v.classList.toggle('active', v.id === id));
  const first = $('.pane.active input:not([type=checkbox]):not([type=radio])');
  if (first && id !== 'viewDone') setTimeout(() => first.focus({ preventScroll: true }), 350);
}
$$('[data-view]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); showView(a.dataset.view); }));

function success(title, text, redirectTo) {
  $('#doneTitle').textContent = title;
  $('#doneText').textContent = text;
  showView('viewDone');
  if (redirectTo) setTimeout(() => go(redirectTo), 2900);
}

/* ---------- helpers ---------- */
const emailOK = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
function setBad(field, msg) {
  field.classList.remove('ok', 'bad'); void field.offsetWidth;   /* restart the shake */
  field.classList.add('bad');
  const m = $('.msg', field); if (m && msg) m.textContent = msg;
}
const setOk = f => { f.classList.remove('bad'); f.classList.add('ok'); };
const clearField = f => f.classList.remove('bad', 'ok');
function showError(box, msg, info) { box.textContent = msg; box.classList.toggle('info', !!info); box.classList.add('show'); }
const hideError = box => box.classList.remove('show');

$$('.field input').forEach(i => i.addEventListener('input', () => {
  const f = i.closest('.field'); if (f.classList.contains('bad')) clearField(f);
}));
$$('.eye').forEach(btn => btn.addEventListener('click', () => {
  const input = btn.parentElement.querySelector('input');
  const show = input.type === 'password';
  input.type = show ? 'text' : 'password';
  btn.classList.toggle('on', show);
  btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
}));
$$('[data-social]').forEach(b => b.addEventListener('click', () => {
  showError($('#loginError'), b.dataset.social + ' sign-in is not connected yet. Please use your email.', true);
}));

/* password strength meter (register + reset) */
function bindStrength(input, meter, text) {
  const labels = ['Use 8+ characters with letters, numbers and a symbol.', 'Weak: add more characters', 'Fair: add numbers or symbols', 'Good: almost there', 'Strong password'];
  input.addEventListener('input', () => {
    const v = input.value; let s = 0;
    if (v.length >= 8) s++;
    if (/[a-z]/.test(v) && /[A-Z]/.test(v)) s++;
    if (/\d/.test(v)) s++;
    if (/[^A-Za-z0-9]/.test(v)) s++;
    const l = v ? Math.max(1, s) : 0;
    meter.dataset.l = l; text.textContent = labels[l];
  });
}
const passwordOK = v => v.length >= 8 && v.length <= 72 && /\d/.test(v) && /[A-Za-z]/.test(v);

/* ---------- talk to the backend ---------- */
function busy(btn, on) {
  const t = $('.t', btn);
  if (on) { btn.dataset.label = t.textContent; t.innerHTML = '<span class="spin"></span>'; btn.classList.add('loading'); }
  else    { t.textContent = btn.dataset.label; btn.classList.remove('loading'); }
}

/* sends the form data; returns the server reply when it succeeded, or null after showing the problem */
async function send(form, path, data, errBox) {
  const btn = $('button[type=submit]', form);
  hideError(errBox); busy(btn, true);
  try {
    const r = await LMS.post(path, data);
    busy(btn, false);
    if (r.ok) return r.json;
    const errs = (r.json && r.json.errors) || {};
    Object.entries(errs).forEach(([name, msg]) => {
      const input = form.querySelector(`[name="${name}"]`);
      if (name === 'role')       { const w = $('#rolesWrap'); if (w) { w.classList.remove('bad'); void w.offsetWidth; w.classList.add('bad'); } }
      else if (name === 'terms') { const t = $('#termsWrap'); if (t) { t.classList.remove('bad'); void t.offsetWidth; t.classList.add('bad'); } }
      else if (input && input.closest('.field')) setBad(input.closest('.field'), msg);
    });
    showError(errBox, (r.json && r.json.message) || 'Something went wrong. Please try again.');
    return null;
  } catch (err) {
    busy(btn, false);
    showError(errBox, 'Could not reach the server. Make sure Apache and MySQL are running in XAMPP, and open this page through http://localhost/...');
    return null;
  }
}

/* ===================== LOGIN ===================== */
if (page === 'login') {
  const form = $('#loginForm');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const email = form.email, pass = form.password;
    let ok = true;
    if (!emailOK(email.value.trim())) { setBad(email.closest('.field'), 'Enter a valid email address.'); ok = false; }
    if (!pass.value) { setBad(pass.closest('.field'), 'Enter your password.'); ok = false; }
    if (!ok) return;
    const res = await send(form, 'login.php',
      { email: email.value.trim(), password: pass.value, remember: form.remember.checked }, $('#loginError'));
    if (res) success('Welcome back!', 'Signing you in...', nextPage('dashboard.html'));
  });

  const fform = $('#forgotForm');
  fform.addEventListener('submit', async e => {
    e.preventDefault();
    const email = fform.email;
    if (!emailOK(email.value.trim())) { setBad(email.closest('.field'), 'Enter a valid email address.'); return; }
    const res = await send(fform, 'forgot.php', { email: email.value.trim() }, $('#forgotError'));
    if (res) { showError($('#forgotError'), res.message, true); fform.reset(); }
  });
}

/* ===================== REGISTER ===================== */
if (page === 'register') {
  const form = $('#registerForm'), pass = form.password;
  bindStrength(pass, $('#meter'), $('#meterText'));
  function checkMatch() {
    const f = form.password_confirmation.closest('.field');
    if (form.password_confirmation.value && form.password_confirmation.value === pass.value) setOk(f); else clearField(f);
  }
  pass.addEventListener('input', checkMatch);
  form.password_confirmation.addEventListener('input', checkMatch);
  $$('input[name=role]').forEach(r => r.addEventListener('change', () => $('#rolesWrap').classList.remove('bad')));
  $('#terms').addEventListener('change', () => $('#termsWrap').classList.remove('bad'));

  form.addEventListener('submit', async e => {
    e.preventDefault();
    let ok = true;
    const name = form.name, email = form.email, p2 = form.password_confirmation;
    if (name.value.trim().length < 2) { setBad(name.closest('.field'), 'Please enter your full name.'); ok = false; }
    if (!emailOK(email.value.trim())) { setBad(email.closest('.field'), 'Enter a valid email address.'); ok = false; }
    const role = form.querySelector('input[name=role]:checked');
    if (!role) { const w = $('#rolesWrap'); w.classList.remove('bad'); void w.offsetWidth; w.classList.add('bad'); ok = false; }
    if (!passwordOK(pass.value)) { setBad(pass.closest('.field'), 'Use at least 8 characters with letters and numbers.'); ok = false; }
    if (!p2.value || p2.value !== pass.value) { setBad(p2.closest('.field'), 'Passwords do not match.'); ok = false; }
    if (!$('#terms').checked) { const t = $('#termsWrap'); t.classList.remove('bad'); void t.offsetWidth; t.classList.add('bad'); ok = false; }
    if (!ok) return;

    const res = await send(form, 'register.php', {
      name: name.value.trim(), email: email.value.trim(), role: role.value,
      password: pass.value, password_confirmation: p2.value, terms: true
    }, $('#registerError'));
    if (res) success('Account created!', 'Welcome aboard. Taking you to your dashboard...', 'dashboard.html');
  });
}

/* ===================== RESET PASSWORD ===================== */
if (page === 'reset') {
  const form = $('#resetForm'), pass = form.password;
  const token = new URLSearchParams(location.search).get('token') || '';
  bindStrength(pass, $('#meter'), $('#meterText'));
  if (!/^[a-f0-9]{64}$/.test(token)) {
    showError($('#resetError'), 'This reset link is invalid or incomplete. Please request a new one.');
    $$('.field,button[type=submit],.meter,.meter-t', form).forEach(el => el.style.display = 'none');
  }
  form.addEventListener('submit', async e => {
    e.preventDefault();
    let ok = true;
    const p2 = form.password_confirmation;
    if (!passwordOK(pass.value)) { setBad(pass.closest('.field'), 'Use at least 8 characters with letters and numbers.'); ok = false; }
    if (!p2.value || p2.value !== pass.value) { setBad(p2.closest('.field'), 'Passwords do not match.'); ok = false; }
    if (!ok) return;
    const res = await send(form, 'reset.php', { token, password: pass.value, password_confirmation: p2.value }, $('#resetError'));
    if (res) success('Password updated!', 'You can now sign in with your new password.', 'login.html');
  });
}
