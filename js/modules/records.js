import { crudPage, esc, printDialog } from '../crud.js';
import { recordHtml } from '../print.js';
import { pOpts, dOpts, pn, dn } from './common.js';
const app = document.getElementById('app');
if (app) crudPage({ el: app, title: 'Medical Records', noun: 'Record', desc: 'Visit notes, diagnoses and vital signs. Use View for the printable record.', col: 'medicalRecords', prefix: 'MRC',
  search: r => `${r.id} ${r.patientId} ${r.diagnosis} ${r.symptoms}`, csvKeys: ['id', 'patientId', 'doctorId', 'date', 'symptoms', 'diagnosis', 'bp', 'pulse', 'temp', 'notes', 'treatment', 'followUp'],
  onView: r => printDialog('Medical record', recordHtml(r)),
  columns: [{ label: 'Date', render: r => r.date }, { label: 'Patient', render: r => pn(r.patientId) }, { label: 'Doctor', render: r => dn(r.doctorId) }, { label: 'Diagnosis', render: r => esc(r.diagnosis) }, { label: 'Vitals', render: r => `${esc(r.bp)}, ${r.pulse} bpm, ${r.temp}°C` }],
  filters: [{ label: 'All doctors', get: r => dn(r.doctorId), options: () => dOpts().map(x => x[1]) }],
  fields: [{ name: 'patientId', label: 'Patient', type: 'select', required: true, options: pOpts }, { name: 'doctorId', label: 'Doctor', type: 'select', required: true, options: dOpts }, { name: 'date', label: 'Visit date', type: 'date', required: true, default: new Date().toISOString().slice(0, 10) },
    { name: 'bp', label: 'Blood pressure (e.g. 120/80)', required: true, validate: v => /^\d{2,3}\/\d{2,3}$/.test(v) ? '' : 'Use the format 120/80.' }, { name: 'pulse', label: 'Pulse (bpm)', type: 'number', required: true }, { name: 'temp', label: 'Temperature (°C)', type: 'number', required: true },
    { name: 'symptoms', label: 'Symptoms', type: 'textarea', required: true }, { name: 'diagnosis', label: 'Diagnosis', required: true, full: true }, { name: 'notes', label: 'Clinical notes', type: 'textarea' }, { name: 'treatment', label: 'Treatment', type: 'textarea' }, { name: 'followUp', label: 'Follow-up instructions', type: 'textarea' }] });
