// Reusable management table: search, filters, pagination, add/edit modal, delete confirm, CSV export.
import { all, find, add, update, remove, nextId } from './storage.js';
import { toast, esc, confirmDialog } from './main.js';
import { validateForm, required, email, phone } from './validation.js';
export { all, find, add, update, remove, nextId, toast, esc, confirmDialog };
const BADGE = { Completed: 'success', Verified: 'success', Ordered: 'warning', 'Sample Collected': 'info', Processing: 'info', Paid: 'success', 'Partially Paid': 'warning', Overdue: 'danger', Present: 'success', Late: 'warning', Absent: 'danger', Leave: 'info', Unread: 'warning', Read: 'success', Expired: 'danger', 'Low stock': 'warning', 'Expiring soon': 'warning', OK: 'success', Confirmed: 'info', 'Checked In': 'info', 'In Progress': 'info', Pending: 'warning', Cancelled: 'danger', 'No Show': 'danger', Available: 'success', Admitted: 'info', Discharged: 'success', Active: 'success', Inactive: 'danger', 'On Leave': 'warning', Reserved: 'warning', Maintenance: 'danger', Occupied: 'danger' };
export const statusBadge = (s) => `<span class="badge badge-${BADGE[s] || ''}">${esc(s)}</span>`;
export const today = () => new Date().toISOString().slice(0, 10);
export function dialog(inner, label = 'Dialog') {
  const prev = document.activeElement, w = document.createElement('div'); w.className = 'modal-backdrop';
  w.innerHTML = `<div class="modal modal-lg" role="dialog" aria-modal="true" aria-label="${esc(label)}">${inner}</div>`;
  const k = (e) => { if (e.key === 'Escape') close(); }, close = () => { w.remove(); document.removeEventListener('keydown', k); prev?.focus(); };
  w.addEventListener('mousedown', e => { if (e.target === w) close(); }); document.addEventListener('keydown', k); document.body.append(w);
  w.querySelector('input,select,textarea,button')?.focus(); w.close = close; return w;
}
export function downloadCsv(name, rows, keys) {
  const q = (v) => { let s = Array.isArray(v) ? v.join(' ') : String(v ?? ''); if (/^[=+\-@]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; };
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([[keys.join(','), ...rows.map(r => keys.map(k => q(r[k])).join(','))].join('\n')], { type: 'text/csv' }));
  a.download = name; a.click(); URL.revokeObjectURL(a.href);
}
export function crudPage(c) {
  const el = c.el, H = c.hooks || {}, size = c.pageSize || 10, st = { q: new URLSearchParams(location.search).get('q') || '', f: {}, p: 1 };
  const src = () => c.source ? c.source() : all(c.col), get = (id) => c.getRow ? c.getRow(id) : find(c.col, id);
  const rows = () => { const t = st.q.trim().toLowerCase(); return src().filter(c.baseFilter || (() => true)).filter(r => !t || c.search(r).toLowerCase().includes(t)).filter(r => (c.filters || []).every((f, i) => !st.f[i] || String(f.get(r)) === st.f[i])); };
  el.innerHTML = `<div class="page-head head-row"><div><h1>${esc(c.title)}</h1><p>${esc(c.desc)}</p></div><div class="head-actions">${c.headerExtra || ''}<button class="btn btn-secondary" data-csv>Export CSV</button>${c.readonly ? '' : `<button class="btn btn-primary" data-add>Add ${esc(c.noun)}</button>`}</div></div>
  <div class="toolbar"><label class="sr-only" for="q-${c.col}">Search</label><input class="input" id="q-${c.col}" data-q type="search" placeholder="Search ${esc(c.title.toLowerCase())}" value="${esc(st.q)}">${(c.filters || []).map((f, i) => `<label class="sr-only" for="flt-${c.col}-${i}">${esc(f.label)}</label><select class="select" id="flt-${c.col}-${i}" data-f="${i}"><option value="">${esc(f.label)}</option>${f.options().map(o => `<option>${esc(o)}</option>`).join('')}</select>`).join('')}</div><div id="tbl"></div>`;
  const tbl = el.querySelector('#tbl');
  function draw() {
    const all_ = rows(), pages = Math.max(1, Math.ceil(all_.length / size)); st.p = Math.min(st.p, pages);
    const slice = all_.slice((st.p - 1) * size, st.p * size);
    const acts = (r) => [c.viewHref ? `<a class="btn btn-ghost btn-sm" href="${c.viewHref(r)}">View</a>` : c.onView ? `<button class="btn btn-ghost btn-sm" data-act="view" data-id="${r.id}">View</button>` : '',
      ...(c.rowActions || []).map((a, i) => (!a.show || a.show(r)) ? `<button class="btn btn-ghost btn-sm" data-act="x${i}" data-id="${r.id}">${a.label}</button>` : ''),
      !c.readonly && (!c.canEdit || c.canEdit(r)) ? `<button class="btn btn-ghost btn-sm" data-act="edit" data-id="${r.id}">Edit</button>` : '',
      !c.readonly && !c.noDelete ? `<button class="btn btn-ghost btn-sm" data-act="del" data-id="${r.id}">Delete</button>` : ''].join('');
    tbl.innerHTML = all_.length ? `<div class="table-wrap"><table class="table"><thead><tr>${c.columns.map(x => `<th>${x.label}</th>`).join('')}<th>Actions</th></tr></thead><tbody>${slice.map(r => `<tr>${c.columns.map(x => `<td>${x.render(r)}</td>`).join('')}<td><div class="row-actions">${acts(r)}</div></td></tr>`).join('')}</tbody></table></div>
      <div class="pagination"><span>Showing ${(st.p - 1) * size + 1} to ${(st.p - 1) * size + slice.length} of ${all_.length}</span><div><button class="btn btn-secondary btn-sm" data-pg="-1" ${st.p === 1 ? 'disabled' : ''}>Previous</button> Page ${st.p} of ${pages} <button class="btn btn-secondary btn-sm" data-pg="1" ${st.p === pages ? 'disabled' : ''}>Next</button></div></div>`
      : `<div class="card empty-state"><h3>No ${esc(c.title.toLowerCase())} found</h3><p>Try a different search or filter${c.readonly ? '.' : `, or add a new ${esc(c.noun.toLowerCase())}.`}</p></div>`;
  }
  const done = () => { draw(); c.onChange?.(); };
  function form(existing) {
    const field = (x) => { const v = x.get ? x.get(existing) : (existing?.[x.name] ?? x.default ?? ''), b = `id="f-${x.name}" name="${x.name}"`;
      const inp = x.type === 'select' ? `<select class="select" ${b}><option value="">Select</option>${x.options(existing).map(([val, l]) => `<option value="${esc(val)}" ${String(val) === String(v) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`
        : x.type === 'textarea' ? `<textarea class="textarea" ${b} rows="3">${esc(v)}</textarea>`
        : `<input class="input" ${b} type="${x.type || 'text'}" value="${esc(v)}" ${x.max ? `max="${x.max}"` : ''} ${x.type === 'number' ? 'min="0"' : ''}>`;
      return `<div class="field ${x.full || x.type === 'textarea' ? 'full' : ''}"><label for="f-${x.name}">${esc(x.label)}${x.required ? ' *' : ''}</label>${inp}<span class="field-error" role="alert"></span></div>`; };
    const w = dialog(`<h3>${existing ? 'Edit' : 'Add'} ${esc(c.noun.toLowerCase())}</h3><form id="mf" novalidate><div class="form-grid">${c.fields.map(field).join('')}</div><div class="modal-actions"><button type="button" class="btn btn-secondary" data-x>Cancel</button><button class="btn btn-primary">Save</button></div></form>`, c.noun);
    const f = w.querySelector('#mf'); w.querySelector('[data-x]').onclick = w.close;
    f.onsubmit = (e) => { e.preventDefault();
      const rules = Object.fromEntries(c.fields.map(x => [x.name, [x.required && required(x.label), x.type === 'email' && email, x.type === 'tel' && phone, x.validate].filter(Boolean)]));
      if (!validateForm(f, rules)) return;
      const v = Object.fromEntries(new FormData(f)); c.fields.filter(x => x.type === 'number').forEach(x => { v[x.name] = Number(v[x.name]); });
      const err = H.check?.(v, existing); if (err) return toast(err, 'error');
      const rec = H.toRecord ? H.toRecord(v, existing) : v;
      const saved = existing ? update(c.col, existing.id, rec) : add(c.col, { id: nextId(c.col, c.prefix), ...rec });
      H.afterSave?.(saved, existing); w.close(); toast(`${c.noun} ${existing ? 'updated' : 'added'}.`); done(); };
  }
  el.addEventListener('input', e => { if ('q' in e.target.dataset) { st.q = e.target.value; st.p = 1; draw(); } });
  el.addEventListener('change', e => { if (e.target.dataset.f !== undefined) { st.f[e.target.dataset.f] = e.target.value; st.p = 1; draw(); } });
  el.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.pg) { st.p += Number(b.dataset.pg); return draw(); }
    if ('csv' in b.dataset) return downloadCsv(`${c.csvName || c.col}.csv`, rows(), c.csvKeys || Object.keys(src()[0] || { id: 1 }));
    if ('add' in b.dataset) return form(null);
    const r = get(b.dataset.id); if (!r) return;
    if (b.dataset.act === 'edit') return form(r);
    if (b.dataset.act === 'view') return c.onView(r);
    if (b.dataset.act === 'del') { const block = H.canDelete?.(r); if (block) return toast(block, 'warning');
      if (await confirmDialog({ title: `Delete ${c.noun.toLowerCase()}?`, message: 'This cannot be undone (demo data can be reset in Settings).', confirmLabel: 'Delete', danger: true })) { remove(c.col, r.id); H.afterDelete?.(r); toast(`${c.noun} deleted.`); done(); } return; }
    const a = (c.rowActions || [])[Number(b.dataset.act.slice(1))]; if (a) { await a.run(r); done(); }
  });
  draw(); return { refresh: draw };
}

export function printDialog(title, html) {
  const w = dialog(`<div class="print-area">${html}</div><div class="modal-actions no-print"><button class="btn btn-secondary" data-x>Close</button><button class="btn btn-primary" data-p>Print</button></div>`, title);
  w.querySelector('[data-x]').onclick = w.close; w.querySelector('[data-p]').onclick = () => window.print(); return w;
}
export function sections(app, defs) {
  app.innerHTML = `<div class="view-toggle">${defs.map(([l], i) => `<button class="btn btn-sm ${i ? 'btn-secondary' : 'btn-primary'}" data-s="${i}">${l}</button>`).join('')}</div>` + defs.map(([, id], i) => `<div id="${id}" ${i ? 'hidden' : ''}></div>`).join('');
  app.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; defs.forEach(([, id], i) => { document.getElementById(id).hidden = String(i) !== b.dataset.s; });
    app.querySelectorAll('[data-s]').forEach(x => { x.className = `btn btn-sm ${x === b ? 'btn-primary' : 'btn-secondary'}`; }); });
  return defs.map(([, id]) => document.getElementById(id));
}
