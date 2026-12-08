// Minimal reusable form validation. rules: { fieldName: [(value) => errorMessage | ''] }
export const required = (label) => (v) => String(v ?? '').trim() ? '' : `${label} is required.`;
export const email = (v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Enter a valid email address.';
export const phone = (v) => !v || /^[0-9+\-\s]{7,16}$/.test(v) ? '' : 'Enter a valid phone number.';
export function validateForm(form, rules) {
  let ok = true;
  Object.entries(rules).forEach(([name, checks]) => {
    const el = form.elements[name]; if (!el) return;
    const msg = checks.map(c => c(el.value)).find(Boolean) || '';
    const field = el.closest('.field');
    if (field) {
      field.classList.toggle('invalid', !!msg);
      const err = field.querySelector('.field-error'); if (err) err.textContent = msg;
    }
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (msg) ok = false;
  });
  return ok;
}
