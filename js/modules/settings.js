import { all, update, esc, toast, confirmDialog } from '../crud.js';
import { resetDemoData } from '../storage.js';
import { getSession } from '../demo-auth.js';
import { validateForm, required, email, phone } from '../validation.js';
const app = document.getElementById('app'), CUR = ['PKR', 'USD', 'EUR', 'GBP', 'AED', 'SAR'];
if (app) { const s = all('settings')[0], me = getSession(), prof = app.dataset.view === 'profile';
  const fld = (n, l, v, t = 'text') => `<div class="field"><label for="s-${n}">${l}</label><input class="input" id="s-${n}" name="${n}" type="${t}" value="${esc(v)}"><span class="field-error" role="alert"></span></div>`;
  app.innerHTML = `<div class="page-head"><h1>${prof ? 'My Profile' : 'Settings'}</h1><p>${prof ? `Signed in as ${esc(me?.role)} (demo session).` : 'Hospital details and demo preferences are saved in this browser.'}</p></div>
  <form class="card" id="sf" novalidate style="max-width:760px;margin-bottom:20px"><h3>${prof ? 'Admin profile' : 'Hospital details'}</h3><div class="form-grid">${prof ? fld('adminName', 'Name', s.adminName) + fld('adminEmail', 'Email', s.adminEmail, 'email') :
    fld('hospitalName', 'Hospital name', s.hospitalName) + fld('logoText', 'Logo text', s.logoText) + fld('address', 'Address', s.address) + fld('phone', 'Phone', s.phone, 'tel') + fld('email', 'Email', s.email, 'email') + fld('hours', 'Opening hours', s.hours) +
    `<div class="field"><label for="s-currency">Currency</label><select class="select" id="s-currency" name="currency">${CUR.map(c => `<option ${c === s.currency ? 'selected' : ''}>${c}</option>`).join('')}</select><span class="field-error"></span></div>`}</div><button class="btn btn-primary">Save changes</button></form>
  ${prof ? '' : `<div class="card" style="max-width:760px"><h3>Demo data</h3><p>Reset everything in this browser to the original fictional sample records. Your changes will be lost.</p><button class="btn btn-danger" id="rs">Reset demo data</button></div>`}`;
  document.getElementById('sf').onsubmit = (e) => { e.preventDefault(); const f = e.target;
    const rules = prof ? { adminName: [required('Name')], adminEmail: [required('Email'), email] } : { hospitalName: [required('Hospital name')], logoText: [required('Logo text')], address: [required('Address')], phone: [required('Phone'), phone], email: [required('Email'), email], hours: [required('Opening hours')] };
    if (!validateForm(f, rules)) return; update('settings', 'main', Object.fromEntries(new FormData(f))); toast('Settings saved.'); };
  document.getElementById('rs')?.addEventListener('click', async () => { if (await confirmDialog({ title: 'Reset all demo data?', message: 'All records, changes and settings in this browser will be replaced with the original sample data. This cannot be undone.', confirmLabel: 'Reset demo data', danger: true })) { resetDemoData(); toast('Demo data reset.'); setTimeout(() => location.reload(), 600); } }); }
