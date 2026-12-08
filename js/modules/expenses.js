import { crudPage, all, esc, today } from '../crud.js';
import { money } from '../main.js';
import { opts } from './common.js';
const app = document.getElementById('app'), CATS = ['Utilities', 'Supplies', 'Salaries', 'Maintenance', 'Other'];
if (app) crudPage({ el: app, title: 'Expenses', noun: 'Expense', desc: 'Operating expenses by category.', col: 'expenses', prefix: 'EXP',
  search: r => `${r.id} ${r.category} ${r.description}`, csvKeys: ['id', 'date', 'category', 'description', 'amount'],
  headerExtra: '', columns: [{ label: 'Date', render: r => r.date }, { label: 'Category', render: r => esc(r.category) }, { label: 'Description', render: r => esc(r.description) }, { label: 'Amount', render: r => money(r.amount) }],
  filters: [{ label: 'All categories', get: r => r.category, options: () => CATS }],
  fields: [{ name: 'date', label: 'Date', type: 'date', required: true, default: today() }, { name: 'category', label: 'Category', type: 'select', required: true, options: () => opts(CATS) }, { name: 'description', label: 'Description', required: true, full: true }, { name: 'amount', label: 'Amount', type: 'number', required: true, validate: v => Number(v) > 0 ? '' : 'Amount must be above 0.' }] });
