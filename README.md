# MediCore – Healthcare, Connected.

A frontend-only hospital website, management system and patient portal built with **HTML5, CSS3 and vanilla JavaScript (ES modules)**. No frameworks, backend or database. All data is fictional and lives in your browser's LocalStorage.

> **Demo only.** Role selection is simulated authentication, not security. Never enter real patient data.

## Run it
ES modules need a web server (they do not work from `file://`).

```
cd MediCore
python3 -m http.server 8000
```
Open http://localhost:8000 (any static server works, including GitHub Pages).

## Try it
- **Public site:** `index.html`, doctors, departments, six-step booking (`appointments.html`, with cancel and reschedule), contact.
- **Demo login:** `login.html` has quick buttons for Admin, Receptionist, Doctor, Nurse, Lab Technician, Pharmacist, Accountant and Patient. Each role sees different menu items.
- **Admin:** dashboard, patients (with profile tabs), doctors, departments, appointments (table and calendar), admissions, wards and beds, discharges, medical records, prescriptions, laboratory, pharmacy, billing, payments, expenses, staff, attendance, inventory, suppliers, reports, notifications, settings, profile.
- **Patient portal:** log in as Patient (pick a demo patient) to see only that patient's appointments, records, prescriptions, lab reports, invoices and profile.
- **Reset:** Settings > Reset demo data (asks for confirmation).

## Structure
```
css/   style (tokens, base), components, website, dashboard, portal, responsive
js/    storage, demo-data (all seed records), demo-auth, validation, main (toast, confirm, tabs, money)
       crud (reusable table/form/CSV), print (printable documents), shell (admin layout)
       site (public layout), doctors + appointments (public), dashboard, portal, portal-pages
js/modules/  one file per admin area (patients, billing, laboratory, ...)
admin/ portal/  pages
```
Seed data: 20 patients, 10 doctors, 8 departments, 15 appointments, 8 admissions, 24 beds, 15 medicines, 10 invoices, 8 prescriptions, 10 lab orders, 10 staff. Records reference each other by ID. Storage is versioned (`js/storage.js`); bumping `VERSION` reseeds, and malformed LocalStorage falls back safely.

## Notes
- Money uses integer-cent arithmetic to avoid floating point errors.
- Printing: open a record, prescription, lab report, invoice or receipt with View or Print, then use the Print button.
- Hero and doctor images are placeholders: add `assets/images/hero.jpg` and swap the `<img>` shown in the comment in `index.html`.
- Browser testing done with Playwright (Chromium): all pages load with no console errors and no horizontal overflow at 1280px and 375px.
