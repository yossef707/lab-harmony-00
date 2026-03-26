// SQLite Database Service for Lab Harmony
// Uses sql.js for browser-based SQLite or better-sqlite3 for Electron

import { Patient, Visit, LabTest, TestCategory, Doctor, ExternalLab, InventoryItem, User, LabSettings, Shift, CBCResultRecord, LogEntry, NursingService, RequestedTest } from '@/types';

// Initialize sql.js
let db: any = null;
let SQL: any = null;

export async function initDatabase() {
  if (db) return db;
  
  try {
    // For browser: use sql.js
    const initSqlJs = (await import('sql.js')).default;
    SQL = await initSqlJs({
      locateFile: (file: string) => `https://sql.js.org/dist/${file}`
    });
    
    // Try to load existing database from localStorage
    const savedDb = localStorage.getItem('labharmony_sqlite_db');
    if (savedDb) {
      const uint8Array = new Uint8Array(JSON.parse(savedDb));
      db = new SQL.Database(uint8Array);
    } else {
      db = new SQL.Database();
      createTables();
      insertDefaultData();
    }
    
    console.log('SQLite database initialized successfully');
    return db;
  } catch (error) {
    console.error('Failed to initialize SQLite:', error);
    throw error;
  }
}

export function saveDatabase() {
  if (!db) return;
  const data = db.export();
  const arr = Array.from(data);
  localStorage.setItem('labharmony_sqlite_db', JSON.stringify(arr));
}

function createTables() {
  // Settings table
  db.run(`
    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      labName TEXT DEFAULT 'Medical Laboratory',
      labLogo TEXT,
      labAddress TEXT,
      labPhone TEXT,
      doctorSignature TEXT,
      doctorName TEXT,
      loginWelcomeTitle TEXT,
      loginWelcomeSubtitle TEXT,
      loginTagline TEXT,
      reportLogoPosition TEXT DEFAULT 'left',
      reportHeaderFontSize INTEGER DEFAULT 12,
      reportLabNameFontSize INTEGER DEFAULT 16,
      reportDoctorPosition TEXT DEFAULT 'left',
      printMode TEXT DEFAULT 'color',
      reportLogoHeight INTEGER DEFAULT 60,
      hidePatientNameInHeader INTEGER DEFAULT 0,
      navMode TEXT DEFAULT 'sidebar',
      homeScreenBackground TEXT,
      backupPath TEXT,
      autoBackup INTEGER DEFAULT 0,
      userPercentage REAL DEFAULT 0,
      doctorPercentage REAL DEFAULT 0
    )
  `);

  // Categories table
  db.run(`
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      color TEXT DEFAULT '#3b82f6'
    )
  `);

  // Tests table
  db.run(`
    CREATE TABLE IF NOT EXISTS tests (
      id TEXT PRIMARY KEY,
      code TEXT,
      name TEXT NOT NULL,
      price REAL DEFAULT 0,
      unit TEXT,
      normalRange TEXT,
      normalMin REAL,
      normalMax REAL,
      categoryId TEXT,
      isProfile INTEGER DEFAULT 0,
      profileTests TEXT,
      comments TEXT,
      resultOptions TEXT,
      defaultValue TEXT,
      subTestOrder TEXT,
      linkedInventoryIds TEXT,
      antibiotics TEXT,
      isiValue REAL,
      controlPT REAL,
      hbPercentMultiplier REAL,
      isTitleOnly INTEGER DEFAULT 0,
      testType TEXT DEFAULT 'numeric',
      dropdownOptions TEXT,
      autoCalculate TEXT,
      FOREIGN KEY (categoryId) REFERENCES categories(id)
    )
  `);

  // Patients table
  db.run(`
    CREATE TABLE IF NOT EXISTS patients (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      age INTEGER,
      gender TEXT,
      title TEXT,
      phone TEXT,
      job TEXT,
      createdAt TEXT
    )
  `);

  // Visits table
  db.run(`
    CREATE TABLE IF NOT EXISTS visits (
      id TEXT PRIMARY KEY,
      patientId TEXT,
      visitDate TEXT,
      referringDoctor TEXT,
      referringLab TEXT,
      totalAmount REAL,
      paid INTEGER DEFAULT 0,
      status TEXT DEFAULT 'pending',
      queueNumber INTEGER,
      shiftId TEXT,
      shiftType TEXT,
      createdBy TEXT,
      createdByName TEXT,
      paymentMethod TEXT,
      discount REAL,
      editReason TEXT,
      visitCode TEXT,
      shiftNumber INTEGER,
      FOREIGN KEY (patientId) REFERENCES patients(id)
    )
  `);

  // Visit tests table
  db.run(`
    CREATE TABLE IF NOT EXISTS visit_tests (
      id TEXT PRIMARY KEY,
      visitId TEXT,
      testId TEXT,
      testName TEXT,
      price REAL,
      result TEXT,
      numericResult REAL,
      flag TEXT,
      unit TEXT,
      normalRange TEXT,
      comment TEXT,
      completedAt TEXT,
      FOREIGN KEY (visitId) REFERENCES visits(id),
      FOREIGN KEY (testId) REFERENCES tests(id)
    )
  `);

  // Visit test sub-results for profiles
  db.run(`
    CREATE TABLE IF NOT EXISTS visit_test_results (
      id TEXT PRIMARY KEY,
      visitTestId TEXT,
      subTestName TEXT,
      result TEXT,
      numericResult REAL,
      flag TEXT,
      unit TEXT,
      normalRange TEXT,
      FOREIGN KEY (visitTestId) REFERENCES visit_tests(id)
    )
  `);

  // Culture sensitivity results
  db.run(`
    CREATE TABLE IF NOT EXISTS culture_sensitivity (
      id TEXT PRIMARY KEY,
      visitTestId TEXT,
      abbr TEXT,
      fullName TEXT,
      grade TEXT,
      sensitivity TEXT,
      FOREIGN KEY (visitTestId) REFERENCES visit_tests(id)
    )
  `);

  // Doctors table
  db.run(`
    CREATE TABLE IF NOT EXISTS doctors (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      specialty TEXT,
      phone TEXT,
      hospital TEXT,
      ticketPrice REAL,
      commissionPercentage REAL
    )
  `);

  // External labs table
  db.run(`
    CREATE TABLE IF NOT EXISTS external_labs (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      address TEXT,
      phone TEXT,
      contactPerson TEXT
    )
  `);

  // Inventory table
  db.run(`
    CREATE TABLE IF NOT EXISTS inventory (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT,
      quantity REAL,
      minQuantity REAL,
      unit TEXT,
      supplier TEXT,
      lastRestocked TEXT,
      linkedTestIds TEXT,
      initialQuantity REAL
    )
  `);

  // Inventory transactions
  db.run(`
    CREATE TABLE IF NOT EXISTS inventory_transactions (
      id TEXT PRIMARY KEY,
      inventoryId TEXT,
      type TEXT,
      amount REAL,
      reason TEXT,
      date TEXT,
      visitId TEXT,
      FOREIGN KEY (inventoryId) REFERENCES inventory(id)
    )
  `);

  // Users table
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      fullName TEXT,
      role TEXT,
      photo TEXT,
      permissions TEXT
    )
  `);

  // Shifts table
  db.run(`
    CREATE TABLE IF NOT EXISTS shifts (
      id TEXT PRIMARY KEY,
      type TEXT,
      startTime TEXT,
      endTime TEXT,
      isActive INTEGER DEFAULT 1,
      patientCount INTEGER DEFAULT 0,
      shiftNumber INTEGER
    )
  `);

  // CBC Results table
  db.run(`
    CREATE TABLE IF NOT EXISTS cbc_results (
      id TEXT PRIMARY KEY,
      createdAt TEXT,
      protocol TEXT,
      deviceId TEXT,
      deviceName TEXT,
      sampleId TEXT,
      queueNumber INTEGER,
      shiftId TEXT,
      visitId TEXT,
      patientId TEXT,
      patientName TEXT,
      parameters TEXT,
      raw TEXT
    )
  `);

  // Logs table
  db.run(`
    CREATE TABLE IF NOT EXISTS logs (
      id TEXT PRIMARY KEY,
      type TEXT,
      action TEXT,
      itemName TEXT,
      itemId TEXT,
      userId TEXT,
      userName TEXT,
      timestamp TEXT,
      reason TEXT,
      details TEXT,
      amount REAL,
      affectedIncome INTEGER
    )
  `);

  // Nursing services table
  db.run(`
    CREATE TABLE IF NOT EXISTS nursing_services (
      id TEXT PRIMARY KEY,
      code TEXT,
      name TEXT,
      price REAL,
      category TEXT
    )
  `);

  // Visit nursing services
  db.run(`
    CREATE TABLE IF NOT EXISTS visit_nursing_services (
      id TEXT PRIMARY KEY,
      visitId TEXT,
      serviceId TEXT,
      serviceName TEXT,
      price REAL,
      completedAt TEXT,
      FOREIGN KEY (visitId) REFERENCES visits(id)
    )
  `);

  // Analyzers table
  db.run(`
    CREATE TABLE IF NOT EXISTS analyzers (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      model TEXT,
      ipAddress TEXT,
      port INTEGER,
      protocol TEXT,
      connectionStatus TEXT DEFAULT 'disconnected',
      parameterMapping TEXT,
      isActive INTEGER DEFAULT 1
    )
  `);

  // Analyzer parameters mapping
  db.run(`
    CREATE TABLE IF NOT EXISTS analyzer_parameters (
      id TEXT PRIMARY KEY,
      analyzerId TEXT,
      analyzerParamCode TEXT,
      testId TEXT,
      testName TEXT,
      FOREIGN KEY (analyzerId) REFERENCES analyzers(id),
      FOREIGN KEY (testId) REFERENCES tests(id)
    )
  `);
}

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

function insertDefaultData() {
  // Insert default settings
  db.run(`INSERT INTO settings (id, labName) VALUES (1, 'Medical Laboratory')`);

  // Insert default categories
  for (const cat of defaultCategories) {
    db.run(`INSERT INTO categories (id, name, color) VALUES (?, ?, ?)`, [cat.id, cat.name, cat.color]);
  }

  // Insert CBC Profile and sub-tests
  insertCBCProfile();
  insertUrineProfile();
  insertStoolProfile();
  insertOtherDefaultTests();
}

function insertCBCProfile() {
  // CBC Profile
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, profileTests, testType, comments) VALUES 
    ('t-cbc', 'CBC', 'CBC (Complete Blood Count)', 15, 'cat-1', 1, 
    '["t-cbc-wbc","t-cbc-rbc","t-cbc-hgb","t-cbc-hct","t-cbc-mcv","t-cbc-mch","t-cbc-mchc","t-cbc-plt","t-cbc-lym","t-cbc-mid","t-cbc-gra","t-cbc-lym-abs","t-cbc-mid-abs","t-cbc-gra-abs","t-cbc-rdw","t-cbc-mpv"]',
    'profile', '["Anisocytosis","Poikilocytosis","Target cells","Hypochromia","Microcytosis","Macrocytosis","Rouleaux formation","Left shift"]')`);

  // Red Blood Cell section (title)
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, isTitleOnly, testType, profileTests) VALUES 
    ('t-cbc-rbc-section', '', 'Red Blood Cells', 0, 'cat-1', 1, 1, 'title', '["t-cbc-rbc","t-cbc-hgb","t-cbc-hct"]')`);

  // RBC
  db.run(`INSERT INTO tests (id, code, name, price, unit, normalRange, normalMin, normalMax, categoryId, isProfile, testType) VALUES 
    ('t-cbc-rbc', 'RBC', 'RBC', 0, '×10⁶/µL', '4.5-5.5', 4.5, 5.5, 'cat-1', 0, 'numeric')`);
  
  // HGB
  db.run(`INSERT INTO tests (id, code, name, price, unit, normalRange, normalMin, normalMax, categoryId, isProfile, testType) VALUES 
    ('t-cbc-hgb', 'HGB', 'HGB', 0, 'g/dL', '12.0-17.0', 12.0, 17.0, 'cat-1', 0, 'numeric')`);
  
  // HCT
  db.run(`INSERT INTO tests (id, code, name, price, unit, normalRange, normalMin, normalMax, categoryId, isProfile, testType) VALUES 
    ('t-cbc-hct', 'HCT', 'HCT', 0, '%', '36-50', 36, 50, 'cat-1', 0, 'numeric')`);

  // RBC Indices (title with auto-calculations)
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, isTitleOnly, testType, profileTests) VALUES 
    ('t-cbc-indices-section', '', 'RBC Indices (Auto Calculated)', 0, 'cat-1', 1, 1, 'title', '["t-cbc-mcv","t-cbc-mch","t-cbc-mchc"]')`);

  // MCV
  db.run(`INSERT INTO tests (id, code, name, price, unit, normalRange, normalMin, normalMax, categoryId, isProfile, testType, autoCalculate) VALUES 
    ('t-cbc-mcv', 'MCV', 'MCV', 0, 'fL', '80-100', 80, 100, 'cat-1', 0, 'numeric', '{"formula": "(HCT * 10) / RBC", "depends": ["t-cbc-hct", "t-cbc-rbc"]}')`);
  
  // MCH
  db.run(`INSERT INTO tests (id, code, name, price, unit, normalRange, normalMin, normalMax, categoryId, isProfile, testType, autoCalculate) VALUES 
    ('t-cbc-mch', 'MCH', 'MCH', 0, 'pg', '27-33', 27, 33, 'cat-1', 0, 'numeric', '{"formula": "(HGB * 10) / RBC", "depends": ["t-cbc-hgb", "t-cbc-rbc"]}')`);
  
  // MCHC
  db.run(`INSERT INTO tests (id, code, name, price, unit, normalRange, normalMin, normalMax, categoryId, isProfile, testType, autoCalculate) VALUES 
    ('t-cbc-mchc', 'MCHC', 'MCHC', 0, 'g/dL', '32-36', 32, 36, 'cat-1', 0, 'numeric', '{"formula": "(HGB * 100) / HCT", "depends": ["t-cbc-hgb", "t-cbc-hct"]}')`);

  // White Blood Cells section
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, isTitleOnly, testType, profileTests) VALUES 
    ('t-cbc-wbc-section', '', 'White Blood Cells', 0, 'cat-1', 1, 1, 'title', '["t-cbc-wbc","t-cbc-lym","t-cbc-mid","t-cbc-gra"]')`);

  // WBC
  db.run(`INSERT INTO tests (id, code, name, price, unit, normalRange, normalMin, normalMax, categoryId, isProfile, testType) VALUES 
    ('t-cbc-wbc', 'WBC', 'WBC', 0, '×10³/µL', '4.0-11.0', 4.0, 11.0, 'cat-1', 0, 'numeric')`);

  // LYM%
  db.run(`INSERT INTO tests (id, code, name, price, unit, normalRange, normalMin, normalMax, categoryId, isProfile, testType) VALUES 
    ('t-cbc-lym', 'LYM%', 'LYM%', 0, '%', '20-40', 20, 40, 'cat-1', 0, 'numeric')`);
  
  // MID%
  db.run(`INSERT INTO tests (id, code, name, price, unit, normalRange, normalMin, normalMax, categoryId, isProfile, testType) VALUES 
    ('t-cbc-mid', 'MID%', 'MID%', 0, '%', '3-10', 3, 10, 'cat-1', 0, 'numeric')`);
  
  // GRA%
  db.run(`INSERT INTO tests (id, code, name, price, unit, normalRange, normalMin, normalMax, categoryId, isProfile, testType) VALUES 
    ('t-cbc-gra', 'GRA%', 'GRA%', 0, '%', '50-70', 50, 70, 'cat-1', 0, 'numeric')`);

  // Absolute Values section (title)
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, isTitleOnly, testType, profileTests) VALUES 
    ('t-cbc-abs-section', '', 'Absolute Values (Auto Calculated)', 0, 'cat-1', 1, 1, 'title', '["t-cbc-lym-abs","t-cbc-mid-abs","t-cbc-gra-abs"]')`);

  // LYM# (absolute)
  db.run(`INSERT INTO tests (id, code, name, price, unit, normalRange, normalMin, normalMax, categoryId, isProfile, testType, autoCalculate) VALUES 
    ('t-cbc-lym-abs', 'LYM#', 'LYM#', 0, '×10³/µL', '1.0-4.0', 1.0, 4.0, 'cat-1', 0, 'numeric', '{"formula": "WBC * LYM% / 100", "depends": ["t-cbc-wbc", "t-cbc-lym"]}')`);
  
  // MID# (absolute)
  db.run(`INSERT INTO tests (id, code, name, price, unit, normalRange, normalMin, normalMax, categoryId, isProfile, testType, autoCalculate) VALUES 
    ('t-cbc-mid-abs', 'MID#', 'MID#', 0, '×10³/µL', '0.2-0.8', 0.2, 0.8, 'cat-1', 0, 'numeric', '{"formula": "WBC * MID% / 100", "depends": ["t-cbc-wbc", "t-cbc-mid"]}')`);
  
  // GRA# (absolute)
  db.run(`INSERT INTO tests (id, code, name, price, unit, normalRange, normalMin, normalMax, categoryId, isProfile, testType, autoCalculate) VALUES 
    ('t-cbc-gra-abs', 'GRA#', 'GRA#', 0, '×10³/µL', '2.0-7.0', 2.0, 7.0, 'cat-1', 0, 'numeric', '{"formula": "WBC * GRA% / 100", "depends": ["t-cbc-wbc", "t-cbc-gra"]}')`);

  // Platelets section
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, isTitleOnly, testType, profileTests) VALUES 
    ('t-cbc-plt-section', '', 'Platelets', 0, 'cat-1', 1, 1, 'title', '["t-cbc-plt","t-cbc-rdw","t-cbc-mpv"]')`);

  // PLT
  db.run(`INSERT INTO tests (id, code, name, price, unit, normalRange, normalMin, normalMax, categoryId, isProfile, testType) VALUES 
    ('t-cbc-plt', 'PLT', 'Platelets', 0, '×10³/µL', '150-400', 150, 400, 'cat-1', 0, 'numeric')`);

  // RDW
  db.run(`INSERT INTO tests (id, code, name, price, unit, normalRange, normalMin, normalMax, categoryId, isProfile, testType) VALUES 
    ('t-cbc-rdw', 'RDW', 'RDW', 0, '%', '11.5-14.5', 11.5, 14.5, 'cat-1', 0, 'numeric')`);

  // MPV
  db.run(`INSERT INTO tests (id, code, name, price, unit, normalRange, normalMin, normalMax, categoryId, isProfile, testType) VALUES 
    ('t-cbc-mpv', 'MPV', 'MPV', 0, 'fL', '7.5-11.5', 7.5, 11.5, 'cat-1', 0, 'numeric')`);
}

function insertUrineProfile() {
  // Urine Profile
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, testType, profileTests) VALUES 
    ('t-urine', 'URINE', 'Urine Analysis', 15, 'cat-4', 1, 'profile', 
    '["t-urine-color","t-urine-appearance","t-urine-odor","t-urine-ph","t-urine-sg","t-urine-protein","t-urine-glucose","t-urine-ketones","t-urine-bilirubin","t-urine-nitrite","t-urine-leukocyte","t-urine-micro-section","t-urine-pus","t-urine-rbc","t-urine-epithelial","t-urine-casts","t-urine-crystals","t-urine-bacteria","t-urine-yeast","t-urine-parasites"]')`);

  // Color (dropdown)
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, testType, dropdownOptions) VALUES 
    ('t-urine-color', 'UCOLOR', 'Color', 0, 'cat-4', 0, 'dropdown', '["Yellow","Dark Yellow","Red"]')`);

  // Appearance (dropdown)
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, testType, dropdownOptions) VALUES 
    ('t-urine-appearance', 'UAPPEAR', 'Appearance / Clarity', 0, 'cat-4', 0, 'dropdown', '["Clear","Turbid","Cloudy"]')`);

  // Odor (dropdown)
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, testType, dropdownOptions) VALUES 
    ('t-urine-odor', 'UODOR', 'Odor', 0, 'cat-4', 0, 'dropdown', '["Normal","Foul","Fruity"]')`);

  // pH (dropdown)
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, testType, dropdownOptions) VALUES 
    ('t-urine-ph', 'UPH', 'pH', 0, 'cat-4', 0, 'dropdown', '["Alkaline","Acidic"]')`);

  // Specific Gravity
  db.run(`INSERT INTO tests (id, code, name, price, unit, categoryId, isProfile, testType) VALUES 
    ('t-urine-sg', 'USG', 'Specific Gravity (SG)', 0, '', 'cat-4', 0, 'numeric')`);

  // Protein (dropdown with +)
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, testType, dropdownOptions) VALUES 
    ('t-urine-protein', 'UPROT', 'Protein', 0, 'cat-4', 0, 'dropdown', '["Nil","+","++","+++"]')`);

  // Glucose (dropdown with +)
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, testType, dropdownOptions) VALUES 
    ('t-urine-glucose', 'UGLUC', 'Glucose', 0, 'cat-4', 0, 'dropdown', '["Nil","+","++","+++","++++"]')`);

  // Ketones (dropdown)
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, testType, dropdownOptions) VALUES 
    ('t-urine-ketones', 'UKET', 'Ketones', 0, 'cat-4', 0, 'dropdown', '["Nil","+","++","+++"]')`);

  // Bilirubin (dropdown)
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, testType, dropdownOptions) VALUES 
    ('t-urine-bilirubin', 'UBILI', 'Bilirubin', 0, 'cat-4', 0, 'dropdown', '["Nil","+","++","+++"]')`);

  // Nitrite
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, testType) VALUES 
    ('t-urine-nitrite', 'UNITRI', 'Nitrite', 0, 'cat-4', 0, 'text')`);

  // Leukocyte Esterase
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, testType) VALUES 
    ('t-urine-leukocyte', 'ULEUK', 'Leukocyte Esterase', 0, 'cat-4', 0, 'text')`);

  // Microscopic Examination (title)
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, isTitleOnly, testType, profileTests) VALUES 
    ('t-urine-micro-section', '', 'Microscopic Examination', 0, 'cat-4', 1, 1, 'title', '["t-urine-pus","t-urine-rbc","t-urine-epithelial","t-urine-casts","t-urine-crystals","t-urine-bacteria","t-urine-yeast","t-urine-parasites"]')`);

  // Pus Cells (numeric)
  db.run(`INSERT INTO tests (id, code, name, price, unit, categoryId, isProfile, testType) VALUES 
    ('t-urine-pus', 'UPUS', 'Pus Cells', 0, '/HPF', 'cat-4', 0, 'numeric')`);

  // RBCs (numeric)
  db.run(`INSERT INTO tests (id, code, name, price, unit, categoryId, isProfile, testType) VALUES 
    ('t-urine-rbc', 'URBC', 'RBCs', 0, '/HPF', 'cat-4', 0, 'numeric')`);

  // Epithelial Cells
  db.run(`INSERT INTO tests (id, code, name, price, unit, categoryId, isProfile, testType) VALUES 
    ('t-urine-epithelial', 'UEPI', 'Epithelial Cells', 0, '/HPF', 'cat-4', 0, 'text')`);

  // Casts (dropdown with amount)
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, testType, dropdownOptions, hasAmount) VALUES 
    ('t-urine-casts', 'UCAST', 'Casts', 0, 'cat-4', 0, 'dropdown-with-amount', '["Hyaline Casts","Granular Casts","Cellular Casts"]', 1)`);

  // Crystals (dropdown with amount)
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, testType, dropdownOptions, hasAmount) VALUES 
    ('t-urine-crystals', 'UCRYST', 'Crystals', 0, 'cat-4', 0, 'dropdown-with-amount', '["Nil","Calcium Oxalate","Uric Acid","Triple Phosphate","Amorphous Phosphate","Amorphous Urates"]', 1)`);

  // Bacteria (dropdown)
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, testType, dropdownOptions) VALUES 
    ('t-urine-bacteria', 'UBACT', 'Bacteria', 0, 'cat-4', 0, 'dropdown', '["Nil","+","++","+++"]')`);

  // Yeast Cells (dropdown)
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, testType, dropdownOptions) VALUES 
    ('t-urine-yeast', 'UYEAST', 'Yeast Cells', 0, 'cat-4', 0, 'dropdown', '["Nil","+","++","+++"]')`);

  // Parasites and Ova (dropdown)
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, testType, dropdownOptions) VALUES 
    ('t-urine-parasites', 'UPARA', 'Parasites and Ova', 0, 'cat-4', 0, 'dropdown', '["Nil","S. haematobium","Trichomonas"]')`);
}

function insertStoolProfile() {
  // Stool Profile
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, testType, profileTests) VALUES 
    ('t-stool', 'STOOL', 'Stool Analysis', 15, 'cat-10', 1, 'profile', 
    '["t-stool-color","t-stool-consistency","t-stool-odor","t-stool-mucus","t-stool-blood","t-stool-worms","t-stool-ph","t-stool-micro-section","t-stool-pus","t-stool-rbc","t-stool-protozoa","t-stool-ova","t-stool-other","t-stool-yeast","t-stool-bacteria"]')`);

  // Color (dropdown)
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, testType, dropdownOptions) VALUES 
    ('t-stool-color', 'SCOLOR', 'Color', 0, 'cat-10', 0, 'dropdown', '["Brown","Black","Pale","Green","Red"]')`);

  // Consistency (dropdown)
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, testType, dropdownOptions) VALUES 
    ('t-stool-consistency', 'SCONSIS', 'Consistency', 0, 'cat-10', 0, 'dropdown', '["Formed","Semi-formed","Loose","Watery"]')`);

  // Odor (dropdown)
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, testType, dropdownOptions) VALUES 
    ('t-stool-odor', 'SODOR', 'Odor', 0, 'cat-10', 0, 'dropdown', '["Normal","Offensive"]')`);

  // Mucus (dropdown)
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, testType, dropdownOptions) VALUES 
    ('t-stool-mucus', 'SMUCUS', 'Mucus', 0, 'cat-10', 0, 'dropdown', '["Absent","Present"]')`);

  // Blood (dropdown)
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, testType, dropdownOptions) VALUES 
    ('t-stool-blood', 'SBLOOD', 'Blood', 0, 'cat-10', 0, 'dropdown', '["Absent","Present"]')`);

  // Worms / Segments (dropdown)
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, testType, dropdownOptions) VALUES 
    ('t-stool-worms', 'SWORMS', 'Worms / Segments', 0, 'cat-10', 0, 'dropdown', '["Absent","Present"]')`);

  // pH (dropdown)
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, testType, dropdownOptions) VALUES 
    ('t-stool-ph', 'SPH', 'pH', 0, 'cat-10', 0, 'dropdown', '["Alkaline","Acidic"]')`);

  // Microscopic Examination (title)
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, isTitleOnly, testType, profileTests) VALUES 
    ('t-stool-micro-section', '', 'Microscopic Examination', 0, 'cat-10', 1, 1, 'title', '["t-stool-pus","t-stool-rbc","t-stool-protozoa","t-stool-ova","t-stool-other","t-stool-yeast","t-stool-bacteria"]')`);

  // Pus Cells (numeric)
  db.run(`INSERT INTO tests (id, code, name, price, unit, categoryId, isProfile, testType) VALUES 
    ('t-stool-pus', 'SPUS', 'Pus Cells', 0, '/HPF', 'cat-10', 0, 'numeric')`);

  // RBCs (numeric)
  db.run(`INSERT INTO tests (id, code, name, price, unit, categoryId, isProfile, testType) VALUES 
    ('t-stool-rbc', 'SRBC', 'RBCs', 0, '/HPF', 'cat-10', 0, 'numeric')`);

  // Protozoa (dropdown with subtype)
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, testType, dropdownOptions, hasSubtype) VALUES 
    ('t-stool-protozoa', 'SPROTO', 'Protozoa', 0, 'cat-10', 0, 'dropdown-with-subtype', '["Nil","Entamoeba histolytica","Giardia lamblia"]', 1)`);

  // OVA (dropdown)
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, testType, dropdownOptions) VALUES 
    ('t-stool-ova', 'SOVA', 'OVA', 0, 'cat-10', 0, 'dropdown', '["Nil","H. nana","Ascaris lumbricoides","Ancylostoma duodenale","Trichuris trichiura","Taenia species"]')`);

  // Other Findings (dropdown)
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, testType, dropdownOptions) VALUES 
    ('t-stool-other', 'SOTHER', 'Other Findings', 0, 'cat-10', 0, 'dropdown', '["Nil","Fat Globules","Starch Granules","Muscle Fibers"]')`);

  // Yeast Cells (dropdown)
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, testType, dropdownOptions) VALUES 
    ('t-stool-yeast', 'SYEAST', 'Yeast Cells', 0, 'cat-10', 0, 'dropdown', '["Nil","+","++","+++"]')`);

  // Bacteria (dropdown)
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, testType, dropdownOptions) VALUES 
    ('t-stool-bacteria', 'SBACT', 'Bacteria', 0, 'cat-10', 0, 'dropdown', '["Nil","+","++","+++"]')`);
}

function insertOtherDefaultTests() {
  // ESR
  db.run(`INSERT INTO tests (id, code, name, price, unit, normalRange, normalMin, normalMax, categoryId, isProfile, testType) VALUES 
    ('t-esr', 'ESR', 'ESR', 5, 'mm/hr', '0-20', 0, 20, 'cat-1', 0, 'numeric')`);

  // Blood Grouping
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, testType, comments) VALUES 
    ('t-blood-group', 'BG', 'Blood Grouping (ABO + Rh)', 10, 'cat-17', 0, 'dropdown', '["A+","A-","B+","B-","AB+","AB-","O+","O-"]')`);

  // FBS
  db.run(`INSERT INTO tests (id, code, name, price, unit, normalRange, normalMin, normalMax, categoryId, isProfile, testType) VALUES 
    ('t-fbs', 'FBS', 'Fasting Blood Sugar (FBS)', 8, 'mg/dL', '70-110', 70, 110, 'cat-2', 0, 'numeric')`);

  // RBS
  db.run(`INSERT INTO tests (id, code, name, price, unit, normalRange, normalMin, normalMax, categoryId, isProfile, testType) VALUES 
    ('t-rbs', 'RBS', 'Random Blood Sugar (RBS)', 8, 'mg/dL', '70-140', 70, 140, 'cat-2', 0, 'numeric')`);

  // HbA1c
  db.run(`INSERT INTO tests (id, code, name, price, unit, normalRange, normalMin, normalMax, categoryId, isProfile, testType) VALUES 
    ('t-hba1c', 'HBA1C', 'HbA1c', 20, '%', '4.0-5.6', 4.0, 5.6, 'cat-13', 0, 'numeric')`);

  // Lipid Profile
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, testType, profileTests) VALUES 
    ('t-lipid', 'LIPID', 'Lipid Profile', 30, 'cat-9', 1, 'profile', '["t-chol","t-tg","t-hdl","t-ldl","t-vldl"]')`);

  db.run(`INSERT INTO tests (id, code, name, price, unit, normalRange, normalMin, normalMax, categoryId, isProfile, testType) VALUES 
    ('t-chol', 'CHOL', 'Total Cholesterol', 0, 'mg/dL', '<200', 0, 200, 'cat-9', 0, 'numeric')`);

  db.run(`INSERT INTO tests (id, code, name, price, unit, normalRange, normalMin, normalMax, categoryId, isProfile, testType) VALUES 
    ('t-tg', 'TG', 'Triglycerides', 0, 'mg/dL', '<150', 0, 150, 'cat-9', 0, 'numeric')`);

  db.run(`INSERT INTO tests (id, code, name, price, unit, normalRange, normalMin, normalMax, categoryId, isProfile, testType) VALUES 
    ('t-hdl', 'HDL', 'HDL Cholesterol', 0, 'mg/dL', '>40', 40, 999, 'cat-9', 0, 'numeric')`);

  db.run(`INSERT INTO tests (id, code, name, price, unit, normalRange, normalMin, normalMax, categoryId, isProfile, testType) VALUES 
    ('t-ldl', 'LDL', 'LDL Cholesterol', 0, 'mg/dL', '<130', 0, 130, 'cat-9', 0, 'numeric')`);

  db.run(`INSERT INTO tests (id, code, name, price, unit, normalRange, normalMin, normalMax, categoryId, isProfile, testType) VALUES 
    ('t-vldl', 'VLDL', 'VLDL', 0, 'mg/dL', '<30', 0, 30, 'cat-9', 0, 'numeric')`);

  // Liver Function Tests
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, testType, profileTests) VALUES 
    ('t-lft', 'LFT', 'Liver Function Tests (LFT)', 40, 'cat-8', 1, 'profile', '["t-ast","t-alt","t-alp","t-tbil","t-dbil","t-ggt"]')`);

  db.run(`INSERT INTO tests (id, code, name, price, unit, normalRange, normalMin, normalMax, categoryId, isProfile, testType) VALUES 
    ('t-ast', 'AST', 'SGOT (AST)', 0, 'U/L', '5-40', 5, 40, 'cat-8', 0, 'numeric')`);

  db.run(`INSERT INTO tests (id, code, name, price, unit, normalRange, normalMin, normalMax, categoryId, isProfile, testType) VALUES 
    ('t-alt', 'ALT', 'SGPT (ALT)', 0, 'U/L', '5-40', 5, 40, 'cat-8', 0, 'numeric')`);

  db.run(`INSERT INTO tests (id, code, name, price, unit, normalRange, normalMin, normalMax, categoryId, isProfile, testType) VALUES 
    ('t-alp', 'ALP', 'Alkaline Phosphatase (ALP)', 0, 'U/L', '40-150', 40, 150, 'cat-8', 0, 'numeric')`);

  db.run(`INSERT INTO tests (id, code, name, price, unit, normalRange, normalMin, normalMax, categoryId, isProfile, testType) VALUES 
    ('t-tbil', 'TBIL', 'Total Bilirubin', 0, 'mg/dL', '0.1-1.2', 0.1, 1.2, 'cat-8', 0, 'numeric')`);

  db.run(`INSERT INTO tests (id, code, name, price, unit, normalRange, normalMin, normalMax, categoryId, isProfile, testType) VALUES 
    ('t-dbil', 'DBIL', 'Direct Bilirubin', 0, 'mg/dL', '0.0-0.3', 0, 0.3, 'cat-8', 0, 'numeric')`);

  db.run(`INSERT INTO tests (id, code, name, price, unit, normalRange, normalMin, normalMax, categoryId, isProfile, testType) VALUES 
    ('t-ggt', 'GGT', 'GGT (Gamma GT)', 0, 'U/L', '9-48', 9, 48, 'cat-8', 0, 'numeric')`);

  // Renal Function Tests
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, testType, profileTests) VALUES 
    ('t-rft', 'RFT', 'Renal Function Tests (RFT)', 35, 'cat-12', 1, 'profile', '["t-urea","t-creat","t-uric"]')`);

  db.run(`INSERT INTO tests (id, code, name, price, unit, normalRange, normalMin, normalMax, categoryId, isProfile, testType) VALUES 
    ('t-urea', 'UREA', 'Blood Urea', 0, 'mg/dL', '15-45', 15, 45, 'cat-12', 0, 'numeric')`);

  db.run(`INSERT INTO tests (id, code, name, price, unit, normalRange, normalMin, normalMax, categoryId, isProfile, testType) VALUES 
    ('t-creat', 'CREAT', 'Serum Creatinine', 0, 'mg/dL', '0.6-1.2', 0.6, 1.2, 'cat-12', 0, 'numeric')`);

  db.run(`INSERT INTO tests (id, code, name, price, unit, normalRange, normalMin, normalMax, categoryId, isProfile, testType) VALUES 
    ('t-uric', 'URIC', 'Uric Acid', 0, 'mg/dL', '3.5-7.0', 3.5, 7.0, 'cat-12', 0, 'numeric')`);

  // Serology tests
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, testType, resultOptions) VALUES 
    ('t-hbsag', 'HBSAG', 'HBsAg (Hepatitis B)', 15, 'cat-5', 0, 'dropdown', '["Positive","Negative"]')`);

  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, testType, resultOptions) VALUES 
    ('t-hcv', 'HCV', 'HCV Antibody', 15, 'cat-5', 0, 'dropdown', '["Positive","Negative"]')`);

  db.run(`INSERT INTO tests (id, code, name, price, unit, normalRange, normalMin, normalMax, categoryId, isProfile, testType) VALUES 
    ('t-crp', 'CRP', 'CRP (C-Reactive Protein)', 10, 'mg/L', '<6', 0, 6, 'cat-5', 0, 'numeric')`);

  db.run(`INSERT INTO tests (id, code, name, price, unit, normalRange, normalMin, normalMax, categoryId, isProfile, testType) VALUES 
    ('t-rf', 'RF', 'RF (Rheumatoid Factor)', 12, 'IU/mL', '<14', 0, 14, 'cat-5', 0, 'numeric')`);

  // Culture & Sensitivity
  db.run(`INSERT INTO tests (id, code, name, price, categoryId, isProfile, testType) VALUES 
    ('t-culture', 'CULTURE', 'Culture & Sensitivity', 30, 'cat-3', 0, 'culture')`);
}

// Query helpers
export function runQuery(sql: string, params: any[] = []): any {
  if (!db) throw new Error('Database not initialized');
  return db.run(sql, params);
}

export function selectAll(sql: string, params: any[] = []): any[] {
  if (!db) throw new Error('Database not initialized');
  const result = db.exec(sql, params);
  if (result.length === 0) return [];
  const columns = result[0].columns;
  return result[0].values.map((row: any[]) => {
    const obj: Record<string, any> = {};
    columns.forEach((col: string, i: number) => {
      obj[col] = row[i];
    });
    return obj;
  });
}

export function selectOne(sql: string, params: any[] = []): any {
  const results = selectAll(sql, params);
  return results.length > 0 ? results[0] : null;
}

// Generate unique ID
export const generateId = () => crypto.randomUUID();

// Generate visit code
export function generateVisitCode(shiftNumber: number): string {
  const date = new Date();
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `V${dateStr}-${shiftNumber.toString().padStart(3, '0')}-${random}`;
}

// Initialize on module load
initDatabase().catch(console.error);