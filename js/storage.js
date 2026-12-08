// Safe LocalStorage layer. Demo data only: never store real patient data.
import { SEED } from './demo-data.js';
const PREFIX = 'medicore:';
const VERSION = '3';

export function read(key, fallback = []) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw === null) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch { return fallback; } // malformed or blocked storage
}
export function write(key, value) {
  try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); return true; }
  catch { return false; }
}
export function initStorage() {
  if (read('version', null) === VERSION && Object.keys(SEED).every(k => Array.isArray(read(k, null)))) return;
  resetDemoData();
}
export function resetDemoData() {
  Object.entries(SEED).forEach(([k, v]) => write(k, v));
  write('version', VERSION);
}
export const all = (col) => read(col, []);
export const find = (col, id) => all(col).find(r => r.id === id);
export function nextId(col, prefix) {
  const n = all(col).reduce((m, r) => Math.max(m, parseInt(String(r.id).replace(/\D/g, ''), 10) || 0), 0) + 1;
  return `${prefix}-${String(n).padStart(4, '0')}`;
}
export function add(col, record) { const rows = all(col); rows.push(record); write(col, rows); return record; }
export function update(col, id, patch) {
  const rows = all(col).map(r => r.id === id ? { ...r, ...patch } : r);
  write(col, rows); return rows.find(r => r.id === id);
}
export function remove(col, id) { write(col, all(col).filter(r => r.id !== id)); }
