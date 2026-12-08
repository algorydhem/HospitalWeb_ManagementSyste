// Patient portal shell: demo session guard + top navigation. Demo only, not real security.
import { getSession, logout } from './demo-auth.js';
import { esc } from './main.js';
const s = getSession();
if (!s || s.role !== 'Patient') location.replace('../login.html');
else {
  const L = [['dashboard', 'Dashboard'], ['appointments', 'Appointments'], ['medical-records', 'Records'], ['prescriptions', 'Prescriptions'], ['lab-reports', 'Lab reports'], ['billing', 'Billing'], ['profile', 'Profile']];
  const main = document.getElementById('content'); main.classList.add('container', 'portal-main');
  const h = document.createElement('header'); h.className = 'site-header';
  h.innerHTML = `<div class="container nav"><a class="logo" href="dashboard.html"><svg viewBox="0 0 34 34" aria-hidden="true"><rect width="34" height="34" rx="9" fill="#7158E8"/><path d="M14 8h6v6h6v6h-6v6h-6v-6H8v-6h6z" fill="#fff"/></svg>MediCore <span class="brand-sub">AuroraCare</span></a>
    <button class="btn btn-ghost nav-toggle" data-nav-toggle aria-expanded="false" aria-controls="pn">Menu</button>
    <nav aria-label="Patient portal"><ul class="nav-links" id="pn" data-nav>${L.map(([h, t]) => `<li><a href="${h}.html">${t}</a></li>`).join('')}<li><button class="btn btn-ghost btn-sm" id="plo">Log out (${esc(s.name.split(' ')[0])})</button></li></ul></nav></div>`;
  document.body.prepend(h); document.getElementById('plo').onclick = () => { logout(); location.href = '../login.html'; };
  const note = document.createElement('p'); note.className = 'badge badge-warning'; note.style.cssText = 'margin:0 0 16px'; note.textContent = 'Demo portal: fictional data, simulated login, not real security.'; main.prepend(note);
}
