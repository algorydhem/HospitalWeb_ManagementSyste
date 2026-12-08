// Shared public-site layout + homepage/department rendering. Content comes from demo data only.
import { all, find } from './storage.js';
import { esc } from './main.js';

const P = { heart: 'M12 21s-7-4.5-9-9a5 5 0 019-3 5 5 0 019 3c-2 4.5-9 9-9 9z', brain: 'M9 4a3 3 0 00-3 3 3 3 0 00-2 5 3 3 0 003 4 3 3 0 006 0V4a3 3 0 00-4 0zM15 4a3 3 0 013 3 3 3 0 012 5 3 3 0 01-3 4', bone: 'M7 7l10 10M5 5a2 2 0 100 3 2 2 0 003 0 2 2 0 100-3M16 16a2 2 0 100 3 2 2 0 003 0 2 2 0 100-3', smile: 'M12 3a9 9 0 100 18 9 9 0 000-18zM8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01', sun: 'M12 7a5 5 0 100 10 5 5 0 000-10zM12 1v3M12 20v3M1 12h3M20 12h3', steth: 'M6 3v6a4 4 0 008 0V3M10 13v3a4 4 0 008 0v-2M18 12a2 2 0 100-4 2 2 0 000 4z', flower: 'M12 9a3 3 0 100 6 3 3 0 000-6zM12 3v3M12 18v3M3 12h3M18 12h3', ear: 'M7 9a5 5 0 0110 0c0 4-3 4-3 8a2 2 0 01-4 0M10 9a2 2 0 014 0' };
const KEYS = ['heart', 'brain', 'bone', 'smile', 'sun', 'steth', 'flower', 'ear'];
export const icon = (i) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[KEYS[i % 8]]}"/></svg>`;
export const avatar = (n, big) => `<span class="avatar${big ? ' lg' : ''}" aria-hidden="true">${esc(n.replace('Dr. ', '').split(' ').map(w => w[0]).join('').slice(0, 2))}</span>`;
export const deptName = (id) => find('departments', id)?.name ?? '';
const doctorPhotos = [
  'photo-1559839734-2b71ea197ec2', 'photo-1612349317150-e413f6a5b16d',
  'photo-1594824476967-48c8b964273f', 'photo-1582750433449-648ed127bb54'
];
export const doctorCard = (d) => {
  const index = Math.max(0, Number(d.id?.match(/\d+$/)?.[0] ?? 1) - 1) % doctorPhotos.length;
  const photo = `https://images.unsplash.com/${doctorPhotos[index]}?auto=format&fit=crop&w=160&h=160&q=80`;
  return `<article class="card doc-card"><div class="doc-top"><img class="doc-photo" src="${photo}" alt="Photo of ${esc(d.name)}" loading="lazy"><div><h3>${esc(d.name)}</h3><p class="doc-meta">${esc(deptName(d.departmentId))}</p></div></div>
  <p class="doc-meta">${esc(d.qualifications)}<br>${d.experience} years experience</p>
  <p class="doc-meta"><span class="badge badge-success">${esc(d.days.join(', '))}</span></p>
  <div class="doc-actions"><a class="btn btn-secondary btn-sm" href="doctor-details.html?id=${d.id}">View profile</a><a class="btn btn-primary btn-sm" href="appointments.html?doctor=${d.id}">Book appointment</a></div></article>`;
};
const deptCard = (d, i) => `<a class="card dept-card" href="doctors.html?dept=${d.id}"><span class="icon-box">${icon(i)}</span><h3>${esc(d.name)}</h3><p>${esc(d.description)}</p></a>`;

const logo = `<a class="logo" href="index.html"><svg viewBox="0 0 34 34" aria-hidden="true"><rect width="34" height="34" rx="9" fill="#7158E8"/><path d="M14 8h6v6h6v6h-6v6h-6v-6H8v-6h6z" fill="#fff"/></svg>MediCore <span class="brand-sub">AuroraCare</span></a>`;
const links = [['index', 'Home'], ['about', 'About'], ['departments', 'Departments'], ['doctors', 'Doctors'], ['contact', 'Contact']];
document.getElementById('site-header').outerHTML = `<header class="site-header"><div class="container nav">${logo}
  <button class="btn btn-ghost nav-toggle" data-nav-toggle aria-expanded="false" aria-controls="nav-links">Menu</button>
  <nav aria-label="Main"><ul class="nav-links" id="nav-links" data-nav>${links.map(([h, t]) => `<li><a href="${h}.html">${t}</a></li>`).join('')}</ul></nav>
  <div class="nav-cta"><a class="btn btn-secondary" href="login.html">Login</a><a class="btn btn-primary" href="appointments.html">Book appointment</a></div></div></header>`;
document.getElementById('site-footer').outerHTML = `<footer class="site-footer"><div class="container"><div class="footer-grid">
  <div>${logo}<p style="margin-top:12px">Healthcare, Connected.</p></div>
  <div><h4>Explore</h4><ul>${links.map(([h, t]) => `<li><a href="${h}.html">${t}</a></li>`).join('')}</ul></div>
  <div><h4>Patients</h4><ul><li><a href="appointments.html">Book appointment</a></li><li><a href="login.html">Patient login</a></li><li><a href="register.html">Register</a></li></ul></div>
  <div><h4>Contact</h4><ul><li>Emergency: 1122</li><li>info@medicore.example</li><li>Lahore, Pakistan</li></ul></div></div>
  <p class="copy">© 2026 MediCore – AuroraCare. Demonstration project with fictional data. Not a real hospital.</p></div></footer>`;

const page = document.body.dataset.page, depts = all('departments');
if (page === 'home') {
  document.getElementById('home-depts').innerHTML = depts.slice(0, 8).map(deptCard).join('');
  document.getElementById('home-docs').innerHTML = all('doctors').slice(0, 4).map(doctorCard).join('');
}
if (page === 'departments') document.getElementById('dept-list').innerHTML = depts.map(deptCard).join('');
