import { crudPage, all, find, esc, printDialog } from '../crud.js';
import { prescriptionHtml } from '../print.js';
import { pOpts, dOpts, pn, dn } from './common.js';
const app = document.getElementById('app');
if (app) crudPage({ el: app, title: 'Prescriptions', noun: 'Prescription', desc: 'Prescribe medicines and print a prescription for the patient.', col: 'prescriptions', prefix: 'RX',
  search: r => `${r.id} ${find('patients', r.patientId)?.name} ${find('medicines', r.medicineId)?.name}`, csvKeys: ['id', 'patientId', 'doctorId', 'date', 'medicineId', 'dosage', 'frequency', 'duration', 'instructions'],
  onView: r => printDialog('Prescription', prescriptionHtml(r)),
  columns: [{ label: 'Date', render: r => r.date }, { label: 'Patient', render: r => pn(r.patientId) }, { label: 'Doctor', render: r => dn(r.doctorId) }, { label: 'Medicine', render: r => esc(find('medicines', r.medicineId)?.name ?? '-') }, { label: 'Dosage', render: r => `${esc(r.dosage)}, ${esc(r.frequency)}<br><small>${esc(r.duration)}</small>` }],
  filters: [{ label: 'All doctors', get: r => dn(r.doctorId), options: () => dOpts().map(x => x[1]) }],
  fields: [{ name: 'patientId', label: 'Patient', type: 'select', required: true, options: pOpts }, { name: 'doctorId', label: 'Doctor', type: 'select', required: true, options: dOpts }, { name: 'date', label: 'Date', type: 'date', required: true, default: new Date().toISOString().slice(0, 10) },
    { name: 'medicineId', label: 'Medicine', type: 'select', required: true, options: () => all('medicines').map(m => [m.id, m.name]) }, { name: 'dosage', label: 'Dosage', required: true }, { name: 'frequency', label: 'Frequency', required: true }, { name: 'duration', label: 'Duration', required: true }, { name: 'instructions', label: 'Instructions', type: 'textarea' }] });
