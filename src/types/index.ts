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
  /** Payment method: cash or bank */
  paymentMethod?: 'cash' | 'bank';
  /** Discount amount */
  discount?: number;
  /** Reason for editing visit */
  editReason?: string;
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
  /** POS quick code e.g. "1", "2" */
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
  /** Dropdown result options for qualitative tests (e.g., Nil, Positive, Negative) */
  resultOptions?: string[];
  /** Default value to pre-fill in result entry */
  defaultValue?: string;
  /** Ordered sub-test IDs for profile display/print order */
  subTestOrder?: string[];
  /** Linked inventory item IDs consumed when this test is requested */
  linkedInventoryIds?: string[];
  /** Antibiotic abbreviations for C&S tests [{abbr, fullName}] */
  antibiotics?: { abbr: string; fullName: string }[];
  /** ISI value for INR calculation (coagulation) */
  isiValue?: number;
  /** Control PT value for INR calculation */
  controlPT?: number;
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
}

export interface Doctor {
  id: string;
  name: string;
  specialty?: string;
  phone?: string;
  hospital?: string;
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
  /** Link to test IDs that consume this item */
  linkedTestIds?: string[];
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
  /** Report customization */
  reportLogoPosition?: 'left' | 'center' | 'right';
  reportHeaderFontSize?: number;
  reportLabNameFontSize?: number;
  reportDoctorPosition?: 'left' | 'center' | 'right';
  printMode?: 'color' | 'bw';
  /** Logo height in print (px) */
  reportLogoHeight?: number;
  /** Hide patient name above lab name in report header */
  hidePatientNameInHeader?: boolean;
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
  /** queueNumber from the active shift (POS patient number) */
  queueNumber?: number;
  shiftId?: string;
  visitId?: string;
  patientId?: string;
  patientName?: string;
  parameters: CBCResultParameter[];
  raw?: string;
}
