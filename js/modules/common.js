import { all, find, add, update, nextId, esc, dialog, today } from '../crud.js';
import { validateForm, required } from '../validation.js';
export const pOpts = () => all('patients').map(p => [p.id, `${p.name} (${p.id})`]);
export const dOpts = () => all('doctors').map(d => [d.id, d.name]);
export const pn = (id) => esc(find('patients', id)?.name ?? '-');
export const dn = (id) => esc(find('doctors', id)?.name ?? '-');
export const sn = (id) => esc(find('suppliers', id)?.name ?? '-');
export const opts = (a) => a.map(x => [x, x]);
export function adjustDialog(title) {
  return new Promise(res => { const w = dialog(`<h3>${esc(title)}</h3><form id="adj" novalidate><div class="field"><label for="ad">Change (use a minus sign to remove stock)</label><input class="input" id="ad" name="d" type="number" step="1"><span class="field-error" role="alert"></span></div><div class="field"><label for="ar">Reason</label><input class="input" id="ar" name="r"><span class="field-error" role="alert"></span></div><div class="modal-actions"><button type="button" class="btn btn-secondary" data-x>Cancel</button><button class="btn btn-primary">Apply</button></div></form>`, title);
    w.querySelector('[data-x]').onclick = () => { w.close(); res(null); };
    w.querySelector('#adj').onsubmit = (e) => { e.preventDefault(); if (!validateForm(e.target, { d: [v => Number.isInteger(Number(v)) && Number(v) !== 0 ? '' : 'Enter a whole number other than 0.'], r: [required('Reason')] })) return; w.close(); res({ delta: Number(e.target.d.value), reason: e.target.r.value.trim() }); }; });
}
export function adjustStock(kind, col, id, delta, reason) {
  const row = find(col, id); if (row.stock + delta < 0) return 'Stock cannot go below zero.';
  update(col, id, { stock: row.stock + delta }); add('stockMovements', { id: nextId('stockMovements', 'MOV'), date: today(), kind, itemId: id, change: delta, reason }); return '';
}
