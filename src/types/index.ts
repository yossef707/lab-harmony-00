export interface User {
  id: string;
  username: string;
  password: string;
  fullName: string;
  role: 'admin' | 'vendor' | 'data_entry' | 'printer' | 'financial';
  photo?: string;
  permissions: {
    dataEntry: boolean;
    printing: boolean;
    financialReports: boolean;
    fullAdmin: boolean;
  };
}

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female';
  title?: string;
  phone?: string;
  job?: string;
  createdAt: string;
}

export interface Visit {
  id: string;
  patientId: string;
  visitDate: string;
  referringDoctor?: string;
  referringLab?: string;
  tests: RequestedTest[];
  totalAmount: number;
  paid: boolean;
  status: 'pending' | 'in_progress' | 'completed';
  queueNumber?: number;
  shiftId?: string;
  shiftType?: 'morning' | 'evening';
  createdBy?: string;
  createdByName?: string;
  paymentMethod?: 'cash' | 'bank';
  discount?: number;
  editReason?: string;
  nursingServices?: NursingServiceRequest[];
  // New fields
  visitCode?: string; // Unique reference code for searching
  shiftNumber?: number; // Shift sequence number for the day
}

export interface Shift {
  id: string;
  type: 'morning' | 'evening';
  startTime: string;
  endTime?: string;
  isActive: boolean;
  patientCount: number;
}

export interface TestCategory {
  id: string;
  name: string;
  color: string;
}

export interface LabTest {
  id: string;
  code?: string;
  name: string;
  price: number;
  unit: string;
  normalRange: string;
  normalMin?: number;
  normalMax?: number;
  categoryId: string;
  isProfile: boolean;
  profileTests?: string[];
  comments?: string[];
  resultOptions?: string[];
  defaultValue?: string;
  subTestOrder?: string[];
  linkedInventoryIds?: string[];
  antibiotics?: { abbr: string; fullName: string }[];
  isiValue?: number;
  controlPT?: number;
  hbPercentMultiplier?: number;
  isTitleOnly?: boolean; // For profile tests that are just titles (no result entry)
  // New fields for enhanced test types
  testType?: 'numeric' | 'dropdown' | 'dropdown-with-amount' | 'dropdown-with-subtype' | 'text' | 'culture' | 'title' | 'profile';
  dropdownOptions?: string[];
  hasAmount?: boolean; // For dropdown with amount field
  hasSubtype?: boolean; // For dropdown with subtype selection
  subtypeOptions?: string[]; // e.g., ["Trophozoite", "Cyst"]
  autoCalculate?: {
    formula: string;
    depends: string[]; // Test IDs this calculation depends on
  };
}

export interface Analyzer {
  id: string;
  name: string;
  model: string;
  ipAddress: string;
  port: number;
  protocol: string;
  connectionStatus: 'connected' | 'disconnected' | 'error';
  parameterMapping: AnalyzerParameter[];
  isActive: boolean;
}

export interface AnalyzerParameter {
  id: string;
  analyzerId: string;
  analyzerParamCode: string;
  testId: string;
  testName: string;
}

export interface VisitTestResult {
  id: string;
  visitTestId: string;
  subTestName: string;
  result: string;
  numericResult?: number;
  flag?: 'high' | 'low' | 'normal';
  unit?: string;
  normalRange?: string;
  subtype?: string; // For dropdown with subtype
  amount?: string; // For dropdown with amount (+, ++, +++)
}

export interface RequestedTest {
  id: string;
  testId: string;
  testName: string;
  price: number;
  result?: string;
  numericResult?: number;
  flag?: 'high' | 'low' | 'normal';
  unit?: string;
  normalRange?: string;
  comment?: string;
  completedAt?: string;
  cultureSensitivity?: {
    sensitive: { abbr: string; fullName: string; grade: string }[];
    moderate: { abbr: string; fullName: string; grade: string }[];
    resistant: { abbr: string; fullName: string; grade: string }[];
  };
}

export interface Doctor {
  id: string;
  name: string;
  specialty?: string;
  phone?: string;
  hospital?: string;
  ticketPrice?: number;
  commissionPercentage?: number;
}

export interface ExternalLab {
  id: string;
  name: string;
  address?: string;
  phone?: string;
  contactPerson?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  minQuantity: number;
  unit: string;
  supplier?: string;
  lastRestocked?: string;
  linkedTestIds?: string[];
  initialQuantity?: number;
  transactions?: InventoryTransaction[];
}

export interface InventoryTransaction {
  id: string;
  type: 'income' | 'outcome';
  amount: number;
  reason: string;
  date: string;
  visitId?: string;
}

export interface NursingService {
  id: string;
  code: string;
  name: string;
  price: number;
  category: string;
}

export interface NursingServiceRequest {
  id: string;
  serviceId: string;
  serviceName: string;
  price: number;
  completedAt?: string;
}

export interface LabSettings {
  labName: string;
  labLogo?: string;
  labAddress: string;
  labPhone?: string;
  doctorSignature?: string;
  doctorName?: string;
  loginWelcomeTitle?: string;
  loginWelcomeSubtitle?: string;
  loginTagline?: string;
  reportLogoPosition?: 'left' | 'center' | 'right';
  reportHeaderFontSize?: number;
  reportLabNameFontSize?: number;
  reportDoctorPosition?: 'left' | 'center' | 'right';
  printMode?: 'color' | 'bw';
  reportLogoHeight?: number;
  hidePatientNameInHeader?: boolean;
  reportColorScheme?: { header: string; footer: string; profileTitle: string };
  navMode?: 'sidebar' | 'home';
  homeScreenBackground?: string;
  sqlConnection?: {
    serverName: string;
    dbName: string;
    password: string;
    status: 'disconnected' | 'connected' | 'error';
  };
  sqlParameterMapping?: Record<string, string>;
  backupPath?: string;
  autoBackup?: boolean;
  // SQL Server Connection Fields
  sqlServer?: string;
  sqlDatabase?: string;
  sqlUsername?: string;
  sqlPassword?: string;
  useLocalStorage?: boolean;
  // Percentage Settings
  userPercentage?: number;
  doctorPercentage?: number;
}

export interface LogEntry {
  id: string;
  type: 'patient' | 'visit' | 'service' | 'user';
  action: 'delete' | 'edit';
  itemName: string;
  itemId: string;
  userId: string;
  userName: string;
  timestamp: string;
  reason?: string;
  details?: string;
  amount?: number;
  affectedIncome?: boolean;
}

export interface UserPercentage {
  userId: string;
  percentage: number;
  totalEarned: number;
  paidAmount: number;
  remainingAmount: number;
}

export interface DoctorPercentage {
  doctorId: string;
  percentage: number;
  totalReferrals: number;
  commissionEarned: number;
  paidAmount: number;
  remainingAmount: number;
}

export interface SubTestConfig {
  testId: string;
  isTitle: boolean;
  order: number;
}

export interface ESRTimer {
  id: string;
  sampleNumber: string;
  startTime: number;
  duration: number;
}

export interface CBCResultParameter {
  code: string;
  name: string;
  value: string;
  numericValue?: number;
  unit: string;
  flag?: 'high' | 'low' | 'normal';
  normalRange?: string;
}

export interface CBCResultRecord {
  id: string;
  createdAt: string;
  protocol: 'HL7' | 'ASTM' | 'CSV' | string;
  deviceId?: string;
  deviceName?: string;
  sampleId: string;
  queueNumber?: number;
  shiftId?: string;
  visitId?: string;
  patientId?: string;
  patientName?: string;
  parameters: CBCResultParameter[];
  raw?: string;
}
