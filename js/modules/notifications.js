import { crudPage, all, update, esc, statusBadge, toast } from '../crud.js';
const app = document.getElementById('app');
if (app) { const api = crudPage({ el: app, title: 'Notifications', noun: 'Notification', desc: 'Alerts about stock, results, billing and the system.', col: 'notifications', readonly: true,
  headerExtra: '<button class="btn btn-secondary" id="mar">Mark all read</button>', search: r => `${r.title} ${r.message}`, csvKeys: ['id', 'date', 'title', 'message', 'status'],
  columns: [{ label: 'Date', render: r => r.date }, { label: 'Title', render: r => `<strong>${esc(r.title)}</strong>` }, { label: 'Message', render: r => esc(r.message) }, { label: 'Status', render: r => statusBadge(r.status) }],
  filters: [{ label: 'All', get: r => r.status, options: () => ['Unread', 'Read'] }],
  rowActions: [{ label: 'Mark read', show: r => r.status === 'Unread', run: r => update('notifications', r.id, { status: 'Read' }) }] });
  document.getElementById('mar').onclick = () => { all('notifications').forEach(n => update('notifications', n.id, { status: 'Read' })); api.refresh(); toast('All notifications marked as read.'); }; }
