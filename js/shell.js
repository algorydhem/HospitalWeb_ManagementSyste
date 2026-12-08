// Builds the admin shell (sidebar, topbar, drawer) around <main id="content"> and enforces demo role access.
import { getSession, logout, canOpen } from './demo-auth.js';
import { svg } from './icons.js';
import { esc, initReveal } from './main.js';
const GROUPS = [
  ['Overview', [['dashboard', 'Dashboard', 'grid']]],
  ['Hospital operations', [['patients', 'Patients', 'users'], ['doctors', 'Doctors', 'steth'], ['departments', 'Departments', 'building'], ['appointments', 'Appointments', 'calendar'], ['admissions', 'Admissions', 'bed'], ['wards', 'Wards & Beds', 'bed'], ['discharges', 'Discharges', 'out']]],
  ['Clinical management', [['medical-records', 'Medical Records', 'file'], ['prescriptions', 'Prescriptions', 'file'], ['laboratory', 'Laboratory', 'flask'], ['pharmacy', 'Pharmacy', 'pill']]],
  ['Financial management', [['billing', 'Billing', 'card'], ['payments', 'Payments', 'coin'], ['expenses', 'Expenses', 'coin']]],
  ['Organization', [['staff', 'Staff Management', 'users'], ['attendance', 'Attendance', 'clock'], ['inventory', 'Inventory', 'box'], ['suppliers', 'Suppliers', 'truck'], ['reports', 'Reports & Analytics', 'chart']]],
  ['System', [['notifications', 'Notifications', 'bell'], ['settings', 'Settings', 'cog'], ['profile', 'My Profile', 'user']]]
];
const PHASE = { patients: 4, doctors: 4, departments: 4, appointments: 4, admissions: 4, wards: 4, discharges: 4, 'medical-records': 5, prescriptions: 5, laboratory: 5, pharmacy: 5, billing: 6, payments: 6, expenses: 6, staff: 6, attendance: 6, inventory: 6, suppliers: 6, reports: 6, notifications: 6, settings: 6, profile: 6 };
const s = getSession();
if (!s) location.replace('../login.html');
else if (s.role === 'Patient') location.replace('../portal/dashboard.html');
else build();

function build() {
  const main = document.getElementById('content'), slug = document.body.dataset.page, title = main.dataset.title;
  const allowed = canOpen(s.role, slug);
  const groups = GROUPS.map(([g, items]) => [g, items.filter(([sl]) => canOpen(s.role, sl))]).filter(([, i]) => i.length);
  const initials = s.name.split(' ').map(w => w[0]).join('').slice(0, 2);
  const app = document.createElement('div'); app.className = 'app';
  app.innerHTML = `<aside class="sidebar" id="sidebar" aria-label="Sidebar"><a class="logo" href="dashboard.html"><svg viewBox="0 0 34 34" width="34" height="34" aria-hidden="true"><rect width="34" height="34" rx="9" fill="#7158E8"/><path d="M14 8h6v6h6v6h-6v6h-6v-6H8v-6h6z" fill="#fff"/></svg>MediCore <span class="brand-sub">AuroraCare</span></a>
    <nav class="side-nav" aria-label="Admin">${groups.map(([g, items], n) => `<button class="nav-group-btn" aria-expanded="true" aria-controls="g${n}">${g}${svg('chev', 14)}</button><ul id="g${n}">${items.map(([sl, l, ic]) => `<li><a href="${sl}.html" ${sl === slug ? 'aria-current="page"' : ''}>${svg(ic)}${l}</a></li>`).join('')}</ul>`).join('')}</nav>
    <p class="demo-note"><strong>Demo only.</strong> Roles here are simulated and are not real security. Use fictional data.</p></aside><div class="scrim" id="scrim"></div>
  <div class="main-area"><header class="topbar"><button class="icon-btn menu-toggle" id="menu" aria-label="Open menu" aria-expanded="false" aria-controls="sidebar">${svg('menu')}</button>
    <div class="crumbs">MediCore / <strong>${esc(title)}</strong></div>
    <form class="top-search" id="gs" role="search"><label class="sr-only" for="gq">Search patients</label>${svg('search', 18)}<input class="input" id="gq" type="search" placeholder="Search patients"></form>
    <a class="icon-btn" href="notifications.html" aria-label="Notifications">${svg('bell')}</a>
    <div class="user"><button class="user-btn" id="ub" aria-expanded="false" aria-haspopup="true"><span class="avatar">${esc(initials)}</span><span class="who"><strong>${esc(s.name)}</strong><small>Demo role: ${esc(s.role)}</small></span></button>
      <div class="user-menu" id="um" hidden><p>Signed in as <strong>${esc(s.role)}</strong> (demo)</p><a href="profile.html">My profile</a><button id="lo">Log out</button></div></div></header></div>`;
  main.classList.add('content'); app.querySelector('.main-area').append(main); document.body.prepend(app);
  if (!allowed) main.innerHTML = `<div class="card empty-state"><h3>Not available for this demo role</h3><p>The ${esc(s.role)} role does not include ${esc(title)}. Log in as Admin to see everything.</p><a class="btn btn-primary" href="dashboard.html">Back to dashboard</a></div>`;
  else if (!main.children.length && PHASE[slug]) main.innerHTML = `<div class="page-head"><h1>${esc(title)}</h1><p>This module is built in Phase ${PHASE[slug]}.</p></div><div class="card empty-state"><h3>Coming soon</h3><p>The layout, navigation and data are ready for it.</p></div>`;
  initReveal(document);
  const sb = document.getElementById('sidebar'), sc = document.getElementById('scrim'), mb = document.getElementById('menu');
  const drawer = (o) => { sb.classList.toggle('open', o); sc.classList.toggle('open', o); mb.setAttribute('aria-expanded', o); };
  mb.onclick = () => drawer(!sb.classList.contains('open')); sc.onclick = () => drawer(false);
  app.querySelectorAll('.nav-group-btn').forEach(b => b.onclick = () => { const o = b.getAttribute('aria-expanded') === 'true'; b.setAttribute('aria-expanded', !o); document.getElementById(b.getAttribute('aria-controls')).hidden = o; });
  const ub = document.getElementById('ub'), um = document.getElementById('um');
  const menu = (o) => { um.hidden = !o; ub.setAttribute('aria-expanded', o); };
  ub.onclick = (e) => { e.stopPropagation(); menu(um.hidden); };
  document.addEventListener('click', () => menu(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { menu(false); drawer(false); } });
  document.getElementById('lo').onclick = () => { logout(); location.href = '../login.html'; };
  document.getElementById('gs').onsubmit = (e) => { e.preventDefault(); location.href = `patients.html?q=${encodeURIComponent(document.getElementById('gq').value)}`; };
}
