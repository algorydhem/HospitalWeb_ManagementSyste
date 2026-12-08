import { crudPage, all, find, update, add, esc, statusBadge, dialog, toast, today, printDialog } from '../crud.js';
import { invoiceHtml, receiptHtml } from '../print.js';
import { validateForm, required } from '../validation.js';
import { money } from '../main.js';
import { pOpts, pn, opts } from './common.js';
const app = document.getElementById('app'), METHODS = ['Cash', 'Card', 'Bank transfer', 'Insurance'];
const C = (n) => Math.round(Number(n) * 100); // integer cents: no floating point drift
export function parseItems(text) {
  const items = String(text).split('\n').map(l => l.trim()).filter(Boolean).map(l => { const p = l.split(',').map(x => x.trim()); return { desc: p[0], qty: Number(p[1]), price: Number(p[2]) }; });
  return items.length && items.every(i => i.desc && Number.isFinite(i.qty) && i.qty > 0 && Number.isFinite(i.price) && i.price >= 0) ? items : null;
}
export const sub = (items) => items.reduce((t, i) => t + C(i.qty * i.price), 0) / 100;
export const statusOf = (total, paid, date) => paid >= total && total > 0 ? 'Paid' : paid > 0 ? 'Partially Paid' : (Date.now() - new Date(date)) / 86400000 > 14 ? 'Overdue' : 'Pending';
export const nextPayId = () => `PAY-${String(all('invoices').flatMap(i => i.payments).reduce((m, p) => Math.max(m, parseInt(p.id.replace(/\D/g, ''), 10) || 0), 0) + 1).padStart(4, '0')}`;
export function recordPayment(inv, amount, method) {
  const paidC = C(inv.paid) + C(amount), p = { id: nextPayId(), date: today(), amount: Number(amount), method };
  return update('invoices', inv.id, { payments: [...inv.payments, p], paid: paidC / 100, status: statusOf(inv.total, paidC / 100, inv.date) });
}
const payRows = () => all('invoices').flatMap(i => i.payments.map(p => ({ ...p, invoiceId: i.id, patientId: i.patientId })));
if (app && app.dataset.view === 'payments') crudPage({ el: app, title: 'Payments', noun: 'Payment', desc: 'Every payment received. Use View for a printable receipt.', col: 'payments', readonly: true, source: payRows, getRow: id => payRows().find(p => p.id === id),
  search: r => `${r.id} ${r.invoiceId} ${find('patients', r.patientId)?.name} ${r.method}`, csvKeys: ['id', 'invoiceId', 'patientId', 'date', 'method', 'amount'], onView: r => printDialog('Receipt', receiptHtml(r, find('invoices', r.invoiceId))),
  columns: [{ label: 'Payment', render: r => r.id }, { label: 'Invoice', render: r => r.invoiceId }, { label: 'Patient', render: r => pn(r.patientId) }, { label: 'Date', render: r => r.date }, { label: 'Method', render: r => esc(r.method) }, { label: 'Amount', render: r => money(r.amount) }],
  filters: [{ label: 'All methods', get: r => r.method, options: () => METHODS }] });
else if (app) crudPage({ el: app, title: 'Billing', noun: 'Invoice', desc: 'Create invoices, record payments and print invoices.', col: 'invoices', prefix: 'INV',
  search: r => `${r.id} ${find('patients', r.patientId)?.name} ${r.status}`, csvKeys: ['id', 'patientId', 'date', 'discount', 'total', 'paid', 'status'], onView: r => printDialog('Invoice', invoiceHtml(r)),
  columns: [{ label: 'Invoice', render: r => r.id }, { label: 'Patient', render: r => pn(r.patientId) }, { label: 'Date', render: r => r.date }, { label: 'Total', render: r => money(r.total) }, { label: 'Paid', render: r => money(r.paid) }, { label: 'Balance', render: r => money(r.total - r.paid) }, { label: 'Status', render: r => statusBadge(r.status) }],
  filters: [{ label: 'All statuses', get: r => r.status, options: () => ['Paid', 'Partially Paid', 'Pending', 'Overdue'] }],
  fields: [{ name: 'patientId', label: 'Patient', type: 'select', required: true, options: pOpts }, { name: 'date', label: 'Invoice date', type: 'date', required: true, default: today() },
    { name: 'items', label: 'Charges: one per line as description, quantity, price', type: 'textarea', required: true, get: r => r?.items.map(i => `${i.desc}, ${i.qty}, ${i.price}`).join('\n') ?? 'Consultation, 1, 2500', validate: v => parseItems(v) ? '' : 'Each line needs: description, quantity, price (numbers).' },
    { name: 'discount', label: 'Discount', type: 'number', default: 0 }, { name: 'paid', label: 'Paid now (new invoices only)', type: 'number', default: 0 }, { name: 'method', label: 'Payment method', type: 'select', options: () => opts(METHODS) }],
  hooks: { check: (v, ex) => { const items = parseItems(v.items), s = sub(items); if (v.discount > s) return 'Discount cannot exceed the subtotal.'; const total = s - v.discount;
      if (ex) return total < ex.paid ? 'Total cannot be lower than the amount already paid.' : ''; return v.paid > total ? 'Paid amount cannot exceed the total.' : v.paid > 0 && !v.method ? 'Choose a payment method.' : ''; },
    toRecord: (v, ex) => { const items = parseItems(v.items), total = (C(sub(items)) - C(v.discount)) / 100, payments = ex ? ex.payments : v.paid > 0 ? [{ id: nextPayId(), date: v.date, amount: v.paid, method: v.method }] : [], paid = payments.reduce((t, p) => t + C(p.amount), 0) / 100;
      return { patientId: v.patientId, date: v.date, items, discount: v.discount, total, paid, payments, status: statusOf(total, paid, v.date) }; },
    canDelete: r => r.payments.length ? 'This invoice has payments recorded and cannot be deleted.' : '' },
  rowActions: [{ label: 'Record payment', show: r => r.total > r.paid, run: r => new Promise(res => { const bal = (C(r.total) - C(r.paid)) / 100;
    const w = dialog(`<h3>Record payment for ${r.id}</h3><p>Balance: ${money(bal)}</p><form id="pf" novalidate><div class="field"><label for="pa">Amount</label><input class="input" id="pa" name="a" type="number" step="0.01" value="${bal}"><span class="field-error" role="alert"></span></div><div class="field"><label for="pm">Method</label><select class="select" id="pm" name="m">${METHODS.map(m => `<option>${m}</option>`).join('')}</select></div><div class="modal-actions"><button type="button" class="btn btn-secondary" data-x>Cancel</button><button class="btn btn-primary">Save payment</button></div></form>`, 'Payment');
    w.querySelector('[data-x]').onclick = () => { w.close(); res(); };
    w.querySelector('#pf').onsubmit = e => { e.preventDefault(); if (!validateForm(e.target, { a: [required('Amount'), v => Number(v) > 0 && C(v) <= C(bal) ? '' : `Enter an amount between 0.01 and ${bal}.`] })) return; recordPayment(r, e.target.a.value, e.target.m.value); w.close(); toast('Payment recorded.'); res(); }; }) }] });
