import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { Patient, Visit, LabTest, TestCategory, Doctor, ExternalLab, InventoryItem, LabSettings, User, Shift, CBCResultRecord } from '@/types';
import { 
  initStorage, isDbReady,
  getPatients, insertPatient as dbInsertPatient, updatePatientInDb, deletePatientFromDb,
  getVisits, insertVisit as dbInsertVisit, updateVisitInDb, deleteVisitFromDb,
  getTests, insertTest as dbInsertTest, deleteTestFromDb,
  getCategories, insertCategory as dbInsertCategory, deleteCategoryFromDb,
  getDoctors, insertDoctor as dbInsertDoctor, deleteDoctorFromDb,
  getLabs, insertLab as dbInsertLab, deleteLabFromDb,
  getInventory, insertInventoryItem as dbInsertInventoryItem, deleteInventoryItemFromDb,
  getUsers, insertUser as dbInsertUser, deleteUserFromDb,
  getSettings, updateSettingsInDb,
  getCurrentShift, insertShift, endCurrentShift,
  getCBCResults, insertCBCResult as dbInsertCBCResult, deleteCBCResultFromDb,
  insertLog, getLogs,
  exportAllDataFromDb, importAllDataToDb
} from '@/services/sqliteStorage';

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
  dbInitialized: boolean;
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
  // =====================================================
  // HEMATOLOGY - CBC (Complete Blood Count) Profile
  // =====================================================
  { id: 't-cbc', code: 'CBC', name: 'CBC (Complete Blood Count)', price: 15, unit: '', normalRange: '', categoryId: 'cat-1', isProfile: true, testType: 'profile',
    profileTests: ['t-cbc-wbc','t-cbc-rbc','t-cbc-hgb','t-cbc-hct','t-cbc-mcv','t-cbc-mch','t-cbc-mchc','t-cbc-plt','t-cbc-lym','t-cbc-mid','t-cbc-gra','t-cbc-lym-abs','t-cbc-mid-abs','t-cbc-gra-abs','t-cbc-rdw','t-cbc-mpv'],
    comments: ['Anisocytosis', 'Poikilocytosis', 'Target cells', 'Hypochromia', 'Microcytosis', 'Macrocytosis', 'Rouleaux formation', 'Left shift'] },
  // CBC Sub-tests - Main Parameters
  { id: 't-cbc-wbc', code: 'WBC', name: 'WBC (White Blood Cells)', price: 0, unit: '×10³/µL', normalRange: '4.0-11.0', normalMin: 4, normalMax: 11, categoryId: 'cat-1', isProfile: false, testType: 'single' },
  { id: 't-cbc-rbc', code: 'RBC', name: 'RBC (Red Blood Cells)', price: 0, unit: '×10⁶/µL', normalRange: '4.5-5.5', normalMin: 4.5, normalMax: 5.5, categoryId: 'cat-1', isProfile: false, testType: 'single' },
  { id: 't-cbc-hgb', code: 'HGB', name: 'Hemoglobin (HGB)', price: 0, unit: 'g/dL', normalRange: '12.0-17.0', normalMin: 12, normalMax: 17, categoryId: 'cat-1', isProfile: false, testType: 'single' },
  { id: 't-cbc-hct', code: 'HCT', name: 'Hematocrit (HCT)', price: 0, unit: '%', normalRange: '36-50', normalMin: 36, normalMax: 50, categoryId: 'cat-1', isProfile: false, testType: 'single' },
  // RBC Indices
  { id: 't-cbc-mcv', code: 'MCV', name: 'MCV (Mean Corpuscular Volume)', price: 0, unit: 'fL', normalRange: '80-100', normalMin: 80, normalMax: 100, categoryId: 'cat-1', isProfile: false, testType: 'single' },
  { id: 't-cbc-mch', code: 'MCH', name: 'MCH (Mean Corpuscular Hb)', price: 0, unit: 'pg', normalRange: '27-33', normalMin: 27, normalMax: 33, categoryId: 'cat-1', isProfile: false, testType: 'single' },
  { id: 't-cbc-mchc', code: 'MCHC', name: 'MCHC (Mean Corpuscular Hb Conc)', price: 0, unit: 'g/dL', normalRange: '32-36', normalMin: 32, normalMax: 36, categoryId: 'cat-1', isProfile: false, testType: 'single' },
  // Platelets
  { id: 't-cbc-plt', code: 'PLT', name: 'Platelets (PLT)', price: 0, unit: '×10³/µL', normalRange: '150-400', normalMin: 150, normalMax: 400, categoryId: 'cat-1', isProfile: false, testType: 'single' },
  // WBC Differential (Percentages)
  { id: 't-cbc-lym', code: 'LYM%', name: 'Lymphocytes %', price: 0, unit: '%', normalRange: '20-40', normalMin: 20, normalMax: 40, categoryId: 'cat-1', isProfile: false, testType: 'single' },
  { id: 't-cbc-mid', code: 'MID%', name: 'Mid Cells %', price: 0, unit: '%', normalRange: '3-10', normalMin: 3, normalMax: 10, categoryId: 'cat-1', isProfile: false, testType: 'single' },
  { id: 't-cbc-gra', code: 'GRA%', name: 'Granulocytes %', price: 0, unit: '%', normalRange: '50-70', normalMin: 50, normalMax: 70, categoryId: 'cat-1', isProfile: false, testType: 'single' },
  // WBC Differential (Absolute)
  { id: 't-cbc-lym-abs', code: 'LYM#', name: 'Lymphocytes (Absolute)', price: 0, unit: '×10³/µL', normalRange: '1.0-4.0', normalMin: 1, normalMax: 4, categoryId: 'cat-1', isProfile: false, testType: 'single' },
  { id: 't-cbc-mid-abs', code: 'MID#', name: 'Mid Cells (Absolute)', price: 0, unit: '×10³/µL', normalRange: '0.2-0.8', normalMin: 0.2, normalMax: 0.8, categoryId: 'cat-1', isProfile: false, testType: 'single' },
  { id: 't-cbc-gra-abs', code: 'GRA#', name: 'Granulocytes (Absolute)', price: 0, unit: '×10³/µL', normalRange: '2.0-7.0', normalMin: 2, normalMax: 7, categoryId: 'cat-1', isProfile: false, testType: 'single' },
  // Additional RBC Parameters
  { id: 't-cbc-rdw', code: 'RDW', name: 'RDW (Red Cell Dist Width)', price: 0, unit: '%', normalRange: '11.5-14.5', normalMin: 11.5, normalMax: 14.5, categoryId: 'cat-1', isProfile: false, testType: 'single' },
  { id: 't-cbc-mpv', code: 'MPV', name: 'MPV (Mean Platelet Volume)', price: 0, unit: 'fL', normalRange: '7.0-11.0', normalMin: 7, normalMax: 11, categoryId: 'cat-1', isProfile: false, testType: 'single' },

  // =====================================================
  // URINALYSIS - Complete Urine Analysis Profile
  // =====================================================
  { id: 't-urine', code: 'URINE', name: 'Urine Analysis (Complete)', price: 10, unit: '', normalRange: '', categoryId: 'cat-4', isProfile: true, testType: 'profile',
    profileTests: ['t-urine-color','t-urine-appearance','t-urine-ph','t-urine-sg','t-urine-protein','t-urine-glucose','t-urine-ketones','t-urine-blood','t-urine-leukocytes','t-urine-nitrite','t-urine-urobilinogen','t-urine-bilirubin','t-urine-wbc','t-urine-rbc','t-urine-epithelial','t-urine-bacteria','t-urine-crystals','t-urine-casts','t-urine-mucus'],
    comments: ['Normal', 'Pus cells seen', 'RBCs seen', 'Casts present', 'Crystals seen', 'Bacteria seen', 'Yeast cells seen', 'Trichomonas seen', 'Amorphous deposits'] },
  // Physical Examination
  { id: 't-urine-color', code: 'COLOR', name: 'Color', price: 0, unit: '', normalRange: 'Yellow', categoryId: 'cat-4', isProfile: false, testType: 'single', resultOptions: ['Yellow', 'Pale Yellow', 'Dark Yellow', 'Amber', 'Red', 'Brown', 'Colorless'] },
  { id: 't-urine-appearance', code: 'APPEAR', name: 'Appearance', price: 0, unit: '', normalRange: 'Clear', categoryId: 'cat-4', isProfile: false, testType: 'single', resultOptions: ['Clear', 'Slightly Cloudy', 'Cloudy', 'Turbid', 'Bloody'] },
  { id: 't-urine-ph', code: 'pH', name: 'pH', price: 0, unit: '', normalRange: '5.0-8.0', normalMin: 5, normalMax: 8, categoryId: 'cat-4', isProfile: false, testType: 'single' },
  { id: 't-urine-sg', code: 'SG', name: 'Specific Gravity', price: 0, unit: '', normalRange: '1.005-1.030', categoryId: 'cat-4', isProfile: false, testType: 'single' },
  // Chemical Examination
  { id: 't-urine-protein', code: 'PRO', name: 'Protein', price: 0, unit: '', normalRange: 'Negative', categoryId: 'cat-4', isProfile: false, testType: 'single', resultOptions: ['Negative', 'Trace', '1+', '2+', '3+', '4+'] },
  { id: 't-urine-glucose', code: 'GLU', name: 'Glucose', price: 0, unit: '', normalRange: 'Negative', categoryId: 'cat-4', isProfile: false, testType: 'single', resultOptions: ['Negative', 'Trace', '1+', '2+', '3+', '4+'] },
  { id: 't-urine-ketones', code: 'KET', name: 'Ketones', price: 0, unit: '', normalRange: 'Negative', categoryId: 'cat-4', isProfile: false, testType: 'single', resultOptions: ['Negative', 'Trace', 'Small', 'Moderate', 'Large'] },
  { id: 't-urine-blood', code: 'BLD', name: 'Blood', price: 0, unit: '', normalRange: 'Negative', categoryId: 'cat-4', isProfile: false, testType: 'single', resultOptions: ['Negative', 'Trace', 'Small', 'Moderate', 'Large'] },
  { id: 't-urine-leukocytes', code: 'LEU', name: 'Leukocytes', price: 0, unit: '', normalRange: 'Negative', categoryId: 'cat-4', isProfile: false, testType: 'single', resultOptions: ['Negative', 'Trace', 'Small', 'Moderate', 'Large'] },
  { id: 't-urine-nitrite', code: 'NIT', name: 'Nitrite', price: 0, unit: '', normalRange: 'Negative', categoryId: 'cat-4', isProfile: false, testType: 'single', resultOptions: ['Negative', 'Positive'] },
  { id: 't-urine-urobilinogen', code: 'URO', name: 'Urobilinogen', price: 0, unit: '', normalRange: 'Normal', categoryId: 'cat-4', isProfile: false, testType: 'single', resultOptions: ['Normal', 'Increased'] },
  { id: 't-urine-bilirubin', code: 'BIL', name: 'Bilirubin', price: 0, unit: '', normalRange: 'Negative', categoryId: 'cat-4', isProfile: false, testType: 'single', resultOptions: ['Negative', 'Trace', 'Small', 'Moderate', 'Large'] },
  // Microscopic Examination
  { id: 't-urine-wbc', code: 'WBC', name: 'WBC (Microscopic)', price: 0, unit: '/HPF', normalRange: '0-5', categoryId: 'cat-4', isProfile: false, testType: 'single' },
  { id: 't-urine-rbc', code: 'RBC', name: 'RBC (Microscopic)', price: 0, unit: '/HPF', normalRange: '0-3', categoryId: 'cat-4', isProfile: false, testType: 'single' },
  { id: 't-urine-epithelial', code: 'EPITH', name: 'Epithelial Cells', price: 0, unit: '/HPF', normalRange: '0-2', categoryId: 'cat-4', isProfile: false, testType: 'single', resultOptions: ['None', 'Few', 'Moderate', 'Many'] },
  { id: 't-urine-bacteria', code: 'BACT', name: 'Bacteria', price: 0, unit: '', normalRange: 'None', categoryId: 'cat-4', isProfile: false, testType: 'single', resultOptions: ['None', 'Few', 'Moderate', 'Many'] },
  { id: 't-urine-crystals', code: 'CRYST', name: 'Crystals', price: 0, unit: '', normalRange: 'None', categoryId: 'cat-4', isProfile: false, testType: 'single', resultOptions: ['None', 'Calcium Oxalate', 'Uric Acid', 'Phosphate', 'Amorphous', 'Other'] },
  { id: 't-urine-casts', code: 'CAST', name: 'Casts', price: 0, unit: '', normalRange: 'None', categoryId: 'cat-4', isProfile: false, testType: 'single', resultOptions: ['None', 'Hyaline', 'Granular', 'RBC', 'WBC', 'Other'] },
  { id: 't-urine-mucus', code: 'MUCUS', name: 'Mucus', price: 0, unit: '', normalRange: 'None', categoryId: 'cat-4', isProfile: false, testType: 'single', resultOptions: ['None', 'Present'] },

  // =====================================================
  // STOOL ANALYSIS - Complete Stool Examination Profile
  // =====================================================
  { id: 't-stool', code: 'STOOL', name: 'Stool Analysis (Complete)', price: 10, unit: '', normalRange: '', categoryId: 'cat-10', isProfile: true, testType: 'profile',
    profileTests: ['t-stool-color','t-stool-consistency','t-stool-mucus','t-stool-blood','t-stool-occult','t-stool-wbc','t-stool-rbc','t-stool-ova','t-stool-cysts','t-stool-parasites','t-stool-bacteria','t-stool-yeast','t-stool-fat','t-stool-starch','t-stool-meat-fiber'],
    comments: ['Normal', 'Ova seen', 'Cysts seen', 'RBCs seen', 'Pus cells seen', 'Occult blood positive', 'No parasites seen', 'Giardia lamblia', 'Entamoeba histolytica', 'Ascaris lumbricoides'] },
  // Physical Examination
  { id: 't-stool-color', code: 'COLOR', name: 'Color', price: 0, unit: '', normalRange: 'Brown', categoryId: 'cat-10', isProfile: false, testType: 'single', resultOptions: ['Brown', 'Yellow', 'Black', 'Red', 'Pale', 'Green'] },
  { id: 't-stool-consistency', code: 'CONS', name: 'Consistency', price: 0, unit: '', normalRange: 'Formed', categoryId: 'cat-10', isProfile: false, testType: 'single', resultOptions: ['Formed', 'Soft', 'Loose', 'Watery', 'Hard'] },
  { id: 't-stool-mucus', code: 'MUCUS', name: 'Mucus', price: 0, unit: '', normalRange: 'Absent', categoryId: 'cat-10', isProfile: false, testType: 'single', resultOptions: ['Absent', 'Present', 'Excess'] },
  { id: 't-stool-blood', code: 'BLOOD', name: 'Gross Blood', price: 0, unit: '', normalRange: 'Absent', categoryId: 'cat-10', isProfile: false, testType: 'single', resultOptions: ['Absent', 'Present'] },
  { id: 't-stool-occult', code: 'OCCULT', name: 'Occult Blood', price: 0, unit: '', normalRange: 'Negative', categoryId: 'cat-10', isProfile: false, testType: 'single', resultOptions: ['Negative', 'Positive'] },
  // Microscopic Examination
  { id: 't-stool-wbc', code: 'WBC', name: 'WBC (Pus Cells)', price: 0, unit: '/HPF', normalRange: '0-2', categoryId: 'cat-10', isProfile: false, testType: 'single' },
  { id: 't-stool-rbc', code: 'RBC', name: 'RBC', price: 0, unit: '/HPF', normalRange: '0', categoryId: 'cat-10', isProfile: false, testType: 'single' },
  { id: 't-stool-ova', code: 'OVA', name: 'Ova', price: 0, unit: '', normalRange: 'None', categoryId: 'cat-10', isProfile: false, testType: 'single', resultOptions: ['None', 'Ascaris', 'Trichuris', 'Hookworm', 'Enterobius', 'Other'] },
  { id: 't-stool-cysts', code: 'CYSTS', name: 'Cysts', price: 0, unit: '', normalRange: 'None', categoryId: 'cat-10', isProfile: false, testType: 'single', resultOptions: ['None', 'Giardia', 'Entamoeba histolytica', 'Entamoeba coli', 'Other'] },
  { id: 't-stool-parasites', code: 'PARA', name: 'Parasites', price: 0, unit: '', normalRange: 'None', categoryId: 'cat-10', isProfile: false, testType: 'single', resultOptions: ['None', 'Giardia lamblia', 'Entamoeba histolytica', 'Ascaris', 'Trichuris', 'Other'] },
  { id: 't-stool-bacteria', code: 'BACT', name: 'Bacteria', price: 0, unit: '', normalRange: 'Normal Flora', categoryId: 'cat-10', isProfile: false, testType: 'single', resultOptions: ['Normal Flora', 'Increased', 'Pathogenic'] },
  { id: 't-stool-yeast', code: 'YEAST', name: 'Yeast Cells', price: 0, unit: '', normalRange: 'None', categoryId: 'cat-10', isProfile: false, testType: 'single', resultOptions: ['None', 'Few', 'Moderate', 'Many'] },
  { id: 't-stool-fat', code: 'FAT', name: 'Fat Globules', price: 0, unit: '', normalRange: 'None', categoryId: 'cat-10', isProfile: false, testType: 'single', resultOptions: ['None', 'Few', 'Moderate', 'Many'] },
  { id: 't-stool-starch', code: 'STARCH', name: 'Starch Granules', price: 0, unit: '', normalRange: 'None', categoryId: 'cat-10', isProfile: false, testType: 'single', resultOptions: ['None', 'Present'] },
  { id: 't-stool-meat-fiber', code: 'MEAT', name: 'Meat Fibers', price: 0, unit: '', normalRange: 'None', categoryId: 'cat-10', isProfile: false, testType: 'single', resultOptions: ['None', 'Present'] },

  // =====================================================
  // OTHER HEMATOLOGY TESTS
  // =====================================================
  { id: 't-10', name: 'ESR', price: 5, unit: 'mm/hr', normalRange: '0-20', normalMin: 0, normalMax: 20, categoryId: 'cat-1', isProfile: false, testType: 'single' },
  { id: 't-11', name: 'Blood Film for Malaria', price: 10, unit: '', normalRange: 'Negative', categoryId: 'cat-1', isProfile: false, testType: 'single', resultOptions: ['Negative', 'P. falciparum seen', 'P. vivax seen', 'P. malariae seen', 'P. ovale seen', 'Mixed infection'] },

  // =====================================================
  // CLINICAL CHEMISTRY
  // =====================================================
  { id: 't-12', name: 'Fasting Blood Sugar (FBS)', price: 8, unit: 'mg/dL', normalRange: '70-110', normalMin: 70, normalMax: 110, categoryId: 'cat-2', isProfile: false, testType: 'single' },
  { id: 't-13', name: 'Random Blood Sugar (RBS)', price: 8, unit: 'mg/dL', normalRange: '70-140', normalMin: 70, normalMax: 140, categoryId: 'cat-2', isProfile: false, testType: 'single' },
  { id: 't-14', name: 'Blood Urea', price: 10, unit: 'mg/dL', normalRange: '15-45', normalMin: 15, normalMax: 45, categoryId: 'cat-2', isProfile: false, testType: 'single' },
  { id: 't-15', name: 'Serum Creatinine', price: 10, unit: 'mg/dL', normalRange: '0.6-1.2', normalMin: 0.6, normalMax: 1.2, categoryId: 'cat-2', isProfile: false, testType: 'single' },
  { id: 't-16', name: 'Uric Acid', price: 10, unit: 'mg/dL', normalRange: '3.5-7.0', normalMin: 3.5, normalMax: 7, categoryId: 'cat-2', isProfile: false, testType: 'single' },

  // =====================================================
  // LIPID PROFILE
  // =====================================================
  { id: 't-17', name: 'Lipid Profile', price: 30, unit: '', normalRange: '', categoryId: 'cat-9', isProfile: true, testType: 'profile', profileTests: ['t-18','t-19','t-20','t-21','t-22'] },
  { id: 't-18', name: 'Total Cholesterol', price: 10, unit: 'mg/dL', normalRange: '<200', normalMin: 0, normalMax: 200, categoryId: 'cat-9', isProfile: false, testType: 'single' },
  { id: 't-19', name: 'Triglycerides', price: 10, unit: 'mg/dL', normalRange: '<150', normalMin: 0, normalMax: 150, categoryId: 'cat-9', isProfile: false, testType: 'single' },
  { id: 't-20', name: 'HDL Cholesterol', price: 10, unit: 'mg/dL', normalRange: '>40', normalMin: 40, normalMax: 999, categoryId: 'cat-9', isProfile: false, testType: 'single' },
  { id: 't-21', name: 'LDL Cholesterol', price: 10, unit: 'mg/dL', normalRange: '<130', normalMin: 0, normalMax: 130, categoryId: 'cat-9', isProfile: false, testType: 'single' },
  { id: 't-22', name: 'VLDL', price: 10, unit: 'mg/dL', normalRange: '<30', normalMin: 0, normalMax: 30, categoryId: 'cat-9', isProfile: false, testType: 'single' },

  // =====================================================
  // LIVER FUNCTION
  // =====================================================
  { id: 't-23', name: 'Liver Function Tests (LFT)', price: 40, unit: '', normalRange: '', categoryId: 'cat-8', isProfile: true, testType: 'profile', profileTests: ['t-24','t-25','t-26','t-27','t-28'] },
  { id: 't-24', name: 'SGOT (AST)', price: 10, unit: 'U/L', normalRange: '5-40', normalMin: 5, normalMax: 40, categoryId: 'cat-8', isProfile: false, testType: 'single' },
  { id: 't-25', name: 'SGPT (ALT)', price: 10, unit: 'U/L', normalRange: '5-40', normalMin: 5, normalMax: 40, categoryId: 'cat-8', isProfile: false, testType: 'single' },
  { id: 't-26', name: 'Alkaline Phosphatase (ALP)', price: 10, unit: 'U/L', normalRange: '40-150', normalMin: 40, normalMax: 150, categoryId: 'cat-8', isProfile: false, testType: 'single' },
  { id: 't-27', name: 'Total Bilirubin', price: 10, unit: 'mg/dL', normalRange: '0.1-1.2', normalMin: 0.1, normalMax: 1.2, categoryId: 'cat-8', isProfile: false, testType: 'single' },
  { id: 't-28', name: 'Direct Bilirubin', price: 10, unit: 'mg/dL', normalRange: '0.0-0.3', normalMin: 0, normalMax: 0.3, categoryId: 'cat-8', isProfile: false, testType: 'single' },

  // =====================================================
  // THYROID FUNCTION
  // =====================================================
  { id: 't-29', name: 'Thyroid Profile', price: 50, unit: '', normalRange: '', categoryId: 'cat-7', isProfile: true, testType: 'profile', profileTests: ['t-30','t-31','t-32'] },
  { id: 't-30', name: 'TSH', price: 20, unit: 'mIU/L', normalRange: '0.4-4.0', normalMin: 0.4, normalMax: 4, categoryId: 'cat-7', isProfile: false, testType: 'single' },
  { id: 't-31', name: 'Free T3', price: 15, unit: 'pg/mL', normalRange: '2.0-4.4', normalMin: 2, normalMax: 4.4, categoryId: 'cat-7', isProfile: false, testType: 'single' },
  { id: 't-32', name: 'Free T4', price: 15, unit: 'ng/dL', normalRange: '0.8-1.8', normalMin: 0.8, normalMax: 1.8, categoryId: 'cat-7', isProfile: false, testType: 'single' },

  // =====================================================
  // COAGULATION
  // =====================================================
  { id: 't-33', name: 'Coagulation Profile', price: 25, unit: '', normalRange: '', categoryId: 'cat-6', isProfile: true, testType: 'profile', profileTests: ['t-34','t-35','t-36'] },
  { id: 't-34', name: 'PT (Prothrombin Time)', price: 10, unit: 'seconds', normalRange: '11-15', normalMin: 11, normalMax: 15, categoryId: 'cat-6', isProfile: false, testType: 'single' },
  { id: 't-35', name: 'aPTT', price: 10, unit: 'seconds', normalRange: '25-35', normalMin: 25, normalMax: 35, categoryId: 'cat-6', isProfile: false, testType: 'single' },
  { id: 't-36', name: 'INR', price: 10, unit: '', normalRange: '0.8-1.2', normalMin: 0.8, normalMax: 1.2, categoryId: 'cat-6', isProfile: false, testType: 'single' },

  // =====================================================
  // SEROLOGY & IMMUNOLOGY
  // =====================================================
  { id: 't-39', name: 'Widal Test', price: 15, unit: '', normalRange: 'Negative', categoryId: 'cat-5', isProfile: false, testType: 'single', comments: ['TO positive', 'TH positive', 'AO positive', 'AH positive', 'BO positive', 'BH positive'] },
  { id: 't-40', name: 'CRP (C-Reactive Protein)', price: 10, unit: 'mg/L', normalRange: '<6', normalMin: 0, normalMax: 6, categoryId: 'cat-5', isProfile: false, testType: 'single' },
  { id: 't-41', name: 'RF (Rheumatoid Factor)', price: 12, unit: 'IU/mL', normalRange: '<14', normalMin: 0, normalMax: 14, categoryId: 'cat-5', isProfile: false, testType: 'single' },

  // =====================================================
  // MICROBIOLOGY & CULTURE
  // =====================================================
  { id: 't-42', name: 'Culture & Sensitivity', price: 30, unit: '', normalRange: 'No growth', categoryId: 'cat-3', isProfile: false, testType: 'single' },
];

const defaultSettings: LabSettings = {
  labName: 'Medical Laboratory',
  labAddress: '',
  labPhone: '',
  doctorName: '',
};

// LocalStorage fallback functions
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
  const [dbInitialized, setDbInitialized] = useState(false);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [tests, setTests] = useState<LabTest[]>(() => loadState('lms_tests', defaultTests));
  const [categories, setCategories] = useState<TestCategory[]>(() => loadState('lms_categories', defaultCategories));
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [labs, setLabs] = useState<ExternalLab[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [settings, setSettings] = useState<LabSettings>(() => loadState('lms_settings', defaultSettings));
  const [currentShift, setCurrentShift] = useState<Shift | null>(() => loadState('lms_current_shift', null));
  const [cbcResults, setCbcResults] = useState<CBCResultRecord[]>([]);

  // Initialize SQLite on mount
  useEffect(() => {
    const init = async () => {
      try {
        await initStorage();
        if (isDbReady()) {
          setDbInitialized(true);
          // Load data from SQLite
          setPatients(getPatients());
          setVisits(getVisits());
          setDoctors(getDoctors());
          setLabs(getLabs());
          setInventory(getInventory());
          setUsers(getUsers());
          setSettings(getSettings());
          setCurrentShift(getCurrentShift());
          setCbcResults(getCBCResults());
          // Only use SQLite tests/categories if they exist
          const dbTests = getTests();
          if (dbTests.length > 0) {
            setTests(dbTests);
          }
          const dbCategories = getCategories();
          if (dbCategories.length > 0) {
            setCategories(dbCategories);
          }
          console.log('Data loaded from SQLite');
        } else {
          // Fallback to localStorage
          setPatients(loadState('lms_patients', []));
          setVisits(loadState('lms_visits', []));
          setDoctors(loadState('lms_doctors', []));
          setLabs(loadState('lms_labs', []));
          setInventory(loadState('lms_inventory', []));
          setUsers(loadState('lms_users', []));
          setCbcResults(loadState('lms_cbc_results', []));
          console.log('Using localStorage fallback');
        }
      } catch (error) {
        console.error('Failed to initialize SQLite:', error);
        // Fallback to localStorage
        setPatients(loadState('lms_patients', []));
        setVisits(loadState('lms_visits', []));
        setDoctors(loadState('lms_doctors', []));
        setLabs(loadState('lms_labs', []));
        setInventory(loadState('lms_inventory', []));
        setUsers(loadState('lms_users', []));
        setCbcResults(loadState('lms_cbc_results', []));
      }
    };
    init();
  }, []);

  // Save to localStorage as backup when data changes (if SQLite not ready)
  useEffect(() => { if (!dbInitialized) saveState('lms_patients', patients); }, [patients, dbInitialized]);
  useEffect(() => { if (!dbInitialized) saveState('lms_visits', visits); }, [visits, dbInitialized]);
  useEffect(() => { saveState('lms_tests', tests); }, [tests]);
  useEffect(() => { saveState('lms_categories', categories); }, [categories]);
  useEffect(() => { if (!dbInitialized) saveState('lms_doctors', doctors); }, [doctors, dbInitialized]);
  useEffect(() => { if (!dbInitialized) saveState('lms_labs', labs); }, [labs, dbInitialized]);
  useEffect(() => { if (!dbInitialized) saveState('lms_inventory', inventory); }, [inventory, dbInitialized]);
  useEffect(() => { if (!dbInitialized) saveState('lms_users', users); }, [users, dbInitialized]);
  useEffect(() => { saveState('lms_settings', settings); }, [settings]);
  useEffect(() => { saveState('lms_current_shift', currentShift); }, [currentShift]);
  useEffect(() => { if (!dbInitialized) saveState('lms_cbc_results', cbcResults); }, [cbcResults, dbInitialized]);

  // Patient operations
  const addPatient = useCallback((p: Omit<Patient, 'id' | 'createdAt'>) => {
    const newP: Patient = { ...p, id: uid(), createdAt: new Date().toISOString() };
    setPatients(prev => [...prev, newP]);
    if (dbInitialized) dbInsertPatient(newP);
    return newP;
  }, [dbInitialized]);

  const updatePatient = useCallback((p: Patient) => {
    setPatients(prev => prev.map(x => x.id === p.id ? p : x));
    if (dbInitialized) updatePatientInDb(p);
  }, [dbInitialized]);

  const deletePatient = useCallback((id: string, reason?: string, userId?: string, userName?: string) => {
    const patient = patients.find(p => p.id === id);
    if (patient) {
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
      
      if (dbInitialized) {
        insertLog(logEntry);
      }
      const existingLogs = JSON.parse(localStorage.getItem('labHarmonyLogs') || '[]');
      localStorage.setItem('labHarmonyLogs', JSON.stringify([logEntry, ...existingLogs]));
      
      setVisits(prev => prev.filter(v => v.patientId !== id));
      if (dbInitialized) {
        patientVisits.forEach(v => deleteVisitFromDb(v.id));
      }
    }
    setPatients(prev => prev.filter(x => x.id !== id));
    if (dbInitialized) deletePatientFromDb(id);
  }, [patients, visits, dbInitialized]);

  // Visit operations
  const addVisit = useCallback((v: Omit<Visit, 'id'>) => {
    const queueNumber = currentShift ? currentShift.patientCount + 1 : undefined;
    
    // Generate unique visit code
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    const shiftNum = currentShift ? (currentShift.type === 'morning' ? 1 : 2) : 0;
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    const visitCode = `V${dateStr}-${shiftNum}-${random}`;
    
    const newV: Visit = { 
      ...v, 
      id: uid(), 
      queueNumber, 
      shiftId: currentShift?.id,
      shiftType: currentShift?.type,
      visitCode,
      shiftNumber: currentShift?.patientCount ? currentShift.patientCount + 1 : 1,
    };
    setVisits(prev => [...prev, newV]);
    if (dbInitialized) dbInsertVisit(newV);
    
    if (currentShift) {
      const updatedShift = { ...currentShift, patientCount: currentShift.patientCount + 1 };
      setCurrentShift(updatedShift);
      if (dbInitialized) insertShift(updatedShift);
    }
    return newV;
  }, [currentShift, dbInitialized]);

  const updateVisit = useCallback((v: Visit) => {
    setVisits(prev => prev.map(x => x.id === v.id ? v : x));
    if (dbInitialized) updateVisitInDb(v);
  }, [dbInitialized]);
  
  const deleteVisit = useCallback((id: string, reason?: string, userId?: string, userName?: string) => {
    const visit = visits.find(v => v.id === id);
    if (visit) {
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
      
      if (dbInitialized) {
        insertLog(logEntry);
      }
      const existingLogs = JSON.parse(localStorage.getItem('labHarmonyLogs') || '[]');
      localStorage.setItem('labHarmonyLogs', JSON.stringify([logEntry, ...existingLogs]));
    }
    setVisits(prev => prev.filter(v => v.id !== id));
    if (dbInitialized) deleteVisitFromDb(id);
  }, [visits, dbInitialized]);

  // Test operations
  const addTest = useCallback((t: Omit<LabTest, 'id'>) => {
    const nextCode = String(
      Math.max(
        0,
        ...tests.map(x => parseInt((x.code || '').trim(), 10)).filter(n => Number.isFinite(n))
      ) + 1
    );
    const newTest = { ...t, code: t.code || nextCode, id: uid() };
    setTests(prev => [...prev, newTest]);
    if (dbInitialized) dbInsertTest(newTest);
  }, [tests, dbInitialized]);

  const updateTest = useCallback((t: LabTest) => {
    setTests(prev => prev.map(x => x.id === t.id ? t : x));
    if (dbInitialized) dbInsertTest(t);
  }, [dbInitialized]);

  const deleteTest = useCallback((id: string) => {
    setTests(prev => prev.filter(x => x.id !== id));
    if (dbInitialized) deleteTestFromDb(id);
  }, [dbInitialized]);

  // Category operations
  const addCategory = useCallback((c: Omit<TestCategory, 'id'>) => {
    const newCategory = { ...c, id: uid() };
    setCategories(prev => [...prev, newCategory]);
    if (dbInitialized) dbInsertCategory(newCategory);
  }, [dbInitialized]);

  const updateCategory = useCallback((c: TestCategory) => {
    setCategories(prev => prev.map(x => x.id === c.id ? c : x));
    if (dbInitialized) dbInsertCategory(c);
  }, [dbInitialized]);

  const deleteCategory = useCallback((id: string) => {
    setCategories(prev => prev.filter(x => x.id !== id));
    if (dbInitialized) deleteCategoryFromDb(id);
  }, [dbInitialized]);

  // Doctor operations
  const addDoctor = useCallback((d: Omit<Doctor, 'id'>) => {
    const newDoctor = { ...d, id: uid() };
    setDoctors(prev => [...prev, newDoctor]);
    if (dbInitialized) dbInsertDoctor(newDoctor);
  }, [dbInitialized]);

  const updateDoctor = useCallback((d: Doctor) => {
    setDoctors(prev => prev.map(x => x.id === d.id ? d : x));
    if (dbInitialized) dbInsertDoctor(d);
  }, [dbInitialized]);

  const deleteDoctor = useCallback((id: string) => {
    setDoctors(prev => prev.filter(x => x.id !== id));
    if (dbInitialized) deleteDoctorFromDb(id);
  }, [dbInitialized]);

  // Lab operations
  const addLab = useCallback((l: Omit<ExternalLab, 'id'>) => {
    const newLab = { ...l, id: uid() };
    setLabs(prev => [...prev, newLab]);
    if (dbInitialized) dbInsertLab(newLab);
  }, [dbInitialized]);

  const updateLab = useCallback((l: ExternalLab) => {
    setLabs(prev => prev.map(x => x.id === l.id ? l : x));
    if (dbInitialized) dbInsertLab(l);
  }, [dbInitialized]);

  const deleteLab = useCallback((id: string) => {
    setLabs(prev => prev.filter(x => x.id !== id));
    if (dbInitialized) deleteLabFromDb(id);
  }, [dbInitialized]);

  // Inventory operations
  const addInventoryItem = useCallback((i: Omit<InventoryItem, 'id'>) => {
    const newItem = { ...i, id: uid() };
    setInventory(prev => [...prev, newItem]);
    if (dbInitialized) dbInsertInventoryItem(newItem);
  }, [dbInitialized]);

  const updateInventoryItem = useCallback((i: InventoryItem) => {
    setInventory(prev => prev.map(x => x.id === i.id ? i : x));
    if (dbInitialized) dbInsertInventoryItem(i);
  }, [dbInitialized]);

  const deleteInventoryItem = useCallback((id: string) => {
    setInventory(prev => prev.filter(x => x.id !== id));
    if (dbInitialized) deleteInventoryItemFromDb(id);
  }, [dbInitialized]);

  // User operations
  const addUser = useCallback((u: Omit<User, 'id'>) => {
    const newUser = { ...u, id: uid() };
    setUsers(prev => [...prev, newUser]);
    if (dbInitialized) dbInsertUser(newUser);
  }, [dbInitialized]);

  const updateUser = useCallback((u: User) => {
    setUsers(prev => prev.map(x => x.id === u.id ? u : x));
    if (dbInitialized) dbInsertUser(u);
  }, [dbInitialized]);

  const deleteUser = useCallback((id: string) => {
    setUsers(prev => prev.filter(x => x.id !== id));
    if (dbInitialized) deleteUserFromDb(id);
  }, [dbInitialized]);

  // Settings
  const updateSettingsState = useCallback((s: LabSettings) => {
    setSettings(s);
    if (dbInitialized) updateSettingsInDb(s);
  }, [dbInitialized]);

  // Shift operations
  const startShift = useCallback((type: 'morning' | 'evening') => {
    const newShift: Shift = { id: uid(), type, startTime: new Date().toISOString(), isActive: true, patientCount: 0 };
    setCurrentShift(newShift);
    if (dbInitialized) insertShift(newShift);
  }, [dbInitialized]);

  const endShiftCallback = useCallback(() => {
    if (currentShift) {
      setCurrentShift(null);
      if (dbInitialized) endCurrentShift();
    }
  }, [currentShift, dbInitialized]);

  // CBC Results
  const addCBCResult = useCallback((r: Omit<CBCResultRecord, 'id' | 'createdAt'>) => {
    const newRecord: CBCResultRecord = {
      ...r,
      id: uid(),
      createdAt: new Date().toISOString(),
    };
    setCbcResults(prev => [newRecord, ...prev]);
    if (dbInitialized) dbInsertCBCResult(newRecord);
    return newRecord;
  }, [dbInitialized]);

  const deleteCBCResult = useCallback((id: string) => {
    setCbcResults(prev => prev.filter(r => r.id !== id));
    if (dbInitialized) deleteCBCResultFromDb(id);
  }, [dbInitialized]);

  // Export/Import
  const exportAllData = useCallback(() => {
    if (dbInitialized) {
      return exportAllDataFromDb();
    }
    const data = {
      version: 1,
      exportedAt: new Date().toISOString(),
      patients, visits, tests, categories, doctors, labs, inventory, users, settings, cbcResults,
    };
    return JSON.stringify(data, null, 2);
  }, [patients, visits, tests, categories, doctors, labs, inventory, users, settings, cbcResults, dbInitialized]);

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
      
      if (dbInitialized) {
        importAllDataToDb(json);
      }
      
      return true;
    } catch {
      return false;
    }
  }, [dbInitialized]);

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
      updateSettings: updateSettingsState, startShift, endShift: endShiftCallback,
      addCBCResult, deleteCBCResult,
      exportAllData, importAllData,
      dbInitialized,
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