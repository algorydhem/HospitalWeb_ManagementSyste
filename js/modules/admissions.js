import { crudPage, all, find, update, esc, statusBadge, today, confirmDialog, toast } from '../crud.js';
const app = document.getElementById('app'), isDis = app?.dataset.view === 'discharges';
const pn = (id) => esc(find('patients', id)?.name ?? '-'), dn = (id) => esc(find('doctors', id)?.name ?? '-');
const bedLabel = (b) => `${find('wards', b.wardId)?.name}, Bed ${b.number}`;
export const admitted = (pid, exceptId) => all('admissions').some(a => a.patientId === pid && a.status === 'Admitted' && a.id !== exceptId);
export function dischargeAdmission(a) { update('admissions', a.id, { status: 'Discharged', dischargeDate: today() }); update('beds', a.bedId, { status: 'Available' }); }
export const hooks = {
  check: (v, ex) => { const bed = find('beds', v.bedId); if (bed.status !== 'Available' && bed.id !== ex?.bedId) return 'That bed is not available. Choose an available bed.'; if (admitted(v.patientId, ex?.id)) return 'This patient is already admitted.'; return ''; },
  toRecord: (v, ex) => ({ ...v, wardId: find('beds', v.bedId).wardId, status: ex?.status || 'Admitted' }),
  afterSave: (rec, prev) => { if (prev && prev.bedId !== rec.bedId) update('beds', prev.bedId, { status: 'Available' }); update('beds', rec.bedId, { status: 'Occupied' }); },
  afterDelete: (r) => { if (r.status === 'Admitted') update('beds', r.bedId, { status: 'Available' }); } };
if (app) crudPage({ el: app, title: isDis ? 'Discharges' : 'Admissions', noun: 'Admission', desc: isDis ? 'Completed stays and their discharge dates.' : 'Admit patients, assign beds and discharge them.', col: 'admissions', prefix: 'ADM', readonly: isDis,
  baseFilter: isDis ? r => r.status === 'Discharged' : undefined, search: r => `${r.id} ${find('patients', r.patientId)?.name} ${r.reason}`, csvKeys: ['id', 'patientId', 'doctorId', 'wardId', 'bedId', 'reason', 'date', 'dischargeDate', 'status'],
  columns: [{ label: 'ID', render: r => r.id }, { label: 'Patient', render: r => pn(r.patientId) }, { label: 'Attending doctor', render: r => dn(r.doctorId) }, { label: 'Ward and bed', render: r => esc(bedLabel(find('beds', r.bedId))) }, { label: 'Reason', render: r => esc(r.reason) }, { label: isDis ? 'Admitted / discharged' : 'Admitted', render: r => r.date + (isDis ? `<br><small>${r.dischargeDate || '-'}</small>` : '') }, { label: 'Status', render: r => statusBadge(r.status) }],
  filters: isDis ? [] : [{ label: 'All statuses', get: r => r.status, options: () => ['Admitted', 'Discharged'] }],
  canEdit: r => r.status === 'Admitted',
  fields: [{ name: 'patientId', label: 'Patient', type: 'select', required: true, options: () => all('patients').map(p => [p.id, `${p.name} (${p.id})`]) }, { name: 'doctorId', label: 'Attending doctor', type: 'select', required: true, options: () => all('doctors').map(d => [d.id, d.name]) },
    { name: 'bedId', label: 'Bed', type: 'select', required: true, options: (ex) => all('beds').filter(b => b.status === 'Available' || b.id === ex?.bedId).map(b => [b.id, bedLabel(b)]) },
    { name: 'date', label: 'Admission date', type: 'date', required: true, default: today() }, { name: 'reason', label: 'Reason for admission', type: 'textarea', required: true }],
  rowActions: isDis ? [] : [{ label: 'Discharge', show: r => r.status === 'Admitted', run: async r => { if (await confirmDialog({ title: 'Discharge patient?', message: 'The bed will be released and become available.', confirmLabel: 'Discharge' })) { dischargeAdmission(r); toast('Patient discharged.'); } } }],
  hooks });
