import { crudPage, all, find, remove, esc, statusBadge, today } from '../crud.js';
import { pn, opts } from './common.js';
const app = document.getElementById('app'), dep = (id) => esc(find('departments', id)?.name ?? '-');
const sn = (id) => esc(find('staff', id)?.name ?? '-');
if (app && app.dataset.view === 'attendance') crudPage({ el: app, title: 'Attendance', noun: 'Attendance record', desc: 'Daily attendance for hospital staff.', col: 'attendance', prefix: 'ATT',
  search: r => `${find('staff', r.staffId)?.name} ${r.date} ${r.status}`, csvKeys: ['id', 'staffId', 'date', 'status'],
  columns: [{ label: 'Date', render: r => r.date }, { label: 'Staff member', render: r => sn(r.staffId) }, { label: 'Designation', render: r => esc(find('staff', r.staffId)?.designation ?? '-') }, { label: 'Status', render: r => statusBadge(r.status) }],
  filters: [{ label: 'All statuses', get: r => r.status, options: () => ['Present', 'Late', 'Absent', 'Leave'] }],
  fields: [{ name: 'staffId', label: 'Staff member', type: 'select', required: true, options: () => all('staff').map(s => [s.id, s.name]) }, { name: 'date', label: 'Date', type: 'date', required: true, default: today() }, { name: 'status', label: 'Status', type: 'select', required: true, options: () => opts(['Present', 'Late', 'Absent', 'Leave']) }],
  hooks: { check: (v, ex) => all('attendance').some(a => a.id !== ex?.id && a.staffId === v.staffId && a.date === v.date) ? 'Attendance for this person and date already exists.' : '' } });
else if (app) crudPage({ el: app, title: 'Staff Management', noun: 'Staff member', desc: 'Staff directory with designations, departments and employment status.', col: 'staff', prefix: 'STF',
  search: r => `${r.id} ${r.name} ${r.designation} ${r.phone}`, csvKeys: ['id', 'name', 'designation', 'departmentId', 'phone', 'email', 'status', 'joined'],
  viewHref: undefined, columns: [{ label: 'Name', render: r => `<strong>${esc(r.name)}</strong><br><small>${r.id}</small>` }, { label: 'Designation', render: r => esc(r.designation) }, { label: 'Department', render: r => dep(r.departmentId) }, { label: 'Contact', render: r => `${esc(r.phone)}<br><small>${esc(r.email)}</small>` }, { label: 'Status', render: r => statusBadge(r.status) }],
  filters: [{ label: 'All designations', get: r => r.designation, options: () => [...new Set(all('staff').map(s => s.designation))] }, { label: 'All statuses', get: r => r.status, options: () => ['Active', 'On Leave', 'Resigned'] }],
  fields: [{ name: 'name', label: 'Full name', required: true }, { name: 'designation', label: 'Designation', required: true }, { name: 'departmentId', label: 'Department', type: 'select', required: true, options: () => all('departments').map(d => [d.id, d.name]) }, { name: 'status', label: 'Employment status', type: 'select', required: true, options: () => opts(['Active', 'On Leave', 'Resigned']) },
    { name: 'phone', label: 'Phone', type: 'tel', required: true }, { name: 'email', label: 'Email', type: 'email', required: true }, { name: 'joined', label: 'Date joined', type: 'date', required: true }],
  hooks: { afterDelete: r => all('attendance').filter(a => a.staffId === r.id).forEach(a => remove('attendance', a.id)) } });
