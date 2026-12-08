import { all, find, esc, today, downloadCsv } from '../crud.js';
import { money } from '../main.js';
const app = document.getElementById('app');
const group = (rows, f) => Object.entries(rows.reduce((m, r) => { const k = f(r); m[k] = (m[k] || 0) + 1; return m; }, {}));
const pays = () => all('invoices').flatMap(i => i.payments.map(p => ({ ...p, invoiceId: i.id })));
export const REPORTS = {
  patients: ['Patients', () => { const r = group(all('patients'), p => p.gender || 'Not set'); return { heads: ['Gender', 'Patients'], rows: r, chart: r, note: 'Patient registration dates are not tracked, so date filters do not apply.' }; }],
  appointments: ['Appointments', (a, b) => { const r = group(all('appointments').filter(x => x.date >= a && x.date <= b), x => x.status); return { heads: ['Status', 'Appointments'], rows: r, chart: r }; }],
  admissions: ['Admissions', (a, b) => { const l = all('admissions').filter(x => x.date >= a && x.date <= b); return { heads: ['Admission', 'Patient', 'Date', 'Status'], rows: l.map(x => [x.id, find('patients', x.patientId)?.name, x.date, x.status]), chart: group(l, x => x.status) }; }],
  occupancy: ['Bed occupancy', () => { const rows = all('wards').map(w => { const b = all('beds').filter(x => x.wardId === w.id), o = b.filter(x => x.status === 'Occupied').length; return [w.name, b.length, o, b.filter(x => x.status === 'Available').length, Math.round(o / b.length * 100)]; });
    return { heads: ['Ward', 'Beds', 'Occupied', 'Available', 'Occupancy %'], rows, chart: rows.map(r => [r[0], r[4]]), note: 'Occupancy is current, so date filters do not apply.' }; }],
  revenue: ['Revenue', (a, b) => { const l = pays().filter(p => p.date >= a && p.date <= b), by = Object.entries(l.reduce((m, p) => { m[p.date] = (m[p.date] || 0) + Math.round(p.amount * 100); return m; }, {})).sort().map(([d, c]) => [d, c / 100]);
    return { heads: ['Date', 'Revenue'], rows: [...by, ['Total', by.reduce((t, r) => t + Math.round(r[1] * 100), 0) / 100]], chart: by }; }],
  payments: ['Payments', (a, b) => { const l = pays().filter(p => p.date >= a && p.date <= b); return { heads: ['Payment', 'Invoice', 'Date', 'Method', 'Amount'], rows: l.map(p => [p.id, p.invoiceId, p.date, p.method, p.amount]), chart: group(l, p => p.method) }; }],
  pharmacy: ['Pharmacy', () => { const m = all('medicines'); return { heads: ['Medicine', 'Stock', 'Reorder level', 'Expiry', 'Stock value'], rows: m.map(x => [x.name, x.stock, x.reorder, x.expiry, x.stock * x.buyPrice]), chart: m.slice(0, 8).map(x => [x.name, x.stock]), note: 'Stock is current, so date filters do not apply.' }; }]
};
if (app) {
  const st = { k: 'appointments', from: new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10), to: today() };
  const fmt = (h, v) => /amount|revenue|value/i.test(h) && typeof v === 'number' ? money(v) : esc(v);
  const draw = () => { const [title, fn] = REPORTS[st.k], d = fn(st.from, st.to), max = Math.max(...d.chart.map(c => c[1]), 1);
    app.innerHTML = `<div class="page-head head-row"><div><h1>Reports &amp; Analytics</h1><p>Choose a report and date range, then export to CSV.</p></div><button class="btn btn-secondary" id="ex">Export CSV</button></div>
    <div class="view-toggle" style="flex-wrap:wrap">${Object.entries(REPORTS).map(([k, [t]]) => `<button class="btn btn-sm ${k === st.k ? 'btn-primary' : 'btn-secondary'}" data-k="${k}">${t}</button>`).join('')}</div>
    <div class="toolbar"><div class="field" style="margin:0"><label for="rf">From</label><input class="input" id="rf" type="date" value="${st.from}"></div><div class="field" style="margin:0"><label for="rt">To</label><input class="input" id="rt" type="date" value="${st.to}"></div></div>
    ${d.note ? `<p><em>${esc(d.note)}</em></p>` : ''}<div class="grid g2"><div class="card"><h3>${title}</h3>${d.rows.length ? `<div class="table-wrap"><table class="table"><thead><tr>${d.heads.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${d.rows.map(r => `<tr>${r.map((v, i) => `<td>${fmt(d.heads[i], v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '<div class="empty-state"><p>No data in this date range.</p></div>'}</div>
    <div class="card"><h3>Chart</h3>${d.chart.map(([l, v]) => `<div class="hbar"><span>${esc(l)}</span><span class="track"><i style="width:${(v / max) * 100}%"></i></span><b>${/revenue/i.test(d.heads[1]) ? Math.round(v / 1000) + 'k' : v}</b></div>`).join('') || '<p>Nothing to chart.</p>'}</div></div>`;
    document.getElementById('ex').onclick = () => downloadCsv(`report-${st.k}.csv`, d.rows.map(r => Object.fromEntries(d.heads.map((h, i) => [h, r[i]]))), d.heads); };
  app.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { st.k = b.dataset.k; draw(); } });
  app.addEventListener('change', e => { if (e.target.id === 'rf' || e.target.id === 'rt') { st[e.target.id === 'rf' ? 'from' : 'to'] = e.target.value; draw(); } }); draw();
}
