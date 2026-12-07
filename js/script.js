/* =====================================================
   Professional LMS Platform - script.js  (landing page)
   Needs js/api.js loaded first.
   ===================================================== */

/* Shown only if the backend is not running. Normally courses come from the database (api/courses.php). */
const FALLBACK_COURSES = [
 {
  "title": "The Complete Web Development Course",
  "instructor": "Jayboy",
  "category": "Development",
  "rating": 4.8,
  "price": 49.99,
  "color1": "#ff7a18",
  "color2": "#af002d",
  "icon": "</>",
  "level": "Beginner",
  "duration": "32 hours",
  "lessons": 86,
  "description": "Build real websites from scratch, starting with HTML and CSS and finishing with a working JavaScript and PHP project you can show to employers.",
  "outcomes": [
   "Write clean, responsive HTML and CSS",
   "Add interactivity with JavaScript",
   "Connect a PHP and MySQL back-end",
   "Publish your finished project online"
  ],
  "modules": [
   "Web fundamentals and tooling",
   "HTML and semantic markup",
   "CSS layouts, Flexbox and Grid",
   "JavaScript essentials",
   "PHP and MySQL back-end",
   "Capstone: build and deploy a site"
  ]
 },
 {
  "title": "Benefits of Coding Learning Materials",
  "instructor": "Israel",
  "category": "Business",
  "rating": 5.0,
  "price": 49.99,
  "color1": "#11998e",
  "color2": "#38ef7d",
  "icon": "{ }",
  "level": "All levels",
  "duration": "12 hours",
  "lessons": 34,
  "description": "See how coding skills raise productivity in business teams and how to create learning materials that help staff pick up technical skills quickly.",
  "outcomes": [
   "Explain the business value of coding skills",
   "Plan a training path for your team",
   "Create clear technical learning materials",
   "Measure learning results"
  ],
  "modules": [
   "Why coding matters for business",
   "Identify skill gaps",
   "Design effective learning materials",
   "Delivering and tracking training",
   "Case studies and templates"
  ]
 },
 {
  "title": "The Peak of Coding Mastery",
  "instructor": "Nery",
  "category": "Development",
  "rating": 4.9,
  "price": 39.99,
  "color1": "#3b63ff",
  "color2": "#1a1f5a",
  "icon": "01",
  "level": "Advanced",
  "duration": "28 hours",
  "lessons": 64,
  "description": "Move beyond the basics with clean architecture, algorithms, testing and debugging habits used by professional developers.",
  "outcomes": [
   "Structure larger programs cleanly",
   "Apply core algorithms and data structures",
   "Write automated tests",
   "Debug and refactor with confidence"
  ],
  "modules": [
   "Clean code principles",
   "Data structures and algorithms",
   "Design patterns",
   "Testing and debugging",
   "Performance and refactoring",
   "Final mastery project"
  ]
 },
 {
  "title": "Become a Full Stack Developer",
  "instructor": "Caspe",
  "category": "Development",
  "rating": 4.8,
  "price": 49.99,
  "color1": "#00c6ff",
  "color2": "#0072ff",
  "icon": "JS",
  "level": "Intermediate",
  "duration": "40 hours",
  "lessons": 110,
  "description": "Learn the whole stack: front-end interfaces, server-side logic, databases and deployment, all in one guided path.",
  "outcomes": [
   "Build responsive front-end interfaces",
   "Create secure back-end APIs",
   "Design and query relational databases",
   "Deploy a full application"
  ],
  "modules": [
   "Front-end foundations",
   "JavaScript in depth",
   "Server-side programming",
   "Databases and SQL",
   "Authentication and security",
   "Deployment and capstone"
  ]
 },
 {
  "title": "UI/UX Design Fundamentals",
  "instructor": "Mira",
  "category": "Design",
  "rating": 4.7,
  "price": 44.99,
  "color1": "#f953c6",
  "color2": "#b91d73",
  "icon": "Aa",
  "level": "Beginner",
  "duration": "18 hours",
  "lessons": 48,
  "description": "Learn how to research users, sketch ideas and design interfaces that are easy and pleasant to use.",
  "outcomes": [
   "Run simple user research",
   "Sketch and prototype ideas quickly",
   "Choose colors, type and layout with purpose",
   "Test designs with real users"
  ],
  "modules": [
   "Design thinking basics",
   "User research",
   "Wireframes and prototypes",
   "Visual design",
   "Usability testing"
  ]
 },
 {
  "title": "Digital Marketing Essentials",
  "instructor": "Caspe",
  "category": "Marketing",
  "rating": 4.6,
  "price": 34.99,
  "color1": "#f7971e",
  "color2": "#ffd200",
  "icon": "%",
  "level": "Beginner",
  "duration": "14 hours",
  "lessons": 40,
  "description": "Understand the main online marketing channels and learn to plan, run and measure a simple campaign.",
  "outcomes": [
   "Plan a marketing campaign",
   "Understand SEO and content basics",
   "Run social and email campaigns",
   "Read analytics and improve results"
  ],
  "modules": [
   "Marketing foundations",
   "SEO and content",
   "Social media marketing",
   "Email marketing",
   "Analytics and reporting"
  ]
 },
 {
  "title": "Python for Data Analysis",
  "instructor": "Ravi",
  "category": "Development",
  "rating": 4.9,
  "price": 54.99,
  "color1": "#4776e6",
  "color2": "#8e54e9",
  "icon": "Py",
  "level": "Intermediate",
  "duration": "30 hours",
  "lessons": 72,
  "description": "Use Python to clean, explore and visualize data, and turn raw numbers into clear findings.",
  "outcomes": [
   "Clean and prepare messy data",
   "Analyze data with pandas",
   "Create charts that tell a story",
   "Present clear findings"
  ],
  "modules": [
   "Python refresher",
   "NumPy and pandas",
   "Data cleaning",
   "Visualization",
   "Statistics basics",
   "Final data project"
  ]
 },
 {
  "title": "Project Management Essentials",
  "instructor": "Lena",
  "category": "Business",
  "rating": 4.7,
  "price": 42.99,
  "color1": "#0f2027",
  "color2": "#2c5364",
  "icon": "PM",
  "level": "Beginner",
  "duration": "16 hours",
  "lessons": 44,
  "description": "Learn the core tools of project management: planning, scheduling, managing risk and leading a team to deliver on time.",
  "outcomes": [
   "Define scope, goals and deliverables",
   "Build schedules and budgets",
   "Identify and manage risks",
   "Lead and communicate with your team"
  ],
  "modules": [
   "Project basics",
   "Planning and scope",
   "Scheduling and budgeting",
   "Risk and quality",
   "Leading the team"
  ]
 }
];

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const reduceMotion = matchMedia('(prefers-reduced-motion:reduce)').matches;
const state = { user: null, enrolled: new Set(), live: false };

/* ---------- page transitions between pages ---------- */
function go(url) { document.body.classList.add('leaving'); setTimeout(() => { location.href = url; }, 380); }
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]'); if (!a) return;
  const h = a.getAttribute('href');
  if (!h || h.startsWith('#') || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey) return;
  if (/^(https?:)?\/\//.test(h) || /^(mailto|tel):/.test(h)) return;
  e.preventDefault(); go(h);
});
addEventListener('pageshow', e => { if (e.persisted) document.body.classList.remove('leaving'); });

/* ---------- 1. THEME SWITCH ---------- */
let DOT = '255,255,255', LINE = '46,229,157';
function readColors() {
  const cs = getComputedStyle(root);
  DOT  = cs.getPropertyValue('--dot-rgb').trim()   || DOT;
  LINE = cs.getPropertyValue('--green-rgb').trim() || LINE;
}
$('#themeBtn').addEventListener('click', () => {
  const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  root.setAttribute('data-theme', next);
  try { localStorage.setItem('lms-theme', next); } catch (e) {}
  readColors();
});
readColors();

/* ---------- 2. SIGNED-IN STATE IN THE NAVBAR ---------- */
function applyUser() {
  const u = state.user;
  $$('.guest-links,.guest-m').forEach(el => el.hidden = !!u);
  $$('.user-links,.user-m').forEach(el => el.hidden = !u);
  if (u) {
    const first = u.name.split(' ')[0];
    $('#userName').textContent = first;
    $('#userAv').textContent = u.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  }
}
function refreshEnrollButtons() {
  $$('.enroll').forEach(b => {
    const done = state.user && state.enrolled.has(+b.dataset.id);
    b.classList.toggle('done', !!done);
    b.textContent = done ? 'Enrolled ✓' : 'View course';
  });
}
LMS.me().then(d => {
  state.user = d.user || null;
  state.enrolled = new Set((d.enrollments || []).map(e => e.course_id));
  applyUser(); refreshEnrollButtons();
});
$('#logoutBtn').addEventListener('click', async () => {
  try { await LMS.logout(); } catch (e) {}
  state.user = null; state.enrolled.clear();
  applyUser(); refreshEnrollButtons();
  LMS.toast('You have been signed out.');
});

/* ---------- 3. COURSES (box grid, loaded from the database) ---------- */
const grid = $('#grid');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function skeletons() {
  grid.innerHTML = Array.from({ length: 4 }, () => `
    <article class="course skel"><div class="art"></div>
      <div class="info"><i style="width:80%"></i><i style="width:50%"></i><i style="width:35%"></i></div></article>`).join('');
}
function courseHTML(c) {
  return `
  <article class="course pre" tabindex="0" role="button" data-id="${c.id || 0}" data-cat="${esc(c.category)}" data-title="${esc(c.title.toLowerCase())}">
    <div class="art" style="background:linear-gradient(135deg,${esc(c.color1)},${esc(c.color2)})">
      <span class="cat">${esc(c.category)}</span><b>${esc(c.icon)}</b>
    </div>
    <div class="info">
      <h3>${esc(c.title)}</h3>
      <div class="meta"><span>${esc(c.instructor)}</span><span class="rate">&#9733; ${Number(c.rating).toFixed(1)}</span></div>
      <div class="foot">
        <div class="price">Free</div>
        <button class="enroll" type="button" data-id="${c.id || 0}">View course</button>
      </div>
    </div>
  </article>`;
}

const cardIO = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const card = e.target, i = $$('.course').indexOf(card) % 4;
    card.style.animationDelay = (i * 0.1) + 's';
    card.classList.remove('pre'); card.classList.add('pop');
    cardIO.unobserve(card);
  });
}, { threshold: 0.12 });

const cur = $('#cursor');
function hoverCursor(els) {
  els.forEach(el => {
    el.addEventListener('mouseenter', () => cur.classList.add('big'));
    el.addEventListener('mouseleave', () => cur.classList.remove('big'));
  });
}
function bindCourseEffects() {
  $$('.course').forEach(card => {
    cardIO.observe(card);
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      card.style.transform = `perspective(900px) rotateY(${x * 9}deg) rotateX(${-y * 9}deg) translateY(-6px)`;
    });
    card.addEventListener('mouseleave', () => card.style.transform = '');
  });
  hoverCursor($$('.course'));
}

async function loadCourses() {
  skeletons();
  let list = null;
  try {
    const r = await LMS.get('courses.php');
    if (r.ok && Array.isArray(r.json.courses) && r.json.courses.length) list = r.json.courses;
  } catch (e) { /* backend not running: use the built-in list */ }
  state.live = !!list;
  state.list = list || FALLBACK_COURSES.map((c, i) => ({ id: 0, ...c }));
  grid.innerHTML = state.list.map(courseHTML).join('');
  window.LMS_COURSES = state.list;
  document.dispatchEvent(new CustomEvent('lms:courses', { detail: state.list }));   /* used by the learning paths */
  bindCourseEffects(); refreshEnrollButtons();
}
loadCourses();

/* click a course (or press Enter) -> detail pop-up */
function openCourse(card) {
  const idx = $$('.course:not(.skel)').indexOf(card);
  const c = state.list[idx]; if (!c) return;
  CourseModal.open(c, card, {
    user: state.user, enrolled: state.enrolled, live: state.live,
    onEnrolled: id => { state.enrolled.add(id); refreshEnrollButtons(); }
  });
}
grid.addEventListener('click', e => { const card = e.target.closest('.course:not(.skel)'); if (card) openCourse(card); });
grid.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { const card = e.target.closest('.course:not(.skel)'); if (card) { e.preventDefault(); openCourse(card); } } });

/* filter tabs + search */
let filter = 'all', query = '';
function applyFilter() {
  let shown = 0;
  $$('.course:not(.skel)').forEach(el => {
    const ok = (filter === 'all' || el.dataset.cat === filter) && el.dataset.title.includes(query);
    el.classList.toggle('hide', !ok);
    if (ok) {
      shown++;
      el.classList.remove('pre', 'pop'); void el.offsetWidth;
      el.style.animationDelay = (shown * 0.07) + 's';
      el.classList.add('pop');
    }
  });
  $('#empty').style.display = shown ? 'none' : 'block';
}
$('#tabs').addEventListener('click', e => {
  const b = e.target.closest('.tab'); if (!b) return;
  $$('.tab').forEach(t => t.classList.remove('on'));
  b.classList.add('on'); filter = b.dataset.f; applyFilter();
});
$('#search').addEventListener('input', e => { query = e.target.value.trim().toLowerCase(); applyFilter(); });

/* ---------- 4. HEADLINE WORD-BY-WORD REVEAL ---------- */
(function () {
  const h = $('#headline'); let i = 0;
  const wrapWords = node => {
    const words = node.textContent.trim().split(/\s+/);
    node.innerHTML = '';
    words.forEach(w => {
      const o = document.createElement('span'); o.className = 'w';
      const s = document.createElement('span'); s.textContent = w;
      s.style.animationDelay = (0.15 + i++ * 0.09) + 's';
      o.appendChild(s); node.appendChild(o);
    });
  };
  [...h.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const frag = document.createElement('span'); frag.textContent = n.textContent;
      h.replaceChild(frag, n); wrapWords(frag); frag.replaceWith(...frag.childNodes);
    } else if (n.classList && n.classList.contains('grad')) {
      wrapWords(n); n.classList.remove('grad');
      $$('.w span', n).forEach(x => x.classList.add('grad'));
    }
  });
})();

/* ---------- 5. SCROLL ANIMATIONS ---------- */
/* 5a. boxes slide in one after another */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) {
    const el = e.target; el.classList.add('in'); io.unobserve(el);
    setTimeout(() => el.classList.add('done'), 1700);   /* frees hover transitions after the reveal */
  }
}), { threshold: 0.12 });
$$('[data-stagger]').forEach(box => [...box.children].forEach((c, i) => {
  c.classList.add('rv'); c.style.transitionDelay = (i * 0.11) + 's';
}));
$$('.rv').forEach(el => io.observe(el));

/* 5b. every section "slides" into view as you scroll to the next one */
const secIO = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) {
    const el = e.target; el.classList.add('in'); secIO.unobserve(el);
    setTimeout(() => el.classList.add('done'), 1800);
  }
}), { threshold: 0.06, rootMargin: '0px 0px -8% 0px' });
$$('main > section').forEach(sec => { if (sec.id !== 'home') { sec.classList.add('sec-reveal'); secIO.observe(sec); } });

/* 5c. dot navigation on the right edge */
const SECTIONS = [['home', 'Home'], ['solutions', 'Solutions'], ['features', 'Features'], ['tour', 'Product tour'], ['steps', 'How it works'],
                  ['courses', 'Courses'], ['paths', 'Learning paths'], ['reviews', 'Reviews'], ['faq', 'FAQ'], ['demo', 'Request a demo']];
(function () {
  const nav = document.createElement('nav');
  nav.className = 'dotnav'; nav.setAttribute('aria-label', 'Page sections');
  nav.innerHTML = SECTIONS.map(([id, label]) => `<a href="#${id}" data-id="${id}" aria-label="${label}"><span>${label}</span></a>`).join('');
  document.body.appendChild(nav);
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    $$('a', nav).forEach(a => a.classList.toggle('on', a.dataset.id === e.target.id));
    $$('#links a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  SECTIONS.forEach(([id]) => { const s = document.getElementById(id); if (s) spy.observe(s); });
})();

/* ---------- 6. COUNT-UP NUMBERS ---------- */
const countIO = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const el = e.target, end = +el.dataset.count, t0 = performance.now();
  (function tick(t) {
    const p = Math.min((t - t0) / 1600, 1);
    el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
  countIO.unobserve(el);
}), { threshold: 0.6 });
$$('[data-count]').forEach(el => countIO.observe(el));

/* ---------- 7. PRODUCT TOUR SLIDER ---------- */
(function () {
  const track = $('#slides'), slides = $$('.slide', track), dotsBox = $('#dots'), box = $('#slider');
  let idx = 0, timer;
  slides.forEach((_, i) => {
    const d = document.createElement('button');
    d.className = 'dot' + (i === 0 ? ' on' : '');
    d.setAttribute('aria-label', 'Go to slide ' + (i + 1));
    d.onclick = () => { go2(i); restart(); };
    dotsBox.appendChild(d);
  });
  function go2(i) {
    idx = (i + slides.length) % slides.length;
    track.style.transform = `translateX(-${idx * 100}%)`;
    slides.forEach((s, n) => s.classList.toggle('active', n === idx));
    $$('.dot', dotsBox).forEach((d, n) => d.classList.toggle('on', n === idx));
  }
  const restart = () => { clearInterval(timer); timer = setInterval(() => go2(idx + 1), 6000); };
  $('#next').onclick = () => { go2(idx + 1); restart(); };
  $('#prev').onclick = () => { go2(idx - 1); restart(); };
  box.addEventListener('mouseenter', () => clearInterval(timer));
  box.addEventListener('mouseleave', restart);
  let x0 = null;
  box.addEventListener('pointerdown', e => x0 = e.clientX);
  box.addEventListener('pointerup', e => {
    if (x0 === null) return;
    const dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) { go2(idx + (dx < 0 ? 1 : -1)); restart(); }
  });
  restart();
})();

/* ---------- 8. CAROUSELS (testimonials: arrows, drag, progress) ---------- */
$$('[data-carousel]').forEach(box => {
  const track = $('.car-track', box), bar = $('.car-bar i', box);
  const prev = $('.arrow[data-dir="-1"]', box), next = $('.arrow[data-dir="1"]', box);
  const visible = () => [...track.children].filter(c => c.offsetParent !== null);
  function update() {
    const max = track.scrollWidth - track.clientWidth;
    box.classList.toggle('no-scroll', max <= 2);
    if (prev) prev.disabled = track.scrollLeft <= 2;
    if (next) next.disabled = track.scrollLeft >= max - 2;
    if (bar) {
      const w = Math.max(14, (track.clientWidth / track.scrollWidth) * 100);
      bar.style.width = w + '%';
      bar.style.marginLeft = (max > 0 ? (track.scrollLeft / max) * (100 - w) : 0) + '%';
    }
  }
  function slide(dir) {
    const cards = visible(); if (!cards.length) return;
    const step = cards[0].getBoundingClientRect().width + 24;
    const perPage = Math.max(1, Math.floor(track.clientWidth / step));
    track.scrollBy({ left: dir * step * perPage, behavior: 'smooth' });
  }
  if (prev) prev.onclick = () => slide(-1);
  if (next) next.onclick = () => slide(1);
  track.addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  new ResizeObserver(update).observe(track);
  update();
  let down = false, sx = 0, sl = 0, moved = false;
  track.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.target.closest('input,button,a,select,textarea')) return;
    down = true; moved = false; sx = e.clientX; sl = track.scrollLeft;
  });
  addEventListener('pointermove', e => {
    if (!down) return;
    const dx = e.clientX - sx;
    if (!moved && Math.abs(dx) > 6) { moved = true; track.classList.add('dragging'); }
    if (moved) track.scrollLeft = sl - dx;
  });
  addEventListener('pointerup', () => { if (!down) return; down = false; track.classList.remove('dragging'); });
});

/* ---------- 10. DEMO REQUEST FORM (saved in the database) ---------- */
(function () {
  const form = $('#demoForm'), note = $('#formNote');
  const emailOK = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  $$('input,select,textarea', form).forEach(f => f.addEventListener('input', () => f.classList.remove('invalid')));
  form.addEventListener('submit', async e => {
    e.preventDefault();
    note.className = 'form-note'; note.textContent = '';
    let ok = true;
    $$('input[required],select[required]', form).forEach(f => {
      const bad = !f.value.trim() || (f.type === 'email' && !emailOK(f.value));
      f.classList.toggle('invalid', bad); if (bad) ok = false;
    });
    if (!ok) { note.className = 'form-note err'; note.textContent = 'Please fill in the highlighted fields.'; return; }

    const btn = $('button[type=submit]', form), label = btn.innerHTML;
    btn.disabled = true; btn.textContent = 'Sending...';
    try {
      const r = await LMS.post('demo.php', Object.fromEntries(new FormData(form)));
      if (r.ok) {
        form.reset(); note.textContent = r.json.message; LMS.toast(r.json.message);
      } else {
        note.className = 'form-note err';
        if (r.json.errors) Object.keys(r.json.errors).forEach(n => { const f = form.elements[n]; if (f) f.classList.add('invalid'); });
        note.textContent = r.json.message || 'Something went wrong. Please try again.';
      }
    } catch (err) {
      note.className = 'form-note err';
      note.textContent = 'Could not reach the server. Make sure Apache and MySQL are running in XAMPP.';
    }
    btn.disabled = false; btn.innerHTML = label;
  });
})();

$('#newsForm').addEventListener('submit', e => {
  e.preventDefault();
  e.target.querySelector('button').textContent = '✓';
  e.target.reset();
});

/* ---------- 11. NAVBAR, PROGRESS, BACK TO TOP, PARALLAX ---------- */
const hdr = $('#top'), prog = $('#progress'), totop = $('#totop');
addEventListener('scroll', () => {
  hdr.classList.toggle('scrolled', scrollY > 30);
  totop.classList.toggle('show', scrollY > 700);
  const h = root.scrollHeight - innerHeight;
  prog.style.width = (h > 0 ? (scrollY / h) * 100 : 0) + '%';
  if (scrollY < 1200 && !reduceMotion) $$('.blob').forEach((b, i) => b.style.setProperty('--py', (scrollY * (i ? -.08 : .12)) + 'px'));
}, { passive: true });
totop.onclick = () => scrollTo({ top: 0, behavior: 'smooth' });
$('#burger').onclick = () => $('#links').classList.toggle('open');
$$('#links a').forEach(a => a.addEventListener('click', () => $('#links').classList.remove('open')));

/* ---------- 12. CURSOR + CARD SPOTLIGHT ---------- */
addEventListener('mousemove', e => { cur.style.left = e.clientX + 'px'; cur.style.top = e.clientY + 'px'; });
hoverCursor($$('a,button,.step,.card,summary'));
$$('.card').forEach(c => c.addEventListener('mousemove', e => {
  const r = c.getBoundingClientRect();
  c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
  c.style.setProperty('--my', (e.clientY - r.top) + 'px');
}));

/* ---------- 13. HERO PARTICLE NETWORK ---------- */
(function () {
  const cv = $('#net'), ctx = cv.getContext('2d');
  let W, H, pts = [], mouse = { x: -999, y: -999 };
  function size() {
    W = cv.width = cv.offsetWidth; H = cv.height = cv.offsetHeight;
    const n = Math.min(110, Math.floor(W * H / 14000));
    pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 }));
  }
  addEventListener('resize', size); size();
  cv.parentElement.addEventListener('mousemove', e => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  cv.parentElement.addEventListener('mouseleave', () => mouse.x = mouse.y = -999);
  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (const p of pts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
      if (d < 120) { p.x += dx / d * 1.6; p.y += dy / d * 1.6; }
      ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, 6.283);
      ctx.fillStyle = `rgba(${DOT},.7)`; ctx.fill();
    }
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < 130) {
        ctx.strokeStyle = `rgba(${LINE},${.28 * (1 - d / 130)})`; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }
    if (!reduceMotion) requestAnimationFrame(draw);
  }
  draw();
})();
