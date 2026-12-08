// Public 6-step booking: department, doctor, date, time, details, review. Saves to LocalStorage.
import { all, find, add, update, nextId, read, write } from './storage.js';
import { toast, esc, confirmDialog } from './main.js';
import { validateForm, required, email, phone } from './validation.js';
import { avatar, deptName } from './site.js';
const root = document.getElementById('booking'), hist = document.getElementById('history');
const S = { step: 1, dept: '', doctor: '', date: '', time: '', rid: '', info: {} };
const STEPS = ['Department', 'Doctor', 'Date', 'Time', 'Your details', 'Review'];
const SLOTS = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00'];
const DAY = (d) => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(d + 'T00:00').getDay()];
const iso = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
const taken = (doc, date, t) => all('appointments').some(a => a.doctorId === doc && a.date === date && a.time === t && !['Cancelled', 'No Show'].includes(a.status) && a.id !== S.rid);
const doc = () => find('doctors', S.doctor);
const pre = q => new URLSearchParams(location.search).get(q);
if (pre('doctor') && doc()) { }
if (find('doctors', pre('doctor'))) { S.doctor = pre('doctor'); S.dept = doc().departmentId; S.step = 3; }

function body() {
  const d = doc();
  if (S.step === 1) return `<h2>Select a department</h2><div class="grid g2">${all('departments').map(x => `<button class="choice" data-dept="${x.id}" aria-pressed="${S.dept === x.id}"><strong>${esc(x.name)}</strong></button>`).join('')}</div>`;
  if (S.step === 2) return `<h2>Select a doctor</h2><div class="grid g2">${all('doctors').filter(x => x.departmentId === S.dept).map(x => `<button class="choice" data-doc="${x.id}" aria-pressed="${S.doctor === x.id}">${avatar(x.name)}<span><strong>${esc(x.name)}</strong><br><small>${esc(x.days.join(', '))}</small></span></button>`).join('') || '<p>No doctors in this department yet.</p>'}</div>`;
  if (S.step === 3) { const days = Array.from({ length: 21 }, (_, i) => iso(i + 1)).filter(x => d.days.includes(DAY(x))).slice(0, 10);
    return `<h2>Select a date with ${esc(d.name)}</h2><div class="chips">${days.map(x => `<button class="choice" data-date="${x}" aria-pressed="${S.date === x}">${DAY(x)}, ${x}</button>`).join('')}</div>`; }
  if (S.step === 4) return `<h2>Select a time on ${S.date}</h2><div class="chips">${SLOTS.map(t => `<button class="choice" data-time="${t}" aria-pressed="${S.time === t}" ${taken(S.doctor, S.date, t) ? 'disabled' : ''}>${t}</button>`).join('')}</div><p style="margin-top:12px">Crossed-out times are already booked.</p>`;
  if (S.step === 5) { const i = S.info; return `<h2>Your details</h2><form id="info" novalidate>${[['name', 'Full name', 'text'], ['phone', 'Phone', 'tel'], ['email', 'Email', 'email']].map(([n, l, t]) => `<div class="field"><label for="f-${n}">${l}</label><input class="input" id="f-${n}" name="${n}" type="${t}" value="${esc(i[n] || '')}"><span class="field-error" role="alert"></span></div>`).join('')}
    <div class="field"><label for="f-type">Visit type</label><select class="select" id="f-type" name="type"><option>Consultation</option><option>Follow-up</option></select></div></form>`; }
  const i = S.info; return `<h2>Review and confirm</h2><dl class="summary"><dt>Doctor</dt><dd>${esc(d.name)}</dd><dt>Department</dt><dd>${esc(deptName(S.dept))}</dd><dt>When</dt><dd>${S.date} at ${S.time}</dd><dt>Patient</dt><dd>${esc(i.name)}</dd><dt>Contact</dt><dd>${esc(i.phone)}, ${esc(i.email)}</dd><dt>Visit type</dt><dd>${esc(i.type)}</dd></dl>`;
}
function draw() {
  if (!root) return;
  root.innerHTML = `<ol class="stepper">${STEPS.map((s, n) => `<li class="${n + 1 < S.step ? 'done' : n + 1 === S.step ? 'current' : ''}">${n + 1}. ${s}</li>`).join('')}</ol>${S.rid ? '<p class="badge badge-warning">Rescheduling an existing booking</p>' : ''}<div class="card">${body()}<div class="step-actions"><button class="btn btn-secondary" data-back ${S.step === 1 ? 'hidden' : ''}>Back</button><button class="btn btn-primary" data-next>${S.step === 6 ? 'Confirm booking' : 'Continue'}</button></div></div>`;
}
const ready = () => [0, S.dept, S.doctor, S.date, S.time][S.step - 1] !== '' ;
root?.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.dept) { if (S.dept !== b.dataset.dept) S.doctor = ''; S.dept = b.dataset.dept; draw(); }
  else if (b.dataset.doc) { S.doctor = b.dataset.doc; S.date = S.time = ''; draw(); }
  else if (b.dataset.date) { S.date = b.dataset.date; S.time = ''; draw(); }
  else if (b.dataset.time) { S.time = b.dataset.time; draw(); }
  else if ('back' in b.dataset) { S.step--; draw(); }
  else if ('next' in b.dataset) next();
});
function next() {
  const need = { 1: S.dept, 2: S.doctor, 3: S.date, 4: S.time }[S.step];
  if (S.step < 5 && !need) return toast('Please make a selection to continue.', 'warning');
  if (S.step === 5) { const f = document.getElementById('info');
    if (!validateForm(f, { name: [required('Full name')], phone: [required('Phone'), phone], email: [required('Email'), email] })) return;
    S.info = Object.fromEntries(new FormData(f)); }
  if (S.step === 6) return confirmBooking();
  S.step++; draw();
}
function confirmBooking() {
  if (taken(S.doctor, S.date, S.time)) { toast('That time was just taken. Please pick another.', 'error'); S.step = 4; return draw(); }
  const i = S.info; let p = all('patients').find(x => x.email.toLowerCase() === i.email.toLowerCase());
  if (!p) p = add('patients', { id: nextId('patients', 'PAT'), name: i.name, dob: '', gender: '', phone: i.phone, email: i.email, address: '', emergencyContact: '', bloodGroup: '', allergies: '' });
  const rec = { patientId: p.id, doctorId: S.doctor, departmentId: S.dept, date: S.date, time: S.time, type: i.type, status: 'Pending' };
  const a = S.rid ? update('appointments', S.rid, rec) : add('appointments', { id: nextId('appointments', 'APT'), ...rec });
  write('myBookings', [...new Set([...read('myBookings', []), a.id])]);
  root.innerHTML = `<div class="card empty-state"><h2>Booking confirmed</h2><p>Reference ${a.id}: ${S.date} at ${S.time} with ${esc(doc().name)}.</p><a class="btn btn-primary" href="appointments.html">Book another</a></div>`;
  toast(S.rid ? 'Appointment rescheduled.' : 'Appointment booked.'); history();
}
function history() {
  if (!hist) return;
  const rows = all('appointments').filter(a => read('myBookings', []).includes(a.id));
  hist.innerHTML = rows.length ? `<div class="table-wrap"><table class="table"><thead><tr><th>Ref</th><th>Doctor</th><th>When</th><th>Status</th><th>Actions</th></tr></thead><tbody>${rows.map(a => `<tr><td>${a.id}</td><td>${esc(find('doctors', a.doctorId)?.name)}</td><td>${a.date} ${a.time}</td><td><span class="badge ${a.status === 'Cancelled' ? 'badge-danger' : 'badge-info'}">${a.status}</span></td><td>${['Pending', 'Confirmed'].includes(a.status) ? `<button class="btn btn-secondary btn-sm" data-re="${a.id}">Reschedule</button> <button class="btn btn-ghost btn-sm" data-cx="${a.id}">Cancel</button>` : ''}</td></tr>`).join('')}</tbody></table></div>` : '<div class="card empty-state"><h3>No bookings yet</h3><p>Appointments you book on this device appear here.</p></div>';
}
hist?.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.cx && await confirmDialog({ title: 'Cancel appointment?', message: 'This frees the time slot for other patients.', confirmLabel: 'Cancel appointment', danger: true })) { update('appointments', b.dataset.cx, { status: 'Cancelled' }); toast('Appointment cancelled.'); history(); }
  if (b.dataset.re) { const a = find('appointments', b.dataset.re), p = find('patients', a.patientId);
    Object.assign(S, { rid: a.id, dept: a.departmentId, doctor: a.doctorId, date: '', time: '', step: 3, info: { name: p.name, phone: p.phone, email: p.email, type: a.type } }); draw(); root.scrollIntoView(); }
});
draw(); history();
