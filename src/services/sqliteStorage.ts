// SQLite Storage Service for Lab Harmony
// Provides a unified interface for SQLite database operations

import { Patient, Visit, LabTest, TestCategory, Doctor, ExternalLab, InventoryItem, User, LabSettings, Shift, CBCResultRecord } from '@/types';
import { initDatabase, saveDatabase, selectAll, selectOne, runQuery, generateId } from './database';

// Database ready state
let dbReady = false;
let dbInitPromise: Promise<void> | null = null;

export async function initStorage(): Promise<void> {
  if (dbReady) return;
  if (dbInitPromise) return dbInitPromise;
  
  dbInitPromise = (async () => {
    try {
      await initDatabase();
      dbReady = true;
      console.log('SQLite storage initialized');
    } catch (error) {
      console.error('Failed to initialize SQLite, using localStorage fallback:', error);
      dbReady = false;
    }
  })();
  
  return dbInitPromise;
}

export function isDbReady(): boolean {
  return dbReady;
}

// Helper to parse JSON fields
function parseJsonField<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

// Helper to stringify JSON fields
function stringifyJson(value: any): string | null {
  if (value === undefined || value === null) return null;
  return JSON.stringify(value);
}

// ============ PATIENTS ============

export function getPatients(): Patient[] {
  if (!dbReady) return [];
  const rows = selectAll('SELECT * FROM patients ORDER BY createdAt DESC');
  return rows.map(row => ({
    id: row.id,
    name: row.name,
    age: row.age,
    gender: row.gender,
    title: row.title,
    phone: row.phone,
    job: row.job,
    createdAt: row.createdAt,
  }));
}

export function insertPatient(patient: Patient): void {
  if (!dbReady) return;
  runQuery(
    `INSERT OR REPLACE INTO patients (id, name, age, gender, title, phone, job, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [patient.id, patient.name, patient.age ?? null, patient.gender ?? null, patient.title ?? null, patient.phone ?? null, patient.job ?? null, patient.createdAt]
  );
  saveDatabase();
}

export function updatePatientInDb(patient: Patient): void {
  if (!dbReady) return;
  runQuery(
    `UPDATE patients SET name = ?, age = ?, gender = ?, title = ?, phone = ?, job = ? WHERE id = ?`,
    [patient.name, patient.age ?? null, patient.gender ?? null, patient.title ?? null, patient.phone ?? null, patient.job ?? null, patient.id]
  );
  saveDatabase();
}

export function deletePatientFromDb(id: string): void {
  if (!dbReady) return;
  runQuery('DELETE FROM patients WHERE id = ?', [id]);
  runQuery('DELETE FROM visits WHERE patientId = ?', [id]);
  saveDatabase();
}

// ============ VISITS ============

export function getVisits(): Visit[] {
  if (!dbReady) return [];
  const rows = selectAll('SELECT * FROM visits ORDER BY visitDate DESC');
  return rows.map(row => {
    // Get visit tests
    const testRows = selectAll('SELECT * FROM visit_tests WHERE visitId = ?', [row.id]);
    const tests = testRows.map(tr => ({
      id: tr.id,
      testId: tr.testId,
      testName: tr.testName,
      price: tr.price,
      result: tr.result,
      numericResult: tr.numericResult,
      flag: tr.flag,
      unit: tr.unit,
      normalRange: tr.normalRange,
      comment: tr.comment,
      completedAt: tr.completedAt,
    }));
    
    return {
      id: row.id,
      patientId: row.patientId,
      visitDate: row.visitDate,
      referringDoctor: row.referringDoctor,
      referringLab: row.referringLab,
      totalAmount: row.totalAmount,
      paid: row.paid === 1,
      status: row.status,
      queueNumber: row.queueNumber,
      shiftId: row.shiftId,
      shiftType: row.shiftType,
      createdBy: row.createdBy,
      createdByName: row.createdByName,
      paymentMethod: row.paymentMethod,
      discount: row.discount,
      editReason: row.editReason,
      visitCode: row.visitCode,
      shiftNumber: row.shiftNumber,
      tests,
    };
  });
}

export function insertVisit(visit: Visit): void {
  if (!dbReady) return;
  runQuery(
    `INSERT OR REPLACE INTO visits (id, patientId, visitDate, referringDoctor, referringLab, totalAmount, paid, status, queueNumber, shiftId, shiftType, createdBy, createdByName, paymentMethod, discount, editReason, visitCode, shiftNumber) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [visit.id, visit.patientId, visit.visitDate, visit.referringDoctor ?? null, visit.referringLab ?? null, visit.totalAmount ?? 0, visit.paid ? 1 : 0, visit.status ?? 'pending', visit.queueNumber ?? null, visit.shiftId ?? null, visit.shiftType ?? null, visit.createdBy ?? null, visit.createdByName ?? null, visit.paymentMethod ?? null, visit.discount ?? null, visit.editReason ?? null, visit.visitCode ?? null, visit.shiftNumber ?? null]
  );
  
  // Insert visit tests
  if (visit.tests) {
    for (const test of visit.tests) {
      runQuery(
        `INSERT OR REPLACE INTO visit_tests (id, visitId, testId, testName, price, result, numericResult, flag, unit, normalRange, comment, completedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [test.id || generateId(), visit.id, test.testId, test.testName, test.price ?? 0, test.result ?? null, test.numericResult ?? null, test.flag ?? null, test.unit ?? null, test.normalRange ?? null, test.comment ?? null, test.completedAt ?? null]
      );
    }
  }
  
  saveDatabase();
}

export function updateVisitInDb(visit: Visit): void {
  insertVisit(visit); // Same logic with INSERT OR REPLACE
}

export function deleteVisitFromDb(id: string): void {
  if (!dbReady) return;
  runQuery('DELETE FROM visit_tests WHERE visitId = ?', [id]);
  runQuery('DELETE FROM visits WHERE id = ?', [id]);
  saveDatabase();
}

// ============ TESTS ============

export function getTests(): LabTest[] {
  if (!dbReady) return [];
  const rows = selectAll('SELECT * FROM tests ORDER BY name');
  return rows.map(row => ({
    id: row.id,
    code: row.code,
    name: row.name,
    price: row.price,
    unit: row.unit,
    normalRange: row.normalRange,
    normalMin: row.normalMin,
    normalMax: row.normalMax,
    categoryId: row.categoryId,
    isProfile: row.isProfile === 1,
    profileTests: parseJsonField(row.profileTests, undefined),
    comments: parseJsonField(row.comments, undefined),
    resultOptions: parseJsonField(row.resultOptions, undefined),
    defaultValue: row.defaultValue,
    subTestOrder: parseJsonField(row.subTestOrder, undefined),
    linkedInventoryIds: parseJsonField(row.linkedInventoryIds, undefined),
    antibiotics: parseJsonField(row.antibiotics, undefined),
    isiValue: row.isiValue,
    controlPT: row.controlPT,
    hbPercentMultiplier: row.hbPercentMultiplier,
    isTitleOnly: row.isTitleOnly === 1,
    testType: row.testType,
    dropdownOptions: parseJsonField(row.dropdownOptions, undefined),
    autoCalculate: parseJsonField(row.autoCalculate, undefined),
  }));
}

export function insertTest(test: LabTest): void {
  if (!dbReady) return;
  runQuery(
    `INSERT OR REPLACE INTO tests (id, code, name, price, unit, normalRange, normalMin, normalMax, categoryId, isProfile, profileTests, comments, resultOptions, defaultValue, subTestOrder, linkedInventoryIds, antibiotics, isiValue, controlPT, hbPercentMultiplier, isTitleOnly, testType, dropdownOptions, autoCalculate) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [test.id, test.code ?? null, test.name, test.price ?? 0, test.unit ?? null, test.normalRange ?? null, test.normalMin ?? null, test.normalMax ?? null, test.categoryId, test.isProfile ? 1 : 0, stringifyJson(test.profileTests), stringifyJson(test.comments), stringifyJson(test.resultOptions), test.defaultValue ?? null, stringifyJson(test.subTestOrder), stringifyJson(test.linkedInventoryIds), stringifyJson(test.antibiotics), test.isiValue ?? null, test.controlPT ?? null, test.hbPercentMultiplier ?? null, test.isTitleOnly ? 1 : 0, test.testType ?? 'numeric', stringifyJson(test.dropdownOptions), stringifyJson(test.autoCalculate)]
  );
  saveDatabase();
}

export function deleteTestFromDb(id: string): void {
  if (!dbReady) return;
  runQuery('DELETE FROM tests WHERE id = ?', [id]);
  saveDatabase();
}

// ============ CATEGORIES ============

export function getCategories(): TestCategory[] {
  if (!dbReady) return [];
  const rows = selectAll('SELECT * FROM categories ORDER BY name');
  return rows.map(row => ({
    id: row.id,
    name: row.name,
    color: row.color,
  }));
}

export function insertCategory(category: TestCategory): void {
  if (!dbReady) return;
  runQuery(
    `INSERT OR REPLACE INTO categories (id, name, color) VALUES (?, ?, ?)`,
    [category.id, category.name, category.color ?? '#3b82f6']
  );
  saveDatabase();
}

export function deleteCategoryFromDb(id: string): void {
  if (!dbReady) return;
  runQuery('DELETE FROM categories WHERE id = ?', [id]);
  saveDatabase();
}

// ============ DOCTORS ============

export function getDoctors(): Doctor[] {
  if (!dbReady) return [];
  const rows = selectAll('SELECT * FROM doctors ORDER BY name');
  return rows.map(row => ({
    id: row.id,
    name: row.name,
    specialty: row.specialty,
    phone: row.phone,
    hospital: row.hospital,
    ticketPrice: row.ticketPrice,
    commissionPercentage: row.commissionPercentage,
  }));
}

export function insertDoctor(doctor: Doctor): void {
  if (!dbReady) return;
  runQuery(
    `INSERT OR REPLACE INTO doctors (id, name, specialty, phone, hospital, ticketPrice, commissionPercentage) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [doctor.id, doctor.name, doctor.specialty ?? null, doctor.phone ?? null, doctor.hospital ?? null, doctor.ticketPrice ?? null, doctor.commissionPercentage ?? null]
  );
  saveDatabase();
}

export function deleteDoctorFromDb(id: string): void {
  if (!dbReady) return;
  runQuery('DELETE FROM doctors WHERE id = ?', [id]);
  saveDatabase();
}

// ============ EXTERNAL LABS ============

export function getLabs(): ExternalLab[] {
  if (!dbReady) return [];
  const rows = selectAll('SELECT * FROM external_labs ORDER BY name');
  return rows.map(row => ({
    id: row.id,
    name: row.name,
    address: row.address,
    phone: row.phone,
    contactPerson: row.contactPerson,
  }));
}

export function insertLab(lab: ExternalLab): void {
  if (!dbReady) return;
  runQuery(
    `INSERT OR REPLACE INTO external_labs (id, name, address, phone, contactPerson) VALUES (?, ?, ?, ?, ?)`,
    [lab.id, lab.name, lab.address ?? null, lab.phone ?? null, lab.contactPerson ?? null]
  );
  saveDatabase();
}

export function deleteLabFromDb(id: string): void {
  if (!dbReady) return;
  runQuery('DELETE FROM external_labs WHERE id = ?', [id]);
  saveDatabase();
}

// ============ INVENTORY ============

export function getInventory(): InventoryItem[] {
  if (!dbReady) return [];
  const rows = selectAll('SELECT * FROM inventory ORDER BY name');
  return rows.map(row => ({
    id: row.id,
    name: row.name,
    category: row.category,
    quantity: row.quantity,
    minQuantity: row.minQuantity,
    unit: row.unit,
    supplier: row.supplier,
    lastRestocked: row.lastRestocked,
    linkedTestIds: parseJsonField(row.linkedTestIds, undefined),
    initialQuantity: row.initialQuantity,
  }));
}

export function insertInventoryItem(item: InventoryItem): void {
  if (!dbReady) return;
  runQuery(
    `INSERT OR REPLACE INTO inventory (id, name, category, quantity, minQuantity, unit, supplier, lastRestocked, linkedTestIds, initialQuantity) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [item.id, item.name, item.category ?? null, item.quantity ?? 0, item.minQuantity ?? 0, item.unit ?? null, item.supplier ?? null, item.lastRestocked ?? null, stringifyJson(item.linkedTestIds), item.initialQuantity ?? null]
  );
  saveDatabase();
}

export function deleteInventoryItemFromDb(id: string): void {
  if (!dbReady) return;
  runQuery('DELETE FROM inventory WHERE id = ?', [id]);
  saveDatabase();
}

// ============ USERS ============

export function getUsers(): User[] {
  if (!dbReady) return [];
  const rows = selectAll('SELECT * FROM users ORDER BY fullName');
  return rows.map(row => ({
    id: row.id,
    username: row.username,
    password: row.password,
    fullName: row.fullName,
    role: row.role,
    photo: row.photo,
    permissions: parseJsonField(row.permissions, undefined),
  }));
}

export function insertUser(user: User): void {
  if (!dbReady) return;
  runQuery(
    `INSERT OR REPLACE INTO users (id, username, password, fullName, role, photo, permissions) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [user.id, user.username, user.password, user.fullName ?? null, user.role ?? 'user', user.photo ?? null, stringifyJson(user.permissions)]
  );
  saveDatabase();
}

export function deleteUserFromDb(id: string): void {
  if (!dbReady) return;
  runQuery('DELETE FROM users WHERE id = ?', [id]);
  saveDatabase();
}

// ============ SETTINGS ============

export function getSettings(): LabSettings {
  if (!dbReady) {
    return {
      labName: 'Medical Laboratory',
      labAddress: '',
      labPhone: '',
      doctorName: '',
    };
  }
  const row = selectOne('SELECT * FROM settings WHERE id = 1');
  if (!row) {
    return {
      labName: 'Medical Laboratory',
      labAddress: '',
      labPhone: '',
      doctorName: '',
    };
  }
  return {
    labName: row.labName || 'Medical Laboratory',
    labLogo: row.labLogo,
    labAddress: row.labAddress,
    labPhone: row.labPhone,
    doctorSignature: row.doctorSignature,
    doctorName: row.doctorName,
    loginWelcomeTitle: row.loginWelcomeTitle,
    loginWelcomeSubtitle: row.loginWelcomeSubtitle,
    loginTagline: row.loginTagline,
    reportLogoPosition: row.reportLogoPosition,
    reportHeaderFontSize: row.reportHeaderFontSize,
    reportLabNameFontSize: row.reportLabNameFontSize,
    reportDoctorPosition: row.reportDoctorPosition,
    printMode: row.printMode,
    reportLogoHeight: row.reportLogoHeight,
    hidePatientNameInHeader: row.hidePatientNameInHeader === 1,
    navMode: row.navMode,
    homeScreenBackground: row.homeScreenBackground,
    backupPath: row.backupPath,
    autoBackup: row.autoBackup === 1,
    userPercentage: row.userPercentage,
    doctorPercentage: row.doctorPercentage,
  };
}

export function updateSettingsInDb(settings: LabSettings): void {
  if (!dbReady) return;
  runQuery(
    `INSERT OR REPLACE INTO settings (id, labName, labLogo, labAddress, labPhone, doctorSignature, doctorName, loginWelcomeTitle, loginWelcomeSubtitle, loginTagline, reportLogoPosition, reportHeaderFontSize, reportLabNameFontSize, reportDoctorPosition, printMode, reportLogoHeight, hidePatientNameInHeader, navMode, homeScreenBackground, backupPath, autoBackup, userPercentage, doctorPercentage) 
     VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [settings.labName ?? 'Medical Laboratory', settings.labLogo ?? null, settings.labAddress ?? null, settings.labPhone ?? null, settings.doctorSignature ?? null, settings.doctorName ?? null, settings.loginWelcomeTitle ?? null, settings.loginWelcomeSubtitle ?? null, settings.loginTagline ?? null, settings.reportLogoPosition ?? 'left', settings.reportHeaderFontSize ?? 12, settings.reportLabNameFontSize ?? 16, settings.reportDoctorPosition ?? 'left', settings.printMode ?? 'color', settings.reportLogoHeight ?? 60, settings.hidePatientNameInHeader ? 1 : 0, settings.navMode ?? 'sidebar', settings.homeScreenBackground ?? null, settings.backupPath ?? null, settings.autoBackup ? 1 : 0, settings.userPercentage ?? 0, settings.doctorPercentage ?? 0]
  );
  saveDatabase();
}

// ============ SHIFTS ============

export function getCurrentShift(): Shift | null {
  if (!dbReady) return null;
  const row = selectOne('SELECT * FROM shifts WHERE isActive = 1 ORDER BY startTime DESC LIMIT 1');
  if (!row) return null;
  return {
    id: row.id,
    type: row.type,
    startTime: row.startTime,
    endTime: row.endTime,
    isActive: row.isActive === 1,
    patientCount: row.patientCount,
    shiftNumber: row.shiftNumber,
  };
}

export function insertShift(shift: Shift): void {
  if (!dbReady) return;
  runQuery(
    `INSERT OR REPLACE INTO shifts (id, type, startTime, endTime, isActive, patientCount, shiftNumber) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [shift.id, shift.type, shift.startTime, shift.endTime ?? null, shift.isActive ? 1 : 0, shift.patientCount ?? 0, shift.shiftNumber ?? null]
  );
  saveDatabase();
}

export function endCurrentShift(): void {
  if (!dbReady) return;
  runQuery('UPDATE shifts SET isActive = 0, endTime = ? WHERE isActive = 1', [new Date().toISOString()]);
  saveDatabase();
}

// ============ CBC RESULTS ============

export function getCBCResults(): CBCResultRecord[] {
  if (!dbReady) return [];
  const rows = selectAll('SELECT * FROM cbc_results ORDER BY createdAt DESC');
  return rows.map(row => ({
    id: row.id,
    createdAt: row.createdAt,
    protocol: row.protocol,
    deviceId: row.deviceId,
    deviceName: row.deviceName,
    sampleId: row.sampleId,
    queueNumber: row.queueNumber,
    shiftId: row.shiftId,
    visitId: row.visitId,
    patientId: row.patientId,
    patientName: row.patientName,
    parameters: parseJsonField(row.parameters, []),
    raw: row.raw,
  }));
}

export function insertCBCResult(record: CBCResultRecord): void {
  if (!dbReady) return;
  runQuery(
    `INSERT OR REPLACE INTO cbc_results (id, createdAt, protocol, deviceId, deviceName, sampleId, queueNumber, shiftId, visitId, patientId, patientName, parameters, raw) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [record.id, record.createdAt, record.protocol ?? null, record.deviceId ?? null, record.deviceName ?? null, record.sampleId ?? null, record.queueNumber ?? null, record.shiftId ?? null, record.visitId ?? null, record.patientId ?? null, record.patientName ?? null, stringifyJson(record.parameters), record.raw ?? null]
  );
  saveDatabase();
}

export function deleteCBCResultFromDb(id: string): void {
  if (!dbReady) return;
  runQuery('DELETE FROM cbc_results WHERE id = ?', [id]);
  saveDatabase();
}

// ============ LOGS ============

export function insertLog(log: any): void {
  if (!dbReady) return;
  runQuery(
    `INSERT INTO logs (id, type, action, itemName, itemId, userId, userName, timestamp, reason, details, amount, affectedIncome) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [log.id, log.type, log.action, log.itemName, log.itemId ?? null, log.userId ?? null, log.userName ?? null, log.timestamp, log.reason ?? null, log.details ?? null, log.amount ?? null, log.affectedIncome ? 1 : 0]
  );
  saveDatabase();
}

export function getLogs(): any[] {
  if (!dbReady) return [];
  return selectAll('SELECT * FROM logs ORDER BY timestamp DESC LIMIT 1000');
}

// ============ DATA EXPORT/IMPORT ============

export function exportAllDataFromDb(): string {
  const data = {
    version: 1,
    exportedAt: new Date().toISOString(),
    source: 'sqlite',
    patients: getPatients(),
    visits: getVisits(),
    tests: getTests(),
    categories: getCategories(),
    doctors: getDoctors(),
    labs: getLabs(),
    inventory: getInventory(),
    users: getUsers(),
    settings: getSettings(),
    cbcResults: getCBCResults(),
  };
  return JSON.stringify(data, null, 2);
}

export function importAllDataToDb(json: string): boolean {
  try {
    const data = JSON.parse(json);
    if (!data.version || !data.exportedAt) return false;
    
    if (data.patients) data.patients.forEach((p: Patient) => insertPatient(p));
    if (data.visits) data.visits.forEach((v: Visit) => insertVisit(v));
    if (data.tests) data.tests.forEach((t: LabTest) => insertTest(t));
    if (data.categories) data.categories.forEach((c: TestCategory) => insertCategory(c));
    if (data.doctors) data.doctors.forEach((d: Doctor) => insertDoctor(d));
    if (data.labs) data.labs.forEach((l: ExternalLab) => insertLab(l));
    if (data.inventory) data.inventory.forEach((i: InventoryItem) => insertInventoryItem(i));
    if (data.users) data.users.forEach((u: User) => insertUser(u));
    if (data.settings) updateSettingsInDb(data.settings);
    if (data.cbcResults) data.cbcResults.forEach((r: CBCResultRecord) => insertCBCResult(r));
    
    return true;
  } catch (error) {
    console.error('Import error:', error);
    return false;
  }
}