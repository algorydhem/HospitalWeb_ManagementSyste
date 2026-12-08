import { crudPage, sections, all, find, update, esc, statusBadge, dialog, toast, printDialog } from '../crud.js';
import { labReportHtml, flag } from '../print.js';
import { validateForm, required } from '../validation.js';
import { getSession } from '../demo-auth.js';
import { pOpts, dOpts, pn, dn } from './common.js';
import { money } from '../main.js';
const app = document.getElementById('app'), ST = ['Ordered', 'Sample Collected', 'Processing', 'Completed', 'Verified'], T = (id) => find('labTests', id) || {};
const step = (from, to) => ({ label: { 'Sample Collected': 'Collect sample', Processing: 'Start processing' }[to], show: r => r.status === from, run: r => update('labOrders', r.id, { status: to }) });
if (app) { const [ord, cat] = sections(app, [['Test orders', 'lab-orders'], ['Test catalog', 'lab-catalog']]);
  crudPage({ el: ord, title: 'Lab Orders', noun: 'Lab order', desc: 'Order tests, collect samples, enter results and verify reports.', col: 'labOrders', prefix: 'LAB', csvName: 'lab-orders',
    search: r => `${r.id} ${find('patients', r.patientId)?.name} ${T(r.testId).name}`, csvKeys: ['id', 'patientId', 'doctorId', 'testId', 'date', 'status', 'result', 'verifiedBy'], canEdit: r => ['Ordered', 'Sample Collected'].includes(r.status),
    onView: r => printDialog('Lab report', labReportHtml(r)),
    columns: [{ label: 'ID', render: r => r.id }, { label: 'Patient', render: r => pn(r.patientId) }, { label: 'Test', render: r => esc(T(r.testId).name) }, { label: 'Date', render: r => r.date }, { label: 'Status', render: r => statusBadge(r.status) }, { label: 'Result', render: r => r.result === '' ? '-' : `${r.result} ${esc(T(r.testId).unit)} ${flag(r) === 'Abnormal' ? '<span class="badge badge-flag">Abnormal</span>' : ''}` }],
    filters: [{ label: 'All statuses', get: r => r.status, options: () => ST }],
    fields: [{ name: 'patientId', label: 'Patient', type: 'select', required: true, options: pOpts }, { name: 'doctorId', label: 'Ordering doctor', type: 'select', required: true, options: dOpts }, { name: 'testId', label: 'Test', type: 'select', required: true, options: () => all('labTests').map(t => [t.id, t.name]) }, { name: 'date', label: 'Order date', type: 'date', required: true, default: new Date().toISOString().slice(0, 10) }],
    hooks: { toRecord: (v, ex) => ({ ...v, status: ex?.status || 'Ordered', result: ex?.result ?? '', verifiedBy: ex?.verifiedBy ?? '' }) },
    rowActions: [step('Ordered', 'Sample Collected'), step('Sample Collected', 'Processing'),
      { label: 'Enter result', show: r => ['Processing', 'Completed'].includes(r.status), run: r => new Promise(res => { const t = T(r.testId);
        const w = dialog(`<h3>Result for ${esc(t.name)}</h3><p>Reference range: ${t.low} to ${t.high} ${esc(t.unit)}</p><form id="rf" novalidate><div class="field"><label for="rv">Result (${esc(t.unit)})</label><input class="input" id="rv" name="v" type="number" step="any" value="${r.result}"><span class="field-error" role="alert"></span></div><div class="modal-actions"><button type="button" class="btn btn-secondary" data-x>Cancel</button><button class="btn btn-primary">Save result</button></div></form>`, 'Result');
        w.querySelector('[data-x]').onclick = () => { w.close(); res(); };
        w.querySelector('#rf').onsubmit = e => { e.preventDefault(); if (!validateForm(e.target, { v: [required('Result'), v => isNaN(Number(v)) ? 'Enter a number.' : ''] })) return; update('labOrders', r.id, { result: Number(e.target.v.value), status: 'Completed', verifiedBy: '' }); w.close(); toast('Result saved.'); res(); }; }) },
      { label: 'Verify', show: r => r.status === 'Completed' && r.result !== '', run: r => { update('labOrders', r.id, { status: 'Verified', verifiedBy: getSession()?.name || 'Lab staff' }); toast('Report verified.'); } }] });
  crudPage({ el: cat, title: 'Test Catalog', noun: 'Test', desc: 'Available tests, prices and reference ranges.', col: 'labTests', prefix: 'LT', csvName: 'lab-tests',
    search: r => `${r.name} ${r.category}`, csvKeys: ['id', 'name', 'category', 'price', 'unit', 'low', 'high'],
    columns: [{ label: 'Test', render: r => `<strong>${esc(r.name)}</strong>` }, { label: 'Category', render: r => esc(r.category) }, { label: 'Price', render: r => money(r.price) }, { label: 'Reference range', render: r => `${r.low} to ${r.high} ${esc(r.unit)}` }],
    filters: [{ label: 'All categories', get: r => r.category, options: () => [...new Set(all('labTests').map(t => t.category))] }],
    fields: [{ name: 'name', label: 'Test name', required: true }, { name: 'category', label: 'Category', required: true }, { name: 'price', label: 'Price', type: 'number', required: true }, { name: 'unit', label: 'Unit', required: true }, { name: 'low', label: 'Reference low', type: 'number', required: true }, { name: 'high', label: 'Reference high', type: 'number', required: true, validate: v => '' }],
    hooks: { check: v => v.high <= v.low ? 'Reference high must be greater than low.' : '', canDelete: r => all('labOrders').some(o => o.testId === r.id) ? 'Orders use this test, so it cannot be deleted.' : '' } }); }
