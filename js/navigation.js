// Mobile drawer toggle + active link highlighting for any page using [data-nav-toggle] / [data-nav].
export function initNavigation() {
  const here = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('[data-nav] a').forEach(a => {
    if (a.getAttribute('href')?.split('/').pop() === here) a.setAttribute('aria-current', 'page');
  });
  const btn = document.querySelector('[data-nav-toggle]'), nav = document.querySelector('[data-nav]');
  if (!btn || !nav) return;
  const set = (open) => { nav.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); };
  btn.addEventListener('click', () => set(!nav.classList.contains('open')));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
}
