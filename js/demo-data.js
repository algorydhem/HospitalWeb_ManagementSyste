// Central fictional demo data. All names are invented; relationships use ids.
const first = ['Aisha','Bilal','Chloe','Daniel','Elena','Farhan','Grace','Hamza','Iman','James','Khadija','Liam','Maya','Noah','Omar','Priya','Qasim','Rania','Sam','Tara'];
const last = ['Khan','Ahmed','Malik','Hussain','Raza','Sheikh','Butt','Chaudhry','Siddiqui','Qureshi'];
const blood = ['A+','B+','O+','AB+','A-','O-'];

export const departments = [
  ['Cardiology','Heart and vascular care'],['Neurology','Brain and nervous system'],
  ['Orthopedics','Bones, joints and sports injuries'],['Pediatrics','Care for infants and children'],
  ['Dermatology','Skin, hair and nail conditions'],['General Medicine','Primary and preventive care'],
  ['Gynecology','Women\'s health and maternity'],['ENT','Ear, nose and throat']
].map(([name, description], i) => ({ id: `DEP-${String(i + 1).padStart(4, '0')}`, name, description, status: 'Active' }));

const docs = [['Sara Rehman','MBBS, FCPS (Cardiology)',14],['Imran Nasir','MBBS, FCPS (Neurology)',18],
  ['Hira Anwar','MBBS, MS (Orthopedics)',11],['Usman Tariq','MBBS, DCH, FCPS (Pediatrics)',9],
  ['Nadia Farooq','MBBS, FCPS (Dermatology)',12],['Adeel Mirza','MBBS, MRCP (General Medicine)',16],
  ['Rabia Saeed','MBBS, FCPS (Gynecology)',15],['Kamran Yousaf','MBBS, FCPS (ENT)',10],
  ['Fatima Zafar','MBBS, FCPS (Cardiology)',8],['Zain Abbas','MBBS, FCPS (General Medicine)',7]];
export const doctors = docs.map(([name, qualifications, experience], i) => ({
  id: `DOC-${String(i + 1).padStart(4, '0')}`, name: `Dr. ${name}`, qualifications, experience,
  departmentId: departments[i < 8 ? i : (i === 8 ? 0 : 5)].id, fee: 2000 + (i % 4) * 500,
  days: ['Mon','Tue','Wed','Thu','Fri'].slice(i % 2, 4 + (i % 2)), hours: '09:00-16:00', status: 'Available'
}));

export const patients = Array.from({ length: 20 }, (_, i) => ({
  id: `PAT-${String(i + 1).padStart(4, '0')}`, name: `${first[i]} ${last[i % 10]}`,
  dob: `${1950 + ((i * 7) % 55)}-${String((i % 12) + 1).padStart(2, '0')}-${String((i % 27) + 1).padStart(2, '0')}`,
  gender: i % 2 ? 'Male' : 'Female', phone: `0300-555${String(1000 + i).slice(1)}`,
  email: `${first[i].toLowerCase()}.demo@example.com`, address: `${10 + i} Demo Street, Lahore`,
  emergencyContact: `Family member, 0300-555${String(2000 + i).slice(1)}`,
  bloodGroup: blood[i % blood.length], allergies: i % 5 === 0 ? 'Penicillin' : 'None'
}));

const statuses = ['Pending','Confirmed','Checked In','In Progress','Completed','Cancelled','No Show'];
export const appointments = Array.from({ length: 15 }, (_, i) => {
  const d = doctors[i % doctors.length];
  const day = new Date(Date.now() + (i < 4 ? 0 : i - 8) * 86400000).toISOString().slice(0, 10);
  return { id: `APT-${String(i + 1).padStart(4, '0')}`, patientId: patients[i].id, doctorId: d.id,
    departmentId: d.departmentId, date: day, time: `${String(9 + (i % 7)).padStart(2, '0')}:00`,
    type: i % 3 ? 'Consultation' : 'Follow-up', status: statuses[i % statuses.length] };
});


// ---- Phase 3 additions: wards, beds, admissions, invoices, revenue history ----
const ago = (n) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
const pad = (p, n) => `${p}-${String(n).padStart(4, '0')}`;
export const wards = [['General Ward A', 'General'], ['General Ward B', 'General'], ['ICU', 'Critical care'], ['Pediatric Ward', 'Pediatrics']]
  .map(([name, kind], i) => ({ id: pad('WRD', i + 1), name, kind }));
const bedIdx = [0, 1, 2, 6, 7, 12, 13, 18];
const reasons = ['Chest pain', 'Fracture', 'Pneumonia', 'Observation', 'Post-surgery care', 'Migraine', 'Fever', 'Dehydration'];
export const admissions = bedIdx.map((b, i) => ({ id: pad('ADM', i + 1), patientId: patients[i].id, doctorId: doctors[i % doctors.length].id,
  bedId: pad('BED', b + 1), wardId: wards[Math.floor(b / 6)].id, reason: reasons[i], date: ago(8 - i), status: i < 6 ? 'Admitted' : 'Discharged' }));
export const beds = Array.from({ length: 24 }, (_, b) => ({ id: pad('BED', b + 1), wardId: wards[Math.floor(b / 6)].id, number: String((b % 6) + 1),
  status: admissions.some(a => a.bedId === pad('BED', b + 1) && a.status === 'Admitted') ? 'Occupied' : [5, 11].includes(b) ? 'Maintenance' : b === 9 ? 'Reserved' : 'Available' }));

const svc = [['Consultation', 2500], ['Lab tests', 4200], ['Medication', 3100], ['Room charges', 9000], ['Procedure', 15000]];
export const invoices = Array.from({ length: 10 }, (_, i) => {
  const second = svc[1 + (i % 4)], items = [{ desc: svc[0][0], qty: 1, price: svc[0][1] }, { desc: second[0], qty: 1 + (i % 2), price: second[1] }];
  const subC = items.reduce((s, x) => s + x.qty * x.price * 100, 0), discC = (i % 3) * 50000, totC = subC - discC; // integer cents avoid float drift
  const paidC = i % 4 === 0 ? totC : i % 4 === 1 ? Math.round(totC / 200) * 100 : 0, date = ago(3 + i * 2);
  const status = paidC >= totC ? 'Paid' : paidC > 0 ? 'Partially Paid' : (3 + i * 2) > 14 ? 'Overdue' : 'Pending';
  return { id: pad('INV', i + 1), patientId: patients[i + 2].id, date, items, discount: discC / 100, total: totC / 100, paid: paidC / 100, status,
    payments: paidC ? [{ id: pad('PAY', i + 1), date, amount: paidC / 100, method: ['Cash', 'Card', 'Bank transfer'][i % 3] }] : [] };
});
const mon = (n) => { const d = new Date(); d.setMonth(d.getMonth() - n); return d.toLocaleString('en', { month: 'short' }); };
export const revenueHistory = [412000, 438000, 465000, 451000, 489000].map((amount, i) => ({ month: mon(5 - i), amount }));


// ---- Phase 5/6 additions: clinical, pharmacy, inventory, staff, finance extras ----
const fut = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
export const labTests = [['Complete Blood Count', 'Hematology', 1800, 'x10^9/L', 4, 11], ['Fasting Glucose', 'Biochemistry', 700, 'mg/dL', 70, 100], ['Total Cholesterol', 'Biochemistry', 1200, 'mg/dL', 0, 200], ['Creatinine', 'Biochemistry', 900, 'mg/dL', 0.6, 1.3], ['Hemoglobin', 'Hematology', 600, 'g/dL', 12, 17], ['TSH', 'Endocrinology', 1500, 'mIU/L', 0.4, 4], ['ALT', 'Liver', 800, 'U/L', 7, 56], ['Vitamin D', 'Biochemistry', 2800, 'ng/mL', 30, 100]]
  .map(([name, category, price, unit, low, high], i) => ({ id: pad('LT', i + 1), name, category, price, unit, low, high }));
const lstat = ['Ordered', 'Sample Collected', 'Processing', 'Completed', 'Verified'];
export const labOrders = Array.from({ length: 10 }, (_, i) => { const t = labTests[i % 8], st = lstat[i % 5], mid = (t.low + t.high) / 2;
  return { id: pad('LAB', i + 1), patientId: patients[i].id, doctorId: doctors[i % doctors.length].id, testId: t.id, date: ago(2 + i), status: st, result: i % 5 >= 3 ? Math.round((i % 2 ? mid * 1.4 : mid) * 10) / 10 : '', verifiedBy: st === 'Verified' ? 'Lab Supervisor' : '' }; });
export const suppliers = [['MediSupply Co.', '0321-5550101'], ['HealthPlus Distributors', '0321-5550102'], ['PharmaLink', '0321-5550103'], ['CareEquip Ltd', '0321-5550104'], ['LabWorld', '0321-5550105']]
  .map(([name, phone], i) => ({ id: pad('SUP', i + 1), name, phone, email: `sales${i + 1}@supplier.example`, status: 'Active' }));
const meds = [['Paracetamol 500mg', 'Analgesic', 'Panadol Labs'], ['Amoxicillin 500mg', 'Antibiotic', 'Sami Pharma'], ['Ibuprofen 400mg', 'Analgesic', 'Getz Pharma'], ['Metformin 500mg', 'Antidiabetic', 'Searle'], ['Atorvastatin 20mg', 'Cardiovascular', 'Hilton Pharma'], ['Amlodipine 5mg', 'Cardiovascular', 'Martin Dow'], ['Omeprazole 20mg', 'Gastro', 'Ferozsons'], ['Cetirizine 10mg', 'Antihistamine', 'Abbott'], ['Azithromycin 250mg', 'Antibiotic', 'Sami Pharma'], ['Salbutamol Inhaler', 'Respiratory', 'GSK'], ['Vitamin D3 1000IU', 'Supplement', 'Platinum'], ['Losartan 50mg', 'Cardiovascular', 'Getz Pharma'], ['ORS Sachet', 'Rehydration', 'Searle'], ['Diclofenac 50mg', 'Analgesic', 'Novartis'], ['Insulin Glargine', 'Antidiabetic', 'Sanofi']];
export const medicines = meds.map(([name, category, manufacturer], i) => ({ id: pad('MED', i + 1), name, category, manufacturer, supplierId: suppliers[i % 5].id, batch: `B${2400 + i}`,
  expiry: fut(i === 3 ? 20 : i === 7 ? -10 : 60 + i * 30), stock: i === 2 ? 8 : i === 9 ? 12 : 60 + i * 7, reorder: 20, buyPrice: 20 + i * 5, sellPrice: 30 + i * 7 }));
export const prescriptions = Array.from({ length: 8 }, (_, i) => ({ id: pad('RX', i + 1), patientId: patients[i].id, doctorId: doctors[i % doctors.length].id, date: ago(1 + i), medicineId: medicines[i].id,
  dosage: ['1 tablet', '2 tablets', '1 capsule'][i % 3], frequency: ['Twice daily', 'Three times daily', 'Once daily'][i % 3], duration: `${5 + i} days`, instructions: 'Take after meals with water.' }));
const dx = [['Chest tightness, fatigue', 'Mild hypertension'], ['Headache, dizziness', 'Migraine'], ['Knee pain', 'Osteoarthritis'], ['Fever, cough', 'Viral infection'], ['Skin rash', 'Contact dermatitis'], ['Sore throat', 'Tonsillitis'], ['Back pain', 'Muscle strain'], ['Abdominal pain', 'Gastritis']];
export const medicalRecords = dx.map(([symptoms, diagnosis], i) => ({ id: pad('MRC', i + 1), patientId: patients[i].id, doctorId: doctors[i % doctors.length].id, date: ago(1 + i), symptoms, diagnosis,
  bp: `${118 + i * 2}/${76 + i}`, pulse: 70 + i * 2, temp: Math.round((36.6 + (i % 3) * 0.3) * 10) / 10, notes: 'Patient examined, no acute distress.', treatment: 'Medication and rest.', followUp: 'Review in 2 weeks.' }));
const desig = ['Head Nurse', 'Receptionist', 'Lab Technician', 'Pharmacist', 'Accountant', 'Nurse', 'Ward Attendant', 'Radiographer', 'HR Officer', 'Nurse'];
export const staff = desig.map((designation, i) => ({ id: pad('STF', i + 1), name: `${first[(i + 10) % 20]} ${last[(i + 3) % 10]}`, designation, departmentId: departments[i % 8].id, phone: `0300-556${String(1000 + i).slice(1)}`, email: `staff${i + 1}@medicore.example`, status: i === 8 ? 'On Leave' : 'Active', joined: `20${15 + (i % 8)}-0${(i % 9) + 1}-10` }));
export const attendance = staff.flatMap((s, i) => [0, 1, 2].map(d => ({ id: pad('ATT', i * 3 + d + 1), staffId: s.id, date: ago(d), status: ['Present', 'Present', 'Late', 'Absent', 'Leave'][(i + d) % 5] })));
export const expenses = [['Utilities', 'Electricity bill', 185000], ['Supplies', 'Surgical consumables', 96000], ['Salaries', 'Support staff payroll', 640000], ['Maintenance', 'Generator service', 42000], ['Utilities', 'Water and gas', 31000], ['Supplies', 'Cleaning supplies', 18500], ['Maintenance', 'Lift inspection', 27000], ['Other', 'Staff training', 35000]]
  .map(([category, description, amount], i) => ({ id: pad('EXP', i + 1), date: ago(2 + i * 3), category, description, amount }));
export const inventory = [['Surgical gloves', 'Consumables', 'box'], ['Syringes 5ml', 'Consumables', 'box'], ['Face masks', 'Consumables', 'box'], ['Bandages', 'Consumables', 'pack'], ['IV sets', 'Equipment', 'pcs'], ['Alcohol swabs', 'Consumables', 'box'], ['Catheters', 'Equipment', 'pcs'], ['Gauze rolls', 'Consumables', 'pack'], ['Thermometers', 'Equipment', 'pcs'], ['Oxygen masks', 'Equipment', 'pcs']]
  .map(([name, category, unit], i) => ({ id: pad('ITM', i + 1), name, category, unit, supplierId: suppliers[i % 5].id, stock: i === 4 ? 6 : 40 + i * 5, reorder: 15, cost: 150 + i * 40 }));
export const purchases = [0, 1, 2, 3, 4].map(i => ({ id: pad('PUR', i + 1), date: ago(4 + i * 4), itemId: inventory[i].id, supplierId: inventory[i].supplierId, qty: 20 + i * 5, unitCost: inventory[i].cost }));
export const stockMovements = [{ id: pad('MOV', 1), date: ago(3), kind: 'Inventory', itemId: 'ITM-0001', change: -10, reason: 'Issued to wards' }, { id: pad('MOV', 2), date: ago(2), kind: 'Medicine', itemId: 'MED-0003', change: -12, reason: 'Dispensed' }, { id: pad('MOV', 3), date: ago(1), kind: 'Inventory', itemId: 'ITM-0005', change: -14, reason: 'Issued to wards' }];
export const notifications = [['Low stock', 'Ibuprofen 400mg is below its reorder level.'], ['Expiry warning', 'Cetirizine 10mg has passed its expiry date.'], ['Lab result', 'A lab report is ready for verification.'], ['Appointments', 'Five appointments are scheduled today.'], ['Billing', 'Several invoices are overdue.'], ['System', 'Demo data was loaded successfully.']]
  .map(([title, message], i) => ({ id: pad('NTF', i + 1), date: ago(i), title, message, status: i < 3 ? 'Unread' : 'Read' }));
export const settings = [{ id: 'main', hospitalName: 'MediCore Hospital', logoText: 'MediCore', address: '12 Demo Avenue, Lahore', phone: '042-111-000-111', email: 'info@medicore.example', hours: 'Mon to Sat, 8:00 to 20:00', currency: 'PKR', adminName: 'Demo Admin', adminEmail: 'admin@medicore.example' }];

export const SEED = { departments, doctors, patients, appointments, wards, beds, admissions, invoices, revenueHistory, labTests, labOrders, suppliers, medicines, prescriptions, medicalRecords, staff, attendance, expenses, inventory, purchases, stockMovements, notifications, settings };
