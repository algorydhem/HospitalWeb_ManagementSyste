// Shared UI helpers: toast, confirm modal, tabs, formatting. Imported by every page.
import { initStorage, read } from './storage.js';
import { initNavigation } from './navigation.js';

export const money = (n, cur = read('settings', [])[0]?.currency || 'PKR') => `${cur} ${(Math.round(Number(n) * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function toast(message, type = 'success') {
  let region = document.querySelector('.toast-region');
  if (!region) { region = document.createElement('div'); region.className = 'toast-region'; region.setAttribute('role', 'status'); region.setAttribute('aria-live', 'polite'); document.body.append(region); }
  const t = document.createElement('div'); t.className = `toast ${type}`; t.textContent = message;
  region.append(t); setTimeout(() => t.remove(), 3500);
}

export function confirmDialog({ title, message, confirmLabel = 'Confirm', danger = false }) {
  return new Promise(resolve => {
    const prev = document.activeElement;
    const wrap = document.createElement('div'); wrap.className = 'modal-backdrop';
    wrap.innerHTML = `<div class="modal" role="alertdialog" aria-modal="true" aria-labelledby="cd-t" aria-describedby="cd-m">
      <h3 id="cd-t">${esc(title)}</h3><p id="cd-m">${esc(message)}</p>
      <div class="modal-actions"><button class="btn btn-secondary" data-x="0">Cancel</button>
      <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-x="1">${esc(confirmLabel)}</button></div></div>`;
    const done = (v) => { wrap.remove(); document.removeEventListener('keydown', onKey); prev?.focus(); resolve(v); };
    const onKey = (e) => { if (e.key === 'Escape') done(false); };
    wrap.addEventListener('click', e => { if (e.target === wrap) done(false); const b = e.target.closest('[data-x]'); if (b) done(b.dataset.x === '1'); });
    document.addEventListener('keydown', onKey); document.body.append(wrap); wrap.querySelector('[data-x="1"]').focus();
  });
}

export function initTabs(root = document) {
  root.querySelectorAll('[role="tablist"]').forEach(list => {
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const show = (tab) => tabs.forEach(t => {
      const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    tabs.forEach((t, i) => { t.addEventListener('click', () => show(t));
      t.addEventListener('keydown', e => { const n = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (n) { const next = tabs[(i + n + tabs.length) % tabs.length]; next.focus(); show(next); } }); });
    show(tabs.find(t => t.getAttribute('aria-selected') === 'true') || tabs[0]);
  });
}

let revealInitialized = false;
export function initReveal(root = document) {
  if (revealInitialized || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  revealInitialized = true;
  const seen = new WeakSet();
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
  }), { threshold: 0.12, rootMargin: '0px 0px -24px 0px' });
  const scan = node => {
    if (node.nodeType !== 1) return;
    if (node.matches('.card, .panel, .page-head')) reveal(node);
    node.querySelectorAll?.('.card, .panel, .page-head').forEach(reveal);
  };
  const reveal = el => { if (!seen.has(el)) { seen.add(el); el.classList.add('reveal-item'); observer.observe(el); } };
  scan(root.documentElement || root);
  new MutationObserver(records => records.forEach(record => record.addedNodes.forEach(scan))).observe(root.body || root, { childList: true, subtree: true });
}

initStorage();
document.addEventListener('DOMContentLoaded', () => { initNavigation(); initTabs(); initReveal(); });
