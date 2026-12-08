// DEMONSTRATION authentication only. Role selection in a frontend app is NOT security.
import { find } from './storage.js';
export const ROLES = ['Admin', 'Receptionist', 'Doctor', 'Nurse', 'Lab Technician', 'Pharmacist', 'Accountant', 'Patient'];
const K = 'medicore:session';
const COMMON = ['dashboard', 'notifications', 'profile'];
export const ACCESS = {
  Admin: '*',
  Receptionist: [...COMMON, 'patients', 'doctors', 'departments', 'appointments', 'admissions', 'wards', 'billing', 'payments'],
  Doctor: [...COMMON, 'patients', 'appointments', 'admissions', 'medical-records', 'prescriptions', 'laboratory'],
  Nurse: [...COMMON, 'patients', 'appointments', 'admissions', 'wards', 'discharges', 'medical-records'],
  'Lab Technician': [...COMMON, 'patients', 'laboratory'],
  Pharmacist: [...COMMON, 'prescriptions', 'pharmacy', 'inventory', 'suppliers'],
  Accountant: [...COMMON, 'billing', 'payments', 'expenses', 'reports', 'staff', 'attendance']
};
export const getSession = () => { try { return JSON.parse(sessionStorage.getItem(K)); } catch { return null; } };
export function login(role, patientId = null) {
  const name = role === 'Patient' ? (find('patients', patientId)?.name ?? 'Demo Patient') : `Demo ${role}`;
  try { sessionStorage.setItem(K, JSON.stringify({ role, name, patientId })); } catch { /* storage blocked */ }
  return getSession();
}
export const logout = () => { try { sessionStorage.removeItem(K); } catch { /* ignore */ } };
export const homeFor = (role) => role === 'Patient' ? 'portal/dashboard.html' : 'admin/dashboard.html';
export const canOpen = (role, slug) => ACCESS[role] === '*' || ACCESS[role]?.includes(slug);
