import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { Patient, Visit, LabTest, TestCategory, Doctor, ExternalLab, InventoryItem, LabSettings, User } from '@/types';

interface DataContextType {
  patients: Patient[];
  visits: Visit[];
  tests: LabTest[];
  categories: TestCategory[];
  doctors: Doctor[];
  labs: ExternalLab[];
  inventory: InventoryItem[];
  users: User[];
  settings: LabSettings;
  addPatient: (p: Omit<Patient, 'id' | 'createdAt'>) => Patient;
  updatePatient: (p: Patient) => void;
  deletePatient: (id: string) => void;
  addVisit: (v: Omit<Visit, 'id'>) => Visit;
  updateVisit: (v: Visit) => void;
  addTest: (t: Omit<LabTest, 'id'>) => void;
  updateTest: (t: LabTest) => void;
  deleteTest: (id: string) => void;
  addCategory: (c: Omit<TestCategory, 'id'>) => void;
  updateCategory: (c: TestCategory) => void;
  deleteCategory: (id: string) => void;
  addDoctor: (d: Omit<Doctor, 'id'>) => void;
  updateDoctor: (d: Doctor) => void;
  deleteDoctor: (id: string) => void;
  addLab: (l: Omit<ExternalLab, 'id'>) => void;
  updateLab: (l: ExternalLab) => void;
  deleteLab: (id: string) => void;
  addInventoryItem: (i: Omit<InventoryItem, 'id'>) => void;
  updateInventoryItem: (i: InventoryItem) => void;
  deleteInventoryItem: (id: string) => void;
  addUser: (u: Omit<User, 'id'>) => void;
  updateUser: (u: User) => void;
  deleteUser: (id: string) => void;
  updateSettings: (s: LabSettings) => void;
  exportAllData: () => string;
  importAllData: (json: string) => boolean;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const uid = () => crypto.randomUUID();

const defaultCategories: TestCategory[] = [
  { id: 'cat-1', name: 'Hematology', color: '#3b82f6' },
  { id: 'cat-2', name: 'Clinical Chemistry', color: '#10b981' },
  { id: 'cat-3', name: 'Microbiology & Culture', color: '#f59e0b' },
  { id: 'cat-4', name: 'Urinalysis', color: '#8b5cf6' },
  { id: 'cat-5', name: 'Serology & Immunology', color: '#ef4444' },
  { id: 'cat-6', name: 'Coagulation', color: '#ec4899' },
  { id: 'cat-7', name: 'Thyroid Function', color: '#06b6d4' },
  { id: 'cat-8', name: 'Liver Function', color: '#84cc16' },
  { id: 'cat-9', name: 'Lipid Profile', color: '#f97316' },
  { id: 'cat-10', name: 'Stool Analysis', color: '#6b7280' },
  { id: 'cat-11', name: 'Semen Analysis', color: '#14b8a6' },
  { id: 'cat-12', name: 'Renal Function', color: '#a855f7' },
  { id: 'cat-13', name: 'Diabetes & HbA1c', color: '#f43f5e' },
  { id: 'cat-14', name: 'Hormones', color: '#0ea5e9' },
  { id: 'cat-15', name: 'Tumor Markers', color: '#dc2626' },
  { id: 'cat-16', name: 'Electrolytes', color: '#65a30d' },
  { id: 'cat-17', name: 'Blood Bank', color: '#b91c1c' },
  { id: 'cat-18', name: 'Parasitology', color: '#ca8a04' },
];

const defaultTests: LabTest[] = [
  // Hematology - CBC Profile
  { id: 't-1', name: 'CBC (Complete Blood Count)', price: 15, unit: '', normalRange: '', categoryId: 'cat-1', isProfile: true, profileTests: ['t-2','t-3','t-4','t-5','t-6','t-7','t-8','t-9'], comments: ['Anisocytosis', 'Poikilocytosis', 'Target cells', 'Hypochromia', 'Microcytosis'] },
  { id: 't-2', name: 'WBC', price: 5, unit: '×10³/µL', normalRange: '4.0-11.0', normalMin: 4, normalMax: 11, categoryId: 'cat-1', isProfile: false },
  { id: 't-3', name: 'RBC', price: 5, unit: '×10⁶/µL', normalRange: '4.5-5.5', normalMin: 4.5, normalMax: 5.5, categoryId: 'cat-1', isProfile: false },
  { id: 't-4', name: 'Hemoglobin (Hb)', price: 5, unit: 'g/dL', normalRange: '12.0-17.0', normalMin: 12, normalMax: 17, categoryId: 'cat-1', isProfile: false },
  { id: 't-5', name: 'Hematocrit (HCT)', price: 5, unit: '%', normalRange: '36-50', normalMin: 36, normalMax: 50, categoryId: 'cat-1', isProfile: false },
  { id: 't-6', name: 'MCV', price: 5, unit: 'fL', normalRange: '80-100', normalMin: 80, normalMax: 100, categoryId: 'cat-1', isProfile: false },
  { id: 't-7', name: 'MCH', price: 5, unit: 'pg', normalRange: '27-33', normalMin: 27, normalMax: 33, categoryId: 'cat-1', isProfile: false },
  { id: 't-8', name: 'MCHC', price: 5, unit: 'g/dL', normalRange: '32-36', normalMin: 32, normalMax: 36, categoryId: 'cat-1', isProfile: false },
  { id: 't-9', name: 'Platelets', price: 5, unit: '×10³/µL', normalRange: '150-400', normalMin: 150, normalMax: 400, categoryId: 'cat-1', isProfile: false },
  { id: 't-10', name: 'ESR', price: 5, unit: 'mm/hr', normalRange: '0-20', normalMin: 0, normalMax: 20, categoryId: 'cat-1', isProfile: false },
  { id: 't-11', name: 'Blood Film for Malaria', price: 10, unit: '', normalRange: 'Negative', categoryId: 'cat-1', isProfile: false },
  // Biochemistry
  { id: 't-12', name: 'Fasting Blood Sugar', price: 8, unit: 'mg/dL', normalRange: '70-110', normalMin: 70, normalMax: 110, categoryId: 'cat-2', isProfile: false },
  { id: 't-13', name: 'Random Blood Sugar', price: 8, unit: 'mg/dL', normalRange: '70-140', normalMin: 70, normalMax: 140, categoryId: 'cat-2', isProfile: false },
  { id: 't-14', name: 'Urea', price: 10, unit: 'mg/dL', normalRange: '15-45', normalMin: 15, normalMax: 45, categoryId: 'cat-2', isProfile: false },
  { id: 't-15', name: 'Creatinine', price: 10, unit: 'mg/dL', normalRange: '0.6-1.2', normalMin: 0.6, normalMax: 1.2, categoryId: 'cat-2', isProfile: false },
  { id: 't-16', name: 'Uric Acid', price: 10, unit: 'mg/dL', normalRange: '3.5-7.0', normalMin: 3.5, normalMax: 7, categoryId: 'cat-2', isProfile: false },
  // Lipid Profile
  { id: 't-17', name: 'Lipid Profile', price: 30, unit: '', normalRange: '', categoryId: 'cat-9', isProfile: true, profileTests: ['t-18','t-19','t-20','t-21','t-22'] },
  { id: 't-18', name: 'Total Cholesterol', price: 10, unit: 'mg/dL', normalRange: '<200', normalMin: 0, normalMax: 200, categoryId: 'cat-9', isProfile: false },
  { id: 't-19', name: 'Triglycerides', price: 10, unit: 'mg/dL', normalRange: '<150', normalMin: 0, normalMax: 150, categoryId: 'cat-9', isProfile: false },
  { id: 't-20', name: 'HDL', price: 10, unit: 'mg/dL', normalRange: '>40', normalMin: 40, normalMax: 999, categoryId: 'cat-9', isProfile: false },
  { id: 't-21', name: 'LDL', price: 10, unit: 'mg/dL', normalRange: '<130', normalMin: 0, normalMax: 130, categoryId: 'cat-9', isProfile: false },
  { id: 't-22', name: 'VLDL', price: 10, unit: 'mg/dL', normalRange: '<30', normalMin: 0, normalMax: 30, categoryId: 'cat-9', isProfile: false },
  // Liver Function
  { id: 't-23', name: 'Liver Function Tests', price: 40, unit: '', normalRange: '', categoryId: 'cat-8', isProfile: true, profileTests: ['t-24','t-25','t-26','t-27','t-28'] },
  { id: 't-24', name: 'SGOT (AST)', price: 10, unit: 'U/L', normalRange: '5-40', normalMin: 5, normalMax: 40, categoryId: 'cat-8', isProfile: false },
  { id: 't-25', name: 'SGPT (ALT)', price: 10, unit: 'U/L', normalRange: '5-40', normalMin: 5, normalMax: 40, categoryId: 'cat-8', isProfile: false },
  { id: 't-26', name: 'Alkaline Phosphatase', price: 10, unit: 'U/L', normalRange: '40-150', normalMin: 40, normalMax: 150, categoryId: 'cat-8', isProfile: false },
  { id: 't-27', name: 'Total Bilirubin', price: 10, unit: 'mg/dL', normalRange: '0.1-1.2', normalMin: 0.1, normalMax: 1.2, categoryId: 'cat-8', isProfile: false },
  { id: 't-28', name: 'Direct Bilirubin', price: 10, unit: 'mg/dL', normalRange: '0.0-0.3', normalMin: 0, normalMax: 0.3, categoryId: 'cat-8', isProfile: false },
  // Thyroid
  { id: 't-29', name: 'Thyroid Profile', price: 50, unit: '', normalRange: '', categoryId: 'cat-7', isProfile: true, profileTests: ['t-30','t-31','t-32'] },
  { id: 't-30', name: 'TSH', price: 20, unit: 'mIU/L', normalRange: '0.4-4.0', normalMin: 0.4, normalMax: 4, categoryId: 'cat-7', isProfile: false },
  { id: 't-31', name: 'Free T3', price: 15, unit: 'pg/mL', normalRange: '2.0-4.4', normalMin: 2, normalMax: 4.4, categoryId: 'cat-7', isProfile: false },
  { id: 't-32', name: 'Free T4', price: 15, unit: 'ng/dL', normalRange: '0.8-1.8', normalMin: 0.8, normalMax: 1.8, categoryId: 'cat-7', isProfile: false },
  // Coagulation
  { id: 't-33', name: 'Coagulation Profile', price: 25, unit: '', normalRange: '', categoryId: 'cat-6', isProfile: true, profileTests: ['t-34','t-35','t-36'] },
  { id: 't-34', name: 'PT (Prothrombin Time)', price: 10, unit: 'seconds', normalRange: '11-15', normalMin: 11, normalMax: 15, categoryId: 'cat-6', isProfile: false },
  { id: 't-35', name: 'PTT', price: 10, unit: 'seconds', normalRange: '25-35', normalMin: 25, normalMax: 35, categoryId: 'cat-6', isProfile: false },
  { id: 't-36', name: 'INR', price: 10, unit: '', normalRange: '0.8-1.2', normalMin: 0.8, normalMax: 1.2, categoryId: 'cat-6', isProfile: false },
  // Urinalysis
  { id: 't-37', name: 'Urine General', price: 8, unit: '', normalRange: '', categoryId: 'cat-4', isProfile: false },
  // Stool
  { id: 't-38', name: 'Stool General', price: 8, unit: '', normalRange: '', categoryId: 'cat-10', isProfile: false },
  // Serology
  { id: 't-39', name: 'Widal Test', price: 15, unit: '', normalRange: 'Negative', categoryId: 'cat-5', isProfile: false },
  { id: 't-40', name: 'CRP', price: 10, unit: 'mg/L', normalRange: '<6', normalMin: 0, normalMax: 6, categoryId: 'cat-5', isProfile: false },
  { id: 't-41', name: 'RF (Rheumatoid Factor)', price: 12, unit: 'IU/mL', normalRange: '<14', normalMin: 0, normalMax: 14, categoryId: 'cat-5', isProfile: false },
  // Microbiology
  { id: 't-42', name: 'Culture & Sensitivity', price: 30, unit: '', normalRange: '', categoryId: 'cat-3', isProfile: false },
  // Semen
  { id: 't-43', name: 'Semen Analysis', price: 25, unit: '', normalRange: '', categoryId: 'cat-11', isProfile: true, profileTests: [], comments: ['Normozoospermia', 'Oligozoospermia', 'Asthenozoospermia', 'Teratozoospermia', 'Azoospermia'] },
];

const defaultSettings: LabSettings = {
  labName: 'Medical Laboratory',
  labAddress: '',
  labPhone: '',
  doctorName: '',
};

function loadState<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch { return fallback; }
}

function saveState(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [patients, setPatients] = useState<Patient[]>(() => loadState('lms_patients', []));
  const [visits, setVisits] = useState<Visit[]>(() => loadState('lms_visits', []));
  const [tests, setTests] = useState<LabTest[]>(() => loadState('lms_tests', defaultTests));
  const [categories, setCategories] = useState<TestCategory[]>(() => loadState('lms_categories', defaultCategories));
  const [doctors, setDoctors] = useState<Doctor[]>(() => loadState('lms_doctors', []));
  const [labs, setLabs] = useState<ExternalLab[]>(() => loadState('lms_labs', []));
  const [inventory, setInventory] = useState<InventoryItem[]>(() => loadState('lms_inventory', []));
  const [users, setUsers] = useState<User[]>(() => loadState('lms_users', []));
  const [settings, setSettings] = useState<LabSettings>(() => loadState('lms_settings', defaultSettings));

  useEffect(() => { saveState('lms_patients', patients); }, [patients]);
  useEffect(() => { saveState('lms_visits', visits); }, [visits]);
  useEffect(() => { saveState('lms_tests', tests); }, [tests]);
  useEffect(() => { saveState('lms_categories', categories); }, [categories]);
  useEffect(() => { saveState('lms_doctors', doctors); }, [doctors]);
  useEffect(() => { saveState('lms_labs', labs); }, [labs]);
  useEffect(() => { saveState('lms_inventory', inventory); }, [inventory]);
  useEffect(() => { saveState('lms_users', users); }, [users]);
  useEffect(() => { saveState('lms_settings', settings); }, [settings]);

  const addPatient = useCallback((p: Omit<Patient, 'id' | 'createdAt'>) => {
    const newP: Patient = { ...p, id: uid(), createdAt: new Date().toISOString() };
    setPatients(prev => [...prev, newP]);
    return newP;
  }, []);
  const updatePatient = useCallback((p: Patient) => setPatients(prev => prev.map(x => x.id === p.id ? p : x)), []);
  const deletePatient = useCallback((id: string) => setPatients(prev => prev.filter(x => x.id !== id)), []);

  const addVisit = useCallback((v: Omit<Visit, 'id'>) => {
    const newV: Visit = { ...v, id: uid() };
    setVisits(prev => [...prev, newV]);
    return newV;
  }, []);
  const updateVisit = useCallback((v: Visit) => setVisits(prev => prev.map(x => x.id === v.id ? v : x)), []);

  const addTest = useCallback((t: Omit<LabTest, 'id'>) => setTests(prev => [...prev, { ...t, id: uid() }]), []);
  const updateTest = useCallback((t: LabTest) => setTests(prev => prev.map(x => x.id === t.id ? t : x)), []);
  const deleteTest = useCallback((id: string) => setTests(prev => prev.filter(x => x.id !== id)), []);

  const addCategory = useCallback((c: Omit<TestCategory, 'id'>) => setCategories(prev => [...prev, { ...c, id: uid() }]), []);
  const updateCategory = useCallback((c: TestCategory) => setCategories(prev => prev.map(x => x.id === c.id ? c : x)), []);
  const deleteCategory = useCallback((id: string) => setCategories(prev => prev.filter(x => x.id !== id)), []);

  const addDoctor = useCallback((d: Omit<Doctor, 'id'>) => setDoctors(prev => [...prev, { ...d, id: uid() }]), []);
  const updateDoctor = useCallback((d: Doctor) => setDoctors(prev => prev.map(x => x.id === d.id ? d : x)), []);
  const deleteDoctor = useCallback((id: string) => setDoctors(prev => prev.filter(x => x.id !== id)), []);

  const addLab = useCallback((l: Omit<ExternalLab, 'id'>) => setLabs(prev => [...prev, { ...l, id: uid() }]), []);
  const updateLab = useCallback((l: ExternalLab) => setLabs(prev => prev.map(x => x.id === l.id ? l : x)), []);
  const deleteLab = useCallback((id: string) => setLabs(prev => prev.filter(x => x.id !== id)), []);

  const addInventoryItem = useCallback((i: Omit<InventoryItem, 'id'>) => setInventory(prev => [...prev, { ...i, id: uid() }]), []);
  const updateInventoryItem = useCallback((i: InventoryItem) => setInventory(prev => prev.map(x => x.id === i.id ? i : x)), []);
  const deleteInventoryItem = useCallback((id: string) => setInventory(prev => prev.filter(x => x.id !== id)), []);

  const addUser = useCallback((u: Omit<User, 'id'>) => setUsers(prev => [...prev, { ...u, id: uid() }]), []);
  const updateUser = useCallback((u: User) => setUsers(prev => prev.map(x => x.id === u.id ? u : x)), []);
  const deleteUser = useCallback((id: string) => setUsers(prev => prev.filter(x => x.id !== id)), []);

  const updateSettings = useCallback((s: LabSettings) => setSettings(s), []);

  const exportAllData = useCallback(() => {
    const data = {
      version: 1,
      exportedAt: new Date().toISOString(),
      patients, visits, tests, categories, doctors, labs, inventory, users, settings,
    };
    return JSON.stringify(data, null, 2);
  }, [patients, visits, tests, categories, doctors, labs, inventory, users, settings]);

  const importAllData = useCallback((json: string): boolean => {
    try {
      const data = JSON.parse(json);
      if (!data.version || !data.exportedAt) return false;
      if (data.patients) setPatients(data.patients);
      if (data.visits) setVisits(data.visits);
      if (data.tests) setTests(data.tests);
      if (data.categories) setCategories(data.categories);
      if (data.doctors) setDoctors(data.doctors);
      if (data.labs) setLabs(data.labs);
      if (data.inventory) setInventory(data.inventory);
      if (data.users) setUsers(data.users);
      if (data.settings) setSettings(data.settings);
      return true;
    } catch {
      return false;
    }
  }, []);

  return (
    <DataContext.Provider value={{
      patients, visits, tests, categories, doctors, labs, inventory, users, settings,
      addPatient, updatePatient, deletePatient,
      addVisit, updateVisit,
      addTest, updateTest, deleteTest,
      addCategory, updateCategory, deleteCategory,
      addDoctor, updateDoctor, deleteDoctor,
      addLab, updateLab, deleteLab,
      addInventoryItem, updateInventoryItem, deleteInventoryItem,
      addUser, updateUser, deleteUser,
      updateSettings,
      exportAllData, importAllData,
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}
