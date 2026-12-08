import { crudPage, all, find, esc, statusBadge } from '../crud.js';
import { money } from '../main.js';
const app = document.getElementById('app'), BG = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];
export const age = (dob) => dob ? Math.floor((Date.now() - new Date(dob)) / 31557600000) : '';
const inUse = (id) => ['appointments', 'admissions', 'invoices'].some(c => all(c).some(r => r.patientId === id));
if (app?.dataset.view === 'profile') {
  const p = find('patients', new URLSearchParams(location.search).get('id'));
  const tbl = (h, rows) => rows.length ? `<div class="table-wrap"><table class="table"><thead><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '<div class="card empty-state"><p>Nothing recorded yet.</p></div>';
  const dn = (id) => esc(find('doctors', id)?.name ?? '-');
  app.innerHTML = !p ? '<div class="card empty-state"><h3>Patient not found</h3><a class="btn btn-primary" href="patients.html">Back to patients</a></div>' : `
  <div class="profile-head"><span class="avatar">${esc(p.name.split(' ').map(w => w[0]).join('').slice(0, 2))}</span><div><h1 style="margin:0;font-size:1.5rem">${esc(p.name)}</h1><p style="margin:0">${p.id} · ${esc(p.gender || 'Gender not set')}${p.dob ? ', ' + age(p.dob) + ' years' : ''}</p></div><a class="btn btn-secondary" style="margin-left:auto" href="patients.html">Back</a></div>
  <div class="card"><div class="tabs" role="tablist">${['Overview', 'Medical history', 'Appointments', 'Admissions', 'Billing'].map((t, i) => `<button class="tab" role="tab" id="t${i}" aria-controls="p${i}" aria-selected="${i === 0}">${t}</button>`).join('')}</div>
  <div class="tabpanel" id="p0" role="tabpanel"><dl class="dl">${[['Date of birth', p.dob], ['Phone', p.phone], ['Email', p.email], ['Address', p.address], ['Emergency contact', p.emergencyContact], ['Blood group', p.bloodGroup], ['Allergies', p.allergies]].map(([k, v]) => `<dt>${k}</dt><dd>${esc(v || '-')}</dd>`).join('')}</dl></div>
  <div class="tabpanel" id="p1" role="tabpanel" hidden>${tbl(['Date', 'Doctor', 'Diagnosis'], all('medicalRecords').filter(r => r.patientId === p.id).map(r => [r.date, dn(r.doctorId), esc(r.diagnosis)]))}</div>
  <div class="tabpanel" id="p2" role="tabpanel" hidden>${tbl(['Date', 'Time', 'Doctor', 'Status'], all('appointments').filter(a => a.patientId === p.id).map(a => [a.date, a.time, dn(a.doctorId), statusBadge(a.status)]))}</div>
  <div class="tabpanel" id="p3" role="tabpanel" hidden>${tbl(['Date', 'Reason', 'Doctor', 'Status'], all('admissions').filter(a => a.patientId === p.id).map(a => [a.date, esc(a.reason), dn(a.doctorId), statusBadge(a.status)]))}</div>
  <div class="tabpanel" id="p4" role="tabpanel" hidden>${tbl(['Invoice', 'Date', 'Total', 'Balance', 'Status'], all('invoices').filter(i => i.patientId === p.id).map(i => [i.id, i.date, money(i.total), money(i.total - i.paid), `<span class="badge">${i.status}</span>`]))}</div></div>`;
} else if (app) crudPage({ el: app, title: 'Patients', noun: 'Patient', desc: 'Register patients, update details and open full profiles.', col: 'patients', prefix: 'PAT',
  search: r => `${r.id} ${r.name} ${r.phone} ${r.email}`, csvKeys: ['id', 'name', 'dob', 'gender', 'phone', 'email', 'address', 'emergencyContact', 'bloodGroup', 'allergies'],
  viewHref: r => `patient-details.html?id=${r.id}`,
  columns: [{ label: 'ID', render: r => r.id }, { label: 'Name', render: r => `<strong>${esc(r.name)}</strong>` }, { label: 'Age', render: r => age(r.dob) || '-' }, { label: 'Gender', render: r => esc(r.gender || '-') }, { label: 'Phone', render: r => esc(r.phone) }, { label: 'Blood', render: r => esc(r.bloodGroup || '-') }],
  filters: [{ label: 'All genders', get: r => r.gender, options: () => ['Female', 'Male', 'Other'] }, { label: 'All blood groups', get: r => r.bloodGroup, options: () => BG }],
  fields: [{ name: 'name', label: 'Full name', required: true }, { name: 'dob', label: 'Date of birth', type: 'date', required: true, max: new Date().toISOString().slice(0, 10) },
    { name: 'gender', label: 'Gender', type: 'select', required: true, options: () => ['Female', 'Male', 'Other'].map(x => [x, x]) }, { name: 'phone', label: 'Phone', type: 'tel', required: true },
    { name: 'email', label: 'Email', type: 'email' }, { name: 'bloodGroup', label: 'Blood group', type: 'select', options: () => BG.map(x => [x, x]) },
    { name: 'address', label: 'Address', full: true }, { name: 'emergencyContact', label: 'Emergency contact', full: true }, { name: 'allergies', label: 'Allergies', type: 'textarea' }],
  hooks: { canDelete: r => inUse(r.id) ? 'This patient has appointments, admissions or invoices and cannot be deleted.' : '' } });
