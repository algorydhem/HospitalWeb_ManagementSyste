import { all, find, add, update, nextId, esc, dialog, toast, today } from '../crud.js';
import { admitted, dischargeAdmission } from './admissions.js';
const app = document.getElementById('app'), STATUSES = ['Available', 'Occupied', 'Reserved', 'Maintenance'];
function draw() {
  const beds = all('beds'), count = (s) => beds.filter(b => b.status === s).length;
  app.innerHTML = `<div class="page-head"><h1>Wards &amp; Beds</h1><p>Select a bed to allocate, reserve or release it.</p></div>
  <div class="legend" style="margin:0 0 16px">${STATUSES.map(s => `<span><span class="badge badge-${{ Available: 'success', Occupied: 'info', Reserved: 'warning', Maintenance: 'danger' }[s]}">${s}: ${count(s)}</span></span>`).join('')}</div>
  ${all('wards').map(w => `<section class="card" style="margin-bottom:20px"><h3>${esc(w.name)} <small style="color:var(--muted);font-weight:500">${esc(w.kind)}</small></h3><div class="bed-grid">${beds.filter(b => b.wardId === w.id).map(b => `<button class="bed ${b.status}" data-bed="${b.id}">Bed ${b.number}<small>${b.status}</small></button>`).join('')}</div></section>`).join('')}`;
}
function open(bed) {
  const adm = all('admissions').find(a => a.bedId === bed.id && a.status === 'Admitted'), ward = find('wards', bed.wardId);
  const act = { Available: ['alloc:Allocate patient', 'Reserved:Reserve', 'Maintenance:Mark maintenance'], Reserved: ['alloc:Allocate patient', 'Available:Release reservation'], Maintenance: ['Available:Mark available'], Occupied: ['release:Release bed (discharge)'] }[bed.status];
  const w = dialog(`<h3>${esc(ward.name)}, Bed ${bed.number}</h3><p>Status: <strong>${bed.status}</strong>${adm ? `<br>Patient: ${esc(find('patients', adm.patientId)?.name)} (${adm.id})` : ''}</p><div id="slot" class="row-actions">${act.map(a => `<button class="btn btn-secondary btn-sm" data-do="${a.split(':')[0]}">${a.split(':')[1]}</button>`).join('')}</div><div class="modal-actions"><button class="btn btn-secondary" data-x>Close</button></div>`, 'Bed');
  w.querySelector('[data-x]').onclick = w.close;
  w.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (!b) return; const d = b.dataset.do;
    if (d === 'release') { dischargeAdmission(adm); toast('Bed released.'); w.close(); return draw(); }
    if (STATUSES.includes(d)) { update('beds', bed.id, { status: d }); toast(`Bed set to ${d.toLowerCase()}.`); w.close(); return draw(); }
    w.querySelector('#slot').innerHTML = `<form id="al" style="width:100%"><div class="field"><label for="ap">Patient</label><select class="select" id="ap" name="p"><option value="">Select</option>${all('patients').filter(p => !admitted(p.id)).map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select></div><div class="field"><label for="ad">Attending doctor</label><select class="select" id="ad" name="d"><option value="">Select</option>${all('doctors').map(x => `<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select></div><div class="field"><label for="ar">Reason</label><input class="input" id="ar" name="r"></div><button class="btn btn-primary">Allocate bed</button></form>`;
    w.querySelector('#al').onsubmit = (ev) => { ev.preventDefault(); const v = Object.fromEntries(new FormData(ev.target)); if (!v.p || !v.d || !v.r.trim()) return toast('Select a patient and doctor and enter a reason.', 'error');
      const cur = find('beds', bed.id); if (cur.status === 'Occupied') return toast('That bed is already occupied.', 'error');
      add('admissions', { id: nextId('admissions', 'ADM'), patientId: v.p, doctorId: v.d, bedId: bed.id, wardId: bed.wardId, reason: v.r.trim(), date: today(), status: 'Admitted' }); update('beds', bed.id, { status: 'Occupied' }); toast('Patient admitted to bed.'); w.close(); draw(); }; });
}
if (app) { draw(); app.addEventListener('click', e => { const b = e.target.closest('[data-bed]'); if (b) open(find('beds', b.dataset.bed)); }); }
