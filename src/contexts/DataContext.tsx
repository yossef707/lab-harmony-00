import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { Patient, Visit, LabTest, TestCategory, Doctor, ExternalLab, InventoryItem, LabSettings, User, Shift, CBCResultRecord } from '@/types';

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
  currentShift: Shift | null;
  cbcResults: CBCResultRecord[];
  addPatient: (p: Omit<Patient, 'id' | 'createdAt'>) => Patient;
  updatePatient: (p: Patient) => void;
  deletePatient: (id: string, reason?: string, userId?: string, userName?: string) => void;
  addVisit: (v: Omit<Visit, 'id'>) => Visit;
  updateVisit: (v: Visit) => void;
  deleteVisit: (id: string, reason?: string, userId?: string, userName?: string) => void;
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
  startShift: (type: 'morning' | 'evening') => void;
  endShift: () => void;
  addCBCResult: (r: Omit<CBCResultRecord, 'id' | 'createdAt'>) => CBCResultRecord;
  deleteCBCResult: (id: string) => void;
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
  { id: 't-1', name: 'CBC (Complete Blood Count)', price: 15, unit: '', normalRange: '', categoryId: 'cat-1', isProfile: true, profileTests: ['t-2','t-3','t-4','t-5','t-6','t-7','t-8','t-9','t-110','t-111'], comments: ['Anisocytosis', 'Poikilocytosis', 'Target cells', 'Hypochromia', 'Microcytosis', 'Macrocytosis', 'Rouleaux formation', 'Left shift'] },
  { id: 't-2', name: 'WBC', price: 5, unit: '×10³/µL', normalRange: '4.0-11.0', normalMin: 4, normalMax: 11, categoryId: 'cat-1', isProfile: false },
  { id: 't-3', name: 'RBC', price: 5, unit: '×10⁶/µL', normalRange: '4.5-5.5', normalMin: 4.5, normalMax: 5.5, categoryId: 'cat-1', isProfile: false },
  { id: 't-4', name: 'Hemoglobin (Hb)', price: 5, unit: 'g/dL', normalRange: '12.0-17.0', normalMin: 12, normalMax: 17, categoryId: 'cat-1', isProfile: false },
  { id: 't-5', name: 'Hematocrit (HCT)', price: 5, unit: '%', normalRange: '36-50', normalMin: 36, normalMax: 50, categoryId: 'cat-1', isProfile: false },
  { id: 't-6', name: 'MCV', price: 5, unit: 'fL', normalRange: '80-100', normalMin: 80, normalMax: 100, categoryId: 'cat-1', isProfile: false },
  { id: 't-7', name: 'MCH', price: 5, unit: 'pg', normalRange: '27-33', normalMin: 27, normalMax: 33, categoryId: 'cat-1', isProfile: false },
  { id: 't-8', name: 'MCHC', price: 5, unit: 'g/dL', normalRange: '32-36', normalMin: 32, normalMax: 36, categoryId: 'cat-1', isProfile: false },
  { id: 't-9', name: 'Platelets', price: 5, unit: '×10³/µL', normalRange: '150-400', normalMin: 150, normalMax: 400, categoryId: 'cat-1', isProfile: false },
  { id: 't-10', name: 'ESR', price: 5, unit: 'mm/hr', normalRange: '0-20', normalMin: 0, normalMax: 20, categoryId: 'cat-1', isProfile: false },
  { id: 't-11', name: 'Blood Film for Malaria', price: 10, unit: '', normalRange: 'Negative', categoryId: 'cat-1', isProfile: false, resultOptions: ['Negative', 'P. falciparum seen', 'P. vivax seen', 'P. malariae seen', 'P. ovale seen', 'Mixed infection'] },
  // Clinical Chemistry
  { id: 't-12', name: 'Fasting Blood Sugar (FBS)', price: 8, unit: 'mg/dL', normalRange: '70-110', normalMin: 70, normalMax: 110, categoryId: 'cat-2', isProfile: false },
  { id: 't-13', name: 'Random Blood Sugar (RBS)', price: 8, unit: 'mg/dL', normalRange: '70-140', normalMin: 70, normalMax: 140, categoryId: 'cat-2', isProfile: false },
  { id: 't-14', name: 'Blood Urea', price: 10, unit: 'mg/dL', normalRange: '15-45', normalMin: 15, normalMax: 45, categoryId: 'cat-2', isProfile: false },
  { id: 't-15', name: 'Serum Creatinine', price: 10, unit: 'mg/dL', normalRange: '0.6-1.2', normalMin: 0.6, normalMax: 1.2, categoryId: 'cat-2', isProfile: false },
  { id: 't-16', name: 'Uric Acid', price: 10, unit: 'mg/dL', normalRange: '3.5-7.0', normalMin: 3.5, normalMax: 7, categoryId: 'cat-2', isProfile: false },
  { id: 't-44', name: 'Calcium (Ca)', price: 10, unit: 'mg/dL', normalRange: '8.5-10.5', normalMin: 8.5, normalMax: 10.5, categoryId: 'cat-2', isProfile: false },
  { id: 't-45', name: 'Phosphorus', price: 10, unit: 'mg/dL', normalRange: '2.5-4.5', normalMin: 2.5, normalMax: 4.5, categoryId: 'cat-2', isProfile: false },
  { id: 't-46', name: 'Serum Iron', price: 12, unit: 'µg/dL', normalRange: '60-170', normalMin: 60, normalMax: 170, categoryId: 'cat-2', isProfile: false },
  { id: 't-47', name: 'TIBC', price: 12, unit: 'µg/dL', normalRange: '250-370', normalMin: 250, normalMax: 370, categoryId: 'cat-2', isProfile: false },
  { id: 't-48', name: 'Ferritin', price: 15, unit: 'ng/mL', normalRange: '12-300', normalMin: 12, normalMax: 300, categoryId: 'cat-2', isProfile: false },
  { id: 't-49', name: 'Total Protein', price: 8, unit: 'g/dL', normalRange: '6.0-8.3', normalMin: 6, normalMax: 8.3, categoryId: 'cat-2', isProfile: false },
  { id: 't-50', name: 'Albumin', price: 8, unit: 'g/dL', normalRange: '3.5-5.5', normalMin: 3.5, normalMax: 5.5, categoryId: 'cat-2', isProfile: false },
  { id: 't-51', name: 'Amylase', price: 12, unit: 'U/L', normalRange: '28-100', normalMin: 28, normalMax: 100, categoryId: 'cat-2', isProfile: false },
  { id: 't-52', name: 'Lipase', price: 12, unit: 'U/L', normalRange: '0-160', normalMin: 0, normalMax: 160, categoryId: 'cat-2', isProfile: false },
  { id: 't-53', name: 'LDH', price: 10, unit: 'U/L', normalRange: '140-280', normalMin: 140, normalMax: 280, categoryId: 'cat-2', isProfile: false },
  { id: 't-54', name: 'CK (Creatine Kinase)', price: 12, unit: 'U/L', normalRange: '24-195', normalMin: 24, normalMax: 195, categoryId: 'cat-2', isProfile: false },
  { id: 't-55', name: 'CK-MB', price: 15, unit: 'U/L', normalRange: '0-25', normalMin: 0, normalMax: 25, categoryId: 'cat-2', isProfile: false },
  { id: 't-56', name: 'Magnesium (Mg)', price: 10, unit: 'mg/dL', normalRange: '1.7-2.2', normalMin: 1.7, normalMax: 2.2, categoryId: 'cat-2', isProfile: false },
  // Lipid Profile
  { id: 't-17', name: 'Lipid Profile', price: 30, unit: '', normalRange: '', categoryId: 'cat-9', isProfile: true, profileTests: ['t-18','t-19','t-20','t-21','t-22'] },
  { id: 't-18', name: 'Total Cholesterol', price: 10, unit: 'mg/dL', normalRange: '<200', normalMin: 0, normalMax: 200, categoryId: 'cat-9', isProfile: false },
  { id: 't-19', name: 'Triglycerides', price: 10, unit: 'mg/dL', normalRange: '<150', normalMin: 0, normalMax: 150, categoryId: 'cat-9', isProfile: false },
  { id: 't-20', name: 'HDL Cholesterol', price: 10, unit: 'mg/dL', normalRange: '>40', normalMin: 40, normalMax: 999, categoryId: 'cat-9', isProfile: false },
  { id: 't-21', name: 'LDL Cholesterol', price: 10, unit: 'mg/dL', normalRange: '<130', normalMin: 0, normalMax: 130, categoryId: 'cat-9', isProfile: false },
  { id: 't-22', name: 'VLDL', price: 10, unit: 'mg/dL', normalRange: '<30', normalMin: 0, normalMax: 30, categoryId: 'cat-9', isProfile: false },
  // Liver Function
  { id: 't-23', name: 'Liver Function Tests (LFT)', price: 40, unit: '', normalRange: '', categoryId: 'cat-8', isProfile: true, profileTests: ['t-24','t-25','t-26','t-27','t-28','t-57','t-58'] },
  { id: 't-24', name: 'SGOT (AST)', price: 10, unit: 'U/L', normalRange: '5-40', normalMin: 5, normalMax: 40, categoryId: 'cat-8', isProfile: false },
  { id: 't-25', name: 'SGPT (ALT)', price: 10, unit: 'U/L', normalRange: '5-40', normalMin: 5, normalMax: 40, categoryId: 'cat-8', isProfile: false },
  { id: 't-26', name: 'Alkaline Phosphatase (ALP)', price: 10, unit: 'U/L', normalRange: '40-150', normalMin: 40, normalMax: 150, categoryId: 'cat-8', isProfile: false },
  { id: 't-27', name: 'Total Bilirubin', price: 10, unit: 'mg/dL', normalRange: '0.1-1.2', normalMin: 0.1, normalMax: 1.2, categoryId: 'cat-8', isProfile: false },
  { id: 't-28', name: 'Direct Bilirubin', price: 10, unit: 'mg/dL', normalRange: '0.0-0.3', normalMin: 0, normalMax: 0.3, categoryId: 'cat-8', isProfile: false },
  { id: 't-57', name: 'GGT (Gamma GT)', price: 10, unit: 'U/L', normalRange: '9-48', normalMin: 9, normalMax: 48, categoryId: 'cat-8', isProfile: false },
  { id: 't-58', name: 'Indirect Bilirubin', price: 10, unit: 'mg/dL', normalRange: '0.1-0.8', normalMin: 0.1, normalMax: 0.8, categoryId: 'cat-8', isProfile: false },
  // Renal Function
  { id: 't-59', name: 'Renal Function Tests (RFT)', price: 35, unit: '', normalRange: '', categoryId: 'cat-12', isProfile: true, profileTests: ['t-14','t-15','t-16','t-60'] },
  { id: 't-60', name: 'BUN (Blood Urea Nitrogen)', price: 10, unit: 'mg/dL', normalRange: '7-20', normalMin: 7, normalMax: 20, categoryId: 'cat-12', isProfile: false },
  // Thyroid Function
  { id: 't-29', name: 'Thyroid Profile', price: 50, unit: '', normalRange: '', categoryId: 'cat-7', isProfile: true, profileTests: ['t-30','t-31','t-32'] },
  { id: 't-30', name: 'TSH', price: 20, unit: 'mIU/L', normalRange: '0.4-4.0', normalMin: 0.4, normalMax: 4, categoryId: 'cat-7', isProfile: false },
  { id: 't-31', name: 'Free T3', price: 15, unit: 'pg/mL', normalRange: '2.0-4.4', normalMin: 2, normalMax: 4.4, categoryId: 'cat-7', isProfile: false },
  { id: 't-32', name: 'Free T4', price: 15, unit: 'ng/dL', normalRange: '0.8-1.8', normalMin: 0.8, normalMax: 1.8, categoryId: 'cat-7', isProfile: false },
  // Coagulation
  { id: 't-33', name: 'Coagulation Profile', price: 25, unit: '', normalRange: '', categoryId: 'cat-6', isProfile: true, profileTests: ['t-34','t-35','t-36','t-61'] },
  { id: 't-34', name: 'PT (Prothrombin Time)', price: 10, unit: 'seconds', normalRange: '11-15', normalMin: 11, normalMax: 15, categoryId: 'cat-6', isProfile: false },
  { id: 't-35', name: 'aPTT', price: 10, unit: 'seconds', normalRange: '25-35', normalMin: 25, normalMax: 35, categoryId: 'cat-6', isProfile: false },
  { id: 't-36', name: 'INR', price: 10, unit: '', normalRange: '0.8-1.2', normalMin: 0.8, normalMax: 1.2, categoryId: 'cat-6', isProfile: false },
  { id: 't-61', name: 'Bleeding Time (BT)', price: 8, unit: 'min', normalRange: '1-7', normalMin: 1, normalMax: 7, categoryId: 'cat-6', isProfile: false },
  // Diabetes
  { id: 't-62', name: 'HbA1c', price: 20, unit: '%', normalRange: '4.0-5.6', normalMin: 4, normalMax: 5.6, categoryId: 'cat-13', isProfile: false },
  { id: 't-63', name: 'GTT (Glucose Tolerance)', price: 25, unit: 'mg/dL', normalRange: '<140 (2hr)', normalMin: 0, normalMax: 140, categoryId: 'cat-13', isProfile: false },
  // Urinalysis
  { id: 't-37', name: 'Urine General (Routine)', price: 8, unit: '', normalRange: '', categoryId: 'cat-4', isProfile: false, comments: ['Normal', 'Pus cells seen', 'RBCs seen', 'Casts present', 'Crystals seen', 'Bacteria seen', 'Albumin trace', 'Sugar trace'] },
  { id: 't-64', name: 'Urine Culture & Sensitivity', price: 25, unit: '', normalRange: 'No growth', categoryId: 'cat-4', isProfile: false },
  { id: 't-65', name: 'Urine Pregnancy Test (UPT)', price: 8, unit: '', normalRange: 'Negative', categoryId: 'cat-4', isProfile: false, resultOptions: ['Positive', 'Negative'] },
  { id: 't-66', name: '24hr Urine Protein', price: 15, unit: 'mg/24hr', normalRange: '<150', normalMin: 0, normalMax: 150, categoryId: 'cat-4', isProfile: false },
  // Stool
  { id: 't-38', name: 'Stool General (Routine)', price: 8, unit: '', normalRange: '', categoryId: 'cat-10', isProfile: false, comments: ['Normal', 'Ova seen', 'Cysts seen', 'RBCs seen', 'Pus cells seen', 'Occult blood positive', 'No parasites seen'] },
  { id: 't-67', name: 'Stool Occult Blood (FOB)', price: 10, unit: '', normalRange: 'Negative', categoryId: 'cat-10', isProfile: false, resultOptions: ['Positive', 'Negative'] },
  { id: 't-68', name: 'H. Pylori Stool Antigen', price: 15, unit: '', normalRange: 'Negative', categoryId: 'cat-10', isProfile: false, resultOptions: ['Positive', 'Negative'] },
  // Serology & Immunology
  { id: 't-39', name: 'Widal Test', price: 15, unit: '', normalRange: 'Negative', categoryId: 'cat-5', isProfile: false, comments: ['TO positive', 'TH positive', 'AO positive', 'AH positive', 'BO positive', 'BH positive'] },
  { id: 't-40', name: 'CRP (C-Reactive Protein)', price: 10, unit: 'mg/L', normalRange: '<6', normalMin: 0, normalMax: 6, categoryId: 'cat-5', isProfile: false },
  { id: 't-41', name: 'RF (Rheumatoid Factor)', price: 12, unit: 'IU/mL', normalRange: '<14', normalMin: 0, normalMax: 14, categoryId: 'cat-5', isProfile: false },
  { id: 't-69', name: 'ASO Titre', price: 12, unit: 'IU/mL', normalRange: '<200', normalMin: 0, normalMax: 200, categoryId: 'cat-5', isProfile: false },
  { id: 't-70', name: 'Brucella Antibodies', price: 15, unit: '', normalRange: 'Negative', categoryId: 'cat-5', isProfile: false, resultOptions: ['Positive', 'Negative'] },
  { id: 't-71', name: 'HIV 1&2 Antibody', price: 20, unit: '', normalRange: 'Non-reactive', categoryId: 'cat-5', isProfile: false, resultOptions: ['Reactive', 'Non-reactive'] },
  { id: 't-72', name: 'HBsAg (Hepatitis B)', price: 15, unit: '', normalRange: 'Negative', categoryId: 'cat-5', isProfile: false, resultOptions: ['Positive', 'Negative'] },
  { id: 't-73', name: 'HCV Antibody', price: 15, unit: '', normalRange: 'Negative', categoryId: 'cat-5', isProfile: false, resultOptions: ['Positive', 'Negative'] },
  { id: 't-74', name: 'VDRL / RPR', price: 10, unit: '', normalRange: 'Non-reactive', categoryId: 'cat-5', isProfile: false, resultOptions: ['Reactive', 'Non-reactive'] },
  { id: 't-75', name: 'ANA (Antinuclear Ab)', price: 25, unit: '', normalRange: 'Negative', categoryId: 'cat-5', isProfile: false, resultOptions: ['Positive', 'Negative'] },
  // Microbiology & Culture
  { id: 't-42', name: 'Culture & Sensitivity', price: 30, unit: '', normalRange: 'No growth', categoryId: 'cat-3', isProfile: false },
  { id: 't-76', name: 'Gram Stain', price: 10, unit: '', normalRange: '', categoryId: 'cat-3', isProfile: false },
  { id: 't-77', name: 'AFB (Acid Fast Bacilli)', price: 12, unit: '', normalRange: 'Negative', categoryId: 'cat-3', isProfile: false },
  { id: 't-78', name: 'KOH Preparation', price: 8, unit: '', normalRange: 'Negative', categoryId: 'cat-3', isProfile: false },
  // Hormones
  { id: 't-79', name: 'Prolactin', price: 20, unit: 'ng/mL', normalRange: '2-29', normalMin: 2, normalMax: 29, categoryId: 'cat-14', isProfile: false },
  { id: 't-80', name: 'Testosterone', price: 20, unit: 'ng/dL', normalRange: '270-1070', normalMin: 270, normalMax: 1070, categoryId: 'cat-14', isProfile: false },
  { id: 't-81', name: 'FSH', price: 20, unit: 'mIU/mL', normalRange: '1.5-12.4', normalMin: 1.5, normalMax: 12.4, categoryId: 'cat-14', isProfile: false },
  { id: 't-82', name: 'LH', price: 20, unit: 'mIU/mL', normalRange: '1.7-8.6', normalMin: 1.7, normalMax: 8.6, categoryId: 'cat-14', isProfile: false },
  { id: 't-83', name: 'Estradiol (E2)', price: 20, unit: 'pg/mL', normalRange: '12-150', normalMin: 12, normalMax: 150, categoryId: 'cat-14', isProfile: false },
  { id: 't-84', name: 'Progesterone', price: 20, unit: 'ng/mL', normalRange: '0.1-25', normalMin: 0.1, normalMax: 25, categoryId: 'cat-14', isProfile: false },
  { id: 't-85', name: 'Cortisol (AM)', price: 18, unit: 'µg/dL', normalRange: '6.2-19.4', normalMin: 6.2, normalMax: 19.4, categoryId: 'cat-14', isProfile: false },
  { id: 't-86', name: 'Vitamin D (25-OH)', price: 25, unit: 'ng/mL', normalRange: '30-100', normalMin: 30, normalMax: 100, categoryId: 'cat-14', isProfile: false },
  { id: 't-87', name: 'Vitamin B12', price: 20, unit: 'pg/mL', normalRange: '200-900', normalMin: 200, normalMax: 900, categoryId: 'cat-14', isProfile: false },
  // Tumor Markers
  { id: 't-88', name: 'PSA (Prostate Specific Ag)', price: 25, unit: 'ng/mL', normalRange: '<4.0', normalMin: 0, normalMax: 4, categoryId: 'cat-15', isProfile: false },
  { id: 't-89', name: 'AFP (Alpha-Fetoprotein)', price: 25, unit: 'ng/mL', normalRange: '<10', normalMin: 0, normalMax: 10, categoryId: 'cat-15', isProfile: false },
  { id: 't-90', name: 'CA-125', price: 30, unit: 'U/mL', normalRange: '<35', normalMin: 0, normalMax: 35, categoryId: 'cat-15', isProfile: false },
  { id: 't-91', name: 'CEA', price: 25, unit: 'ng/mL', normalRange: '<5', normalMin: 0, normalMax: 5, categoryId: 'cat-15', isProfile: false },
  // Electrolytes
  { id: 't-92', name: 'Electrolyte Panel', price: 25, unit: '', normalRange: '', categoryId: 'cat-16', isProfile: true, profileTests: ['t-93','t-94','t-95'] },
  { id: 't-93', name: 'Sodium (Na+)', price: 10, unit: 'mmol/L', normalRange: '136-145', normalMin: 136, normalMax: 145, categoryId: 'cat-16', isProfile: false },
  { id: 't-94', name: 'Potassium (K+)', price: 10, unit: 'mmol/L', normalRange: '3.5-5.1', normalMin: 3.5, normalMax: 5.1, categoryId: 'cat-16', isProfile: false },
  { id: 't-95', name: 'Chloride (Cl-)', price: 10, unit: 'mmol/L', normalRange: '98-106', normalMin: 98, normalMax: 106, categoryId: 'cat-16', isProfile: false },
  // Blood Bank
  { id: 't-96', name: 'Blood Grouping (ABO + Rh)', price: 10, unit: '', normalRange: '', categoryId: 'cat-17', isProfile: false, comments: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] },
  { id: 't-97', name: 'Direct Coombs Test', price: 15, unit: '', normalRange: 'Negative', categoryId: 'cat-17', isProfile: false },
  { id: 't-98', name: 'Indirect Coombs Test', price: 15, unit: '', normalRange: 'Negative', categoryId: 'cat-17', isProfile: false },
  { id: 't-99', name: 'Cross-matching', price: 20, unit: '', normalRange: 'Compatible', categoryId: 'cat-17', isProfile: false },
  // Parasitology
  { id: 't-100', name: 'Blood Film for Malaria', price: 10, unit: '', normalRange: 'Negative', categoryId: 'cat-18', isProfile: false, comments: ['No malaria parasites seen', 'P. falciparum seen', 'P. vivax seen', 'P. malariae seen'] },
  { id: 't-101', name: 'Malaria ICT (Rapid Test)', price: 12, unit: '', normalRange: 'Negative', categoryId: 'cat-18', isProfile: false },
  // Semen Analysis
  { id: 't-43', name: 'Semen Analysis', price: 25, unit: '', normalRange: '', categoryId: 'cat-11', isProfile: true, profileTests: ['t-102','t-103','t-104','t-105','t-106','t-107','t-108'], comments: ['Normozoospermia', 'Oligozoospermia', 'Asthenozoospermia', 'Teratozoospermia', 'Oligoasthenozoospermia', 'Oligoasthenoteratozoospermia (OAT)', 'Azoospermia', 'Necrozoospermia', 'Aspermia'] },
  { id: 't-102', name: 'Volume', price: 0, unit: 'mL', normalRange: '≥1.5', normalMin: 1.5, normalMax: 6, categoryId: 'cat-11', isProfile: false },
  { id: 't-103', name: 'Sperm Count', price: 0, unit: '×10⁶/mL', normalRange: '≥15', normalMin: 15, normalMax: 999, categoryId: 'cat-11', isProfile: false },
  { id: 't-104', name: 'Total Motility', price: 0, unit: '%', normalRange: '≥40', normalMin: 40, normalMax: 100, categoryId: 'cat-11', isProfile: false },
  { id: 't-105', name: 'Progressive Motility', price: 0, unit: '%', normalRange: '≥32', normalMin: 32, normalMax: 100, categoryId: 'cat-11', isProfile: false },
  { id: 't-106', name: 'Normal Morphology', price: 0, unit: '%', normalRange: '≥4', normalMin: 4, normalMax: 100, categoryId: 'cat-11', isProfile: false },
  { id: 't-107', name: 'pH', price: 0, unit: '', normalRange: '7.2-8.0', normalMin: 7.2, normalMax: 8, categoryId: 'cat-11', isProfile: false },
  { id: 't-108', name: 'Liquefaction Time', price: 0, unit: 'min', normalRange: '≤60', normalMin: 0, normalMax: 60, categoryId: 'cat-11', isProfile: false },
  // Hematology extra
  { id: 't-10', name: 'ESR', price: 5, unit: 'mm/hr', normalRange: '0-20', normalMin: 0, normalMax: 20, categoryId: 'cat-1', isProfile: false },
  { id: 't-11', name: 'Reticulocyte Count', price: 10, unit: '%', normalRange: '0.5-2.5', normalMin: 0.5, normalMax: 2.5, categoryId: 'cat-1', isProfile: false },
  { id: 't-109', name: 'Peripheral Blood Smear', price: 15, unit: '', normalRange: '', categoryId: 'cat-1', isProfile: false, comments: ['Normocytic normochromic', 'Microcytic hypochromic', 'Macrocytic', 'Anisocytosis', 'Poikilocytosis', 'Target cells', 'Sickle cells', 'Spherocytes', 'Schistocytes', 'Rouleaux formation'] },
  { id: 't-110', name: 'RDW', price: 5, unit: '%', normalRange: '11.5-14.5', normalMin: 11.5, normalMax: 14.5, categoryId: 'cat-1', isProfile: false },
  { id: 't-111', name: 'MPV', price: 5, unit: 'fL', normalRange: '7.5-11.5', normalMin: 7.5, normalMax: 11.5, categoryId: 'cat-1', isProfile: false },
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
  const [currentShift, setCurrentShift] = useState<Shift | null>(() => loadState('lms_current_shift', null));
  const [cbcResults, setCbcResults] = useState<CBCResultRecord[]>(() => loadState('lms_cbc_results', []));

  useEffect(() => { saveState('lms_patients', patients); }, [patients]);
  useEffect(() => { saveState('lms_visits', visits); }, [visits]);
  useEffect(() => { saveState('lms_tests', tests); }, [tests]);
  useEffect(() => { saveState('lms_categories', categories); }, [categories]);
  useEffect(() => { saveState('lms_doctors', doctors); }, [doctors]);
  useEffect(() => { saveState('lms_labs', labs); }, [labs]);
  useEffect(() => { saveState('lms_inventory', inventory); }, [inventory]);
  useEffect(() => { saveState('lms_users', users); }, [users]);
  useEffect(() => { saveState('lms_settings', settings); }, [settings]);
  useEffect(() => { saveState('lms_current_shift', currentShift); }, [currentShift]);
  useEffect(() => { saveState('lms_cbc_results', cbcResults); }, [cbcResults]);

  const addPatient = useCallback((p: Omit<Patient, 'id' | 'createdAt'>) => {
    const newP: Patient = { ...p, id: uid(), createdAt: new Date().toISOString() };
    setPatients(prev => [...prev, newP]);
    return newP;
  }, []);
  const updatePatient = useCallback((p: Patient) => setPatients(prev => prev.map(x => x.id === p.id ? p : x)), []);
  const deletePatient = useCallback((id: string, reason?: string, userId?: string, userName?: string) => {
    const patient = patients.find(p => p.id === id);
    if (patient) {
      // Log the deletion with income impact
      const patientVisits = visits.filter(v => v.patientId === id);
      const totalAmount = patientVisits.reduce((sum, v) => sum + v.totalAmount, 0);
      
      const logEntry = {
        id: `log_${Date.now()}`,
        type: 'patient' as const,
        action: 'delete' as const,
        itemName: patient.name,
        itemId: id,
        userId: userId || 'unknown',
        userName: userName || 'Unknown User',
        timestamp: new Date().toISOString(),
        reason: reason || 'No reason provided',
        amount: totalAmount,
        affectedIncome: totalAmount > 0,
      };
      // Save to localStorage for admin log
      const existingLogs = JSON.parse(localStorage.getItem('labHarmonyLogs') || '[]');
      localStorage.setItem('labHarmonyLogs', JSON.stringify([logEntry, ...existingLogs]));
      
      // Also delete all visits for this patient
      setVisits(prev => prev.filter(v => v.patientId !== id));
    }
    setPatients(prev => prev.filter(x => x.id !== id));
  }, [patients, visits]);

  const addVisit = useCallback((v: Omit<Visit, 'id'>) => {
    const queueNumber = currentShift ? currentShift.patientCount + 1 : undefined;
    const newV: Visit = { ...v, id: uid(), queueNumber, shiftId: currentShift?.id };
    setVisits(prev => [...prev, newV]);
    if (currentShift) {
      setCurrentShift(prev => prev ? { ...prev, patientCount: prev.patientCount + 1 } : null);
    }
    return newV;
  }, [currentShift]);
  const updateVisit = useCallback((v: Visit) => setVisits(prev => prev.map(x => x.id === v.id ? v : x)), []);
  
  const deleteVisit = useCallback((id: string, reason?: string, userId?: string, userName?: string) => {
    const visit = visits.find(v => v.id === id);
    if (visit) {
      // Log the deletion with income impact
      const logEntry = {
        id: `log_${Date.now()}`,
        type: 'visit' as const,
        action: 'delete' as const,
        itemName: `Visit #${visit.queueNumber || 'N/A'} - ${visit.totalAmount > 0 ? `Amount: ${visit.totalAmount}` : 'No charge'}`,
        itemId: id,
        userId: userId || 'unknown',
        userName: userName || 'Unknown User',
        timestamp: new Date().toISOString(),
        reason: reason || 'No reason provided',
        amount: visit.totalAmount,
        affectedIncome: visit.totalAmount > 0,
      };
      // Save to localStorage for admin log
      const existingLogs = JSON.parse(localStorage.getItem('labHarmonyLogs') || '[]');
      localStorage.setItem('labHarmonyLogs', JSON.stringify([logEntry, ...existingLogs]));
    }
    setVisits(prev => prev.filter(v => v.id !== id));
  }, [visits]);

  const addTest = useCallback((t: Omit<LabTest, 'id'>) => setTests(prev => {
    const nextCode = String(
      Math.max(
        0,
        ...prev
          .map(x => parseInt((x.code || '').trim(), 10))
          .filter(n => Number.isFinite(n))
      ) + 1
    );
    return [...prev, { ...t, code: t.code || nextCode, id: uid() }];
  }), []);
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

  const startShift = useCallback((type: 'morning' | 'evening') => {
    const newShift: Shift = { id: uid(), type, startTime: new Date().toISOString(), isActive: true, patientCount: 0 };
    setCurrentShift(newShift);
  }, []);

  const endShift = useCallback(() => {
    if (currentShift) {
      setCurrentShift(null);
    }
  }, [currentShift]);

  const addCBCResult = useCallback((r: Omit<CBCResultRecord, 'id' | 'createdAt'>) => {
    const newRecord: CBCResultRecord = {
      ...r,
      id: uid(),
      createdAt: new Date().toISOString(),
    };
    setCbcResults(prev => [newRecord, ...prev]);
    return newRecord;
  }, []);

  const deleteCBCResult = useCallback((id: string) => {
    setCbcResults(prev => prev.filter(r => r.id !== id));
  }, []);

  const exportAllData = useCallback(() => {
    const data = {
      version: 1,
      exportedAt: new Date().toISOString(),
      patients, visits, tests, categories, doctors, labs, inventory, users, settings, cbcResults,
    };
    return JSON.stringify(data, null, 2);
  }, [patients, visits, tests, categories, doctors, labs, inventory, users, settings, cbcResults]);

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
      if (data.cbcResults) setCbcResults(data.cbcResults);
      return true;
    } catch {
      return false;
    }
  }, []);

  return (
    <DataContext.Provider value={{
      patients, visits, tests, categories, doctors, labs, inventory, users, settings, currentShift, cbcResults,
      addPatient, updatePatient, deletePatient,
      addVisit, updateVisit, deleteVisit,
      addTest, updateTest, deleteTest,
      addCategory, updateCategory, deleteCategory,
      addDoctor, updateDoctor, deleteDoctor,
      addLab, updateLab, deleteLab,
      addInventoryItem, updateInventoryItem, deleteInventoryItem,
      addUser, updateUser, deleteUser,
      updateSettings, startShift, endShift,
      addCBCResult, deleteCBCResult,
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
