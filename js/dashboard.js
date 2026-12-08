// Admin overview: every number is derived from LocalStorage records (never hardcoded).
import { all, find } from './storage.js';
import { esc, money } from './main.js';
import { svg } from './icons.js';
const today = new Date().toISOString().slice(0, 10), sum = (a, f) => a.reduce((t, x) => t + f(x), 0);
const BADGE = { Completed: 'success', Confirmed: 'info', 'Checked In': 'info', 'In Progress': 'info', Pending: 'warning', Cancelled: 'danger', 'No Show': 'danger', Available: 'success', Paid: 'success' };
const badge = (s) => `<span class="badge badge-${BADGE[s] || ''}">${esc(s)}</span>`;
const table = (heads, rows, empty) => rows.length ? `<div class="table-wrap"><table class="table"><thead><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : `<p>${empty}</p>`;
const bars = (vals, labels, fmt = (v) => v, color = '#7158E8') => { const max = Math.max(...vals, 1), w = 320 / vals.length;
  return `<svg viewBox="0 0 320 170" role="img" aria-label="Bar chart">${vals.map((v, i) => { const h = (v / max) * 120; return `<rect x="${i * w + 8}" y="${140 - h}" width="${w - 16}" height="${h}" rx="4" fill="${color}"/><text x="${i * w + w / 2}" y="${134 - h}" text-anchor="middle">${fmt(v)}</text><text x="${i * w + w / 2}" y="160" text-anchor="middle">${labels[i]}</text>`; }).join('')}</svg>`; };
const donut = (parts) => { const tot = sum(parts, p => p.value) || 1; let off = 0;
  return `<svg viewBox="0 0 120 120" width="160" height="160" role="img" aria-label="Bed occupancy">${parts.map(p => { const len = (p.value / tot) * 276.5, c = `<circle cx="60" cy="60" r="44" fill="none" stroke="${p.color}" stroke-width="16" stroke-dasharray="${len} 276.5" stroke-dashoffset="${-off}" transform="rotate(-90 60 60)"/>`; off += len; return c; }).join('')}<text x="60" y="64" text-anchor="middle" style="font-size:16px;font-weight:700;fill:#25264F">${parts[0].value}/${tot}</text></svg>`; };

export function renderDashboard(el) {
  const pats = all('patients'), apps = all('appointments'), docs = all('doctors'), beds = all('beds'), inv = all('invoices'), adm = all('admissions');
  const pays = inv.flatMap(i => i.payments.map(p => ({ ...p, inv: i })));
  const rev = sum(pays.filter(p => p.date.startsWith(today.slice(0, 7))), p => p.amount), pend = sum(inv, i => i.total - i.paid);
  const occ = beds.filter(b => b.status === 'Occupied').length, tod = apps.filter(a => a.date === today);
  const stats = [['users', 'Total patients', pats.length, `${all('departments').length} departments`], ['calendar', "Today's appointments", tod.length, `${tod.filter(a => a.status === 'Completed').length} completed`],
    ['steth', 'Available doctors', docs.filter(d => d.status === 'Available').length, `of ${docs.length} doctors`], ['bed', 'Occupied beds', occ, `of ${beds.length} beds`],
    ['coin', 'Monthly revenue', money(rev), 'Payments this month'], ['card', 'Pending payments', money(pend), `${inv.filter(i => i.total > i.paid).length} open invoices`]];
  const hist = all('revenueHistory'), months = [...hist.map(h => h.month), new Date().toLocaleString('en', { month: 'short' })];
  const statusCounts = ['Pending', 'Confirmed', 'Checked In', 'In Progress', 'Completed', 'Cancelled', 'No Show'].map(s => [s, apps.filter(a => a.status === s).length]), maxS = Math.max(...statusCounts.map(x => x[1]), 1);
  const days = Array.from({ length: 8 }, (_, i) => new Date(Date.now() - (7 - i) * 86400000).toISOString().slice(0, 10));
  const bedParts = [['Occupied', '#7158E8'], ['Available', '#43CDBB'], ['Reserved', '#EAA33B'], ['Maintenance', '#FF9B88']].map(([label, color]) => ({ label, color, value: beds.filter(b => b.status === label).length }));
  const pn = (id) => esc(find('patients', id)?.name ?? '-'), dn = (id) => esc(find('doctors', id)?.name ?? '-');
  const events = [...adm.map(a => ({ d: a.date, t: `${pn(a.patientId)} ${a.status === 'Admitted' ? 'admitted' : 'discharged'} (${esc(a.reason)})` })), ...pays.map(p => ({ d: p.date, t: `Payment of ${money(p.amount)} for ${p.inv.id}` }))].sort((a, b) => b.d.localeCompare(a.d)).slice(0, 5);
  el.innerHTML = `<div class="page-head"><h1>Dashboard</h1><p>Overview of today's hospital activity.</p></div>
  <div class="stats">${stats.map(([ic, l, v, sub]) => `<div class="card stat"><span class="icon-box">${svg(ic, 24)}</span><div><div class="val">${v}</div><div class="lbl">${l}</div><div class="sub">${sub}</div></div></div>`).join('')}</div>
  <div class="dash-grid"><section class="card panel chart"><h3>Monthly revenue</h3>${bars([...hist.map(h => h.amount), rev], months, v => Math.round(v / 1000) + 'k', '#7158E8')}</section>
  <section class="card panel"><h3>Appointment statistics</h3>${statusCounts.map(([s, n]) => `<div class="hbar"><span>${s}</span><span class="track"><i style="width:${(n / maxS) * 100}%"></i></span><b>${n}</b></div>`).join('')}</section>
  <section class="card panel chart"><h3>Patient admission trends</h3>${bars(days.map(d => adm.filter(a => a.date === d).length), days.map(d => d.slice(8)), v => v, '#43CDBB')}<p style="margin:0;font-size:.8rem">Admissions per day, last 8 days.</p></section>
  <section class="card panel"><h3>Bed occupancy</h3><div style="display:flex;gap:20px;align-items:center;flex-wrap:wrap">${donut(bedParts)}<div class="legend" style="flex-direction:column">${bedParts.map(p => `<span><b style="background:${p.color}"></b>${p.label}: ${p.value}</span>`).join('')}</div></div></section>
  <section class="card panel"><h3>Today's appointments</h3>${table(['Time', 'Patient', 'Doctor', 'Status'], tod.map(a => [a.time, pn(a.patientId), dn(a.doctorId), badge(a.status)]), 'No appointments today.')}</section>
  <section class="card panel"><h3>Recent patients</h3>${table(['Patient', 'ID', 'Blood'], pats.slice(-5).reverse().map(p => [esc(p.name), p.id, esc(p.bloodGroup || '-')]), 'No patients yet.')}</section>
  <section class="card panel"><h3>Doctor availability</h3>${table(['Doctor', 'Days', 'Status'], docs.slice(0, 6).map(d => [esc(d.name), esc(d.days.join(', ')), badge(d.status)]), 'No doctors.')}</section>
  <section class="card panel"><h3>Recent payments</h3>${table(['Invoice', 'Patient', 'Amount'], pays.slice(0, 5).map(p => [p.inv.id, pn(p.inv.patientId), money(p.amount)]), 'No payments yet.')}</section></div>
  <section class="card panel"><h3>Recent activities</h3><ul class="activity">${events.map(e => `<li>${e.t}<small>${e.d}</small></li>`).join('')}</ul></section>`;
}
const c = document.getElementById('content');
if (c && document.body.dataset.page === 'dashboard' && c.dataset.ready === undefined) { c.dataset.ready = '1'; renderDashboard(c); }
