import { all, find } from './storage.js';
import { esc } from './main.js';
import { doctorCard, avatar, deptName } from './site.js';
const q = new URLSearchParams(location.search);
const list = document.getElementById('doc-list');
if (list) {
  const s = document.getElementById('doc-search'), f = document.getElementById('doc-dept');
  f.innerHTML = '<option value="">All departments</option>' + all('departments').map(d => `<option value="${d.id}">${esc(d.name)}</option>`).join('');
  f.value = q.get('dept') || '';
  const draw = () => {
    const t = s.value.trim().toLowerCase();
    const rows = all('doctors').filter(d => (!f.value || d.departmentId === f.value) && (!t || (d.name + deptName(d.departmentId) + d.qualifications).toLowerCase().includes(t)));
    list.innerHTML = rows.length ? rows.map(doctorCard).join('') : '<div class="empty-state card" style="grid-column:1/-1"><h3>No doctors found</h3><p>Try a different name or department.</p></div>';
  };
  s.addEventListener('input', draw); f.addEventListener('change', draw); draw();
}
const box = document.getElementById('doc-detail');
if (box) {
  const d = find('doctors', q.get('id'));
  box.innerHTML = d ? `<div class="card"><div class="doc-top">${avatar(d.name, true)}<div><h1 style="font-size:1.8rem;margin:0">${esc(d.name)}</h1><p class="doc-meta">${esc(deptName(d.departmentId))}</p></div></div>
    <dl class="summary" style="margin:24px 0"><dt>Qualifications</dt><dd>${esc(d.qualifications)}</dd><dt>Experience</dt><dd>${d.experience} years</dd><dt>Available</dt><dd>${esc(d.days.join(', '))}, ${esc(d.hours)}</dd><dt>Consultation fee</dt><dd>PKR ${d.fee.toLocaleString()}</dd></dl>
    <a class="btn btn-primary" href="appointments.html?doctor=${d.id}">Book appointment</a></div>`
    : '<div class="card empty-state"><h3>Doctor not found</h3><a class="btn btn-primary" href="doctors.html">Browse doctors</a></div>';
}
