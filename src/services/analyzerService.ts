// Analyzer Communication Service
// Supports Mission HA360 CBC Analyzer and extensible for other analyzers
// Based on HA-360 3-Diff Automatic Hematology Analyzer Communication Protocol V1.0

import { Analyzer, AnalyzerParameter, CBCResultRecord, CBCResultParameter } from '@/types';

export interface AnalyzerConfig {
  id: string;
  name: string;
  model: string;
  ipAddress: string;
  port: number;
  protocol: 'HL7' | 'ASTM' | 'ASCII' | 'proprietary';
  parameterMapping: Map<string, string>; // analyzer code -> test id
}

export interface AnalyzerConnection {
  connected: boolean;
  lastPing?: Date;
  error?: string;
}

// MLLP (Minimal Lower Layer Protocol) framing characters
export const MLLP = {
  SB: 0x0B,  // Start Block (VT - Vertical Tab)
  EB: 0x1C,  // End Block (FS - File Separator)
  CR: 0x0D,  // Carriage Return
};

// Mission HA360 Parameter Codes from Protocol Documentation
// Format: 'LOINC_Code' or 'ACC_Code': testId
// LN = LOINC coding system, ACC = ACON proprietary coding system
export const MISSION_HA360_LOINC_CODES: Record<string, string> = {
  // Standard LOINC codes (LN coding system)
  '6690-2': 't-cbc-wbc',      // WBC
  '731-0': 't-cbc-lym-abs',   // LYM# (Lymphocyte count)
  '736-9': 't-cbc-lym',       // LYM% (Lymphocyte percent)
  '789-8': 't-cbc-rbc',       // RBC
  '718-7': 't-cbc-hgb',       // HGB
  '4544-3': 't-cbc-hct',      // HCT
  '787-2': 't-cbc-mcv',       // MCV
  '785-6': 't-cbc-mch',       // MCH
  '786-4': 't-cbc-mchc',      // MCHC
  '777-3': 't-cbc-plt',       // PLT
  '32623-1': 't-cbc-mpv',     // MPV
  '788-0': 't-cbc-rdw-cv',    // RDW-CV
  '21000-5': 't-cbc-rdw-sd',  // RDW-SD
  '32207-3': 't-cbc-pdw',     // PDW
  '30525-0': 't-cbc-age',     // Age
};

export const MISSION_HA360_ACC_CODES: Record<string, string> = {
  // ACON proprietary codes (ACC coding system)
  '8005': 't-cbc-mxd-abs',    // MXD# (Mixed cell count absolute)
  '8006': 't-cbc-neut-abs',   // NEUT# (Neutrophil count absolute)
  '8007': 't-cbc-mxd',        // MXD% (Mixed cell percent)
  '8008': 't-cbc-neut',       // NEUT% (Neutrophil percent)
  '8002': 't-cbc-pct',        // PCT (Plateletcrit)
  '8003': 't-cbc-plcc',       // PLCC (Platelet large cell count)
  '8004': 't-cbc-plcr',       // PLCR (Platelet large cell ratio)
  '5001': 't-cbc-take-mode',  // Take Mode (O=open vial, C=close vial)
  '5002': 't-cbc-blood-mode', // Blood Mode (W=whole blood, P=prediluted)
  '5003': 't-cbc-ref-group',  // Ref Group (Male/Female/Child/Neonate)
  '5004': 't-cbc-qc-level',   // QC Level (L=low, M=normal, H=high)
  '5006': 't-cbc-remark',     // Remark
};

// Combined default parameter mapping (for backward compatibility)
export const MISSION_HA360_DEFAULT_PARAMS: Record<string, string> = {
  // By parameter name
  'WBC': 't-cbc-wbc',
  'RBC': 't-cbc-rbc',
  'HGB': 't-cbc-hgb',
  'HCT': 't-cbc-hct',
  'MCV': 't-cbc-mcv',
  'MCH': 't-cbc-mch',
  'MCHC': 't-cbc-mchc',
  'PLT': 't-cbc-plt',
  'LYM%': 't-cbc-lym',
  'LYM#': 't-cbc-lym-abs',
  'MXD%': 't-cbc-mxd',
  'MXD#': 't-cbc-mxd-abs',
  'NEUT%': 't-cbc-neut',
  'NEUT#': 't-cbc-neut-abs',
  'RDW-CV': 't-cbc-rdw-cv',
  'RDW-SD': 't-cbc-rdw-sd',
  'MPV': 't-cbc-mpv',
  'PDW': 't-cbc-pdw',
  'PCT': 't-cbc-pct',
  'PLCC': 't-cbc-plcc',
  'PLCR': 't-cbc-plcr',
  ...MISSION_HA360_LOINC_CODES,
  ...MISSION_HA360_ACC_CODES,
};

// Normal ranges for flags (from protocol documentation)
const NORMAL_RANGES: Record<string, { min: number; max: number }> = {
  't-cbc-wbc': { min: 4.0, max: 10.0 },
  't-cbc-rbc': { min: 4.00, max: 5.50 },
  't-cbc-hgb': { min: 120, max: 160 },
  't-cbc-hct': { min: 40.0, max: 54.0 },
  't-cbc-mcv': { min: 80.0, max: 100.0 },
  't-cbc-mch': { min: 27.0, max: 34.0 },
  't-cbc-mchc': { min: 320, max: 360 },
  't-cbc-plt': { min: 100, max: 300 },
  't-cbc-lym': { min: 20.0, max: 40.0 },
  't-cbc-mxd': { min: 3.0, max: 15.0 },
  't-cbc-neut': { min: 50.0, max: 70.0 },
  't-cbc-lym-abs': { min: 0.8, max: 4.0 },
  't-cbc-mxd-abs': { min: 0.1, max: 1.5 },
  't-cbc-neut-abs': { min: 2.0, max: 7.0 },
  't-cbc-rdw-cv': { min: 11.0, max: 16.0 },
  't-cbc-rdw-sd': { min: 35.0, max: 56.0 },
  't-cbc-mpv': { min: 6.5, max: 12.0 },
  't-cbc-pdw': { min: 9.0, max: 17.0 },
  't-cbc-pct': { min: 0.108, max: 0.282 },
  't-cbc-plcc': { min: 30, max: 90 },
  't-cbc-plcr': { min: 11.0, max: 45.0 },
};

export function getFlag(testId: string, value: number): 'high' | 'low' | 'normal' {
  const range = NORMAL_RANGES[testId];
  if (!range) return 'normal';
  if (value < range.min) return 'low';
  if (value > range.max) return 'high';
  return 'normal';
}

// MLLP framing functions
export function wrapMLLP(message: string): Uint8Array {
  const encoder = new TextEncoder();
  const messageBytes = encoder.encode(message);
  
  const result = new Uint8Array(messageBytes.length + 3);
  result[0] = MLLP.SB;                    // Start Block
  result.set(messageBytes, 1);            // Message data
  result[result.length - 2] = MLLP.EB;    // End Block
  result[result.length - 1] = MLLP.CR;    // Carriage Return
  
  return result;
}

export function unwrapMLLP(data: Uint8Array): string {
  const decoder = new TextDecoder();
  
  // Check for MLLP framing
  if (data[0] !== MLLP.SB) {
    // Not MLLP framed, return as-is
    return decoder.decode(data);
  }
  
  // Find end block
  let endPos = data.length - 1;
  if (data[endPos - 1] === MLLP.EB && data[endPos] === MLLP.CR) {
    endPos = endPos - 1;
  } else if (data[endPos] === MLLP.EB) {
    // CR might be missing
    endPos = endPos;
  }
  
  // Extract message between SB and EB
  return decoder.decode(data.slice(1, endPos));
}

// Escape special characters in HL7 fields
export function escapeHL7(text: string, separators: { field: string; component: string; subcomponent: string; repetition: string; escape: string }): string {
  return text
    .replace(new RegExp(separators.field, 'g'), '\\F\\')
    .replace(new RegExp(separators.component, 'g'), '\\S\\')
    .replace(new RegExp(separators.subcomponent, 'g'), '\\T\\')
    .replace(new RegExp(separators.repetition, 'g'), '\\R\\')
    .replace(new RegExp(separators.escape, 'g'), '\\E\\')
    .replace(/\r\n|\r|\n/g, '\\.br\\');
}

// Parse HL7 separators from MSH segment
export function parseHL7Separators(mshSegment: string): { field: string; component: string; subcomponent: string; repetition: string; escape: string } {
  // MSH segment format: MSH|^~\&|...
  // Position 4 (after MSH|) is field separator
  // Positions 5-8 are encoding characters: component^repetition~escape\subcomponent&
  const fieldSep = mshSegment[3] || '|';
  const encodingChars = mshSegment.substring(4, 9) || '^~\\&';
  
  return {
    field: fieldSep,
    component: encodingChars[0] || '^',
    repetition: encodingChars[1] || '~',
    escape: encodingChars[2] || '\\',
    subcomponent: encodingChars[3] || '&',
  };
}

// Parse HL7 message from Mission HA360
export function parseHL7Message(message: string, parameterMapping: Record<string, string>): CBCResultParameter[] {
  const parameters: CBCResultParameter[] = [];
  
  try {
    // Remove MLLP framing if present
    let cleanMessage = message;
    if (message.charCodeAt(0) === MLLP.SB) {
      const decoder = new TextDecoder();
      cleanMessage = unwrapMLLP(new TextEncoder().encode(message));
    }
    
    // HL7 message structure: MSH|... PID|... OBR|... OBX|...
    const segments = cleanMessage.split(/\r\n|\r|\n/);
    
    let currentSampleId = '';
    let separators = { field: '|', component: '^', subcomponent: '&', repetition: '~', escape: '\\' };
    
    for (const segment of segments) {
      if (!segment.trim()) continue;
      
      const fields = segment.split(separators.field);
      const segmentType = fields[0];
      
      if (segmentType === 'MSH') {
        // Parse separators from MSH segment
        separators = parseHL7Separators(segment);
      } else if (segmentType === 'PID') {
        // Patient Identification
        // PID|1||PatientID||PatientName||BirthDate|Gender
        currentSampleId = fields[3] || '';
      } else if (segmentType === 'OBR') {
        // Observation Request
        // OBR|1||SampleID|TestCode^TestName^CodingSystem|...
        if (fields[3] && !currentSampleId) {
          currentSampleId = fields[3];
        }
      } else if (segmentType === 'OBX') {
        // Observation/Result
        // OBX|SeqNo|ValueType|ParamCode^ParamName^CodingSys||Value|Unit|RefRange|AbnormalFlags|||Status
        
        const valueType = fields[2]; // ST, NM, IS, ED, etc.
        const testInfo = fields[3] || ''; // ParamCode^ParamName^CodingSystem
        const value = fields[5] || ''; // Result value
        const unit = fields[6] || ''; // Unit
        const refRange = fields[7] || ''; // Reference range
        const abnormalFlags = fields[8] || ''; // Abnormal flags (H, L, *, etc.)
        
        if (!testInfo || !value) continue;
        
        // Parse testInfo: ID^Name^CodingSystem
        const testParts = testInfo.split(separators.component);
        const paramCode = testParts[0] || '';
        const paramName = testParts[1] || '';
        const codingSystem = testParts[2] || '';
        
        // Look up test ID by LOINC code, ACC code, or parameter name
        let testId = parameterMapping[paramCode];
        if (!testId) {
          testId = parameterMapping[paramName];
        }
        
        // Handle histogram data (ED type with Base64 encoded PNG)
        if (valueType === 'ED' && paramCode.startsWith('9')) {
          // Histogram data - store for later use
          // 9005 = WBC histogram, 9053 = RBC histogram, 9113 = PLT histogram
          parameters.push({
            code: paramCode,
            name: paramName || `Histogram ${paramCode}`,
            value: value.substring(0, 50) + '...', // Truncate for display
            unit: 'PNG Base64',
            flag: undefined,
            normalRange: undefined,
            isHistogram: true,
            histogramData: value,
          });
          continue;
        }
        
        // Skip non-numeric types we don't handle
        if (valueType !== 'NM' && valueType !== 'ST' && valueType !== 'IS') {
          continue;
        }
        
        if (testId) {
          const numericValue = parseFloat(value);
          
          // Determine flag from abnormal flags or calculate from value
          let flag: 'high' | 'low' | 'normal' | undefined;
          if (abnormalFlags) {
            if (abnormalFlags.includes('H') || abnormalFlags.includes('↑')) flag = 'high';
            else if (abnormalFlags.includes('L') || abnormalFlags.includes('↓')) flag = 'low';
            else flag = 'normal';
          } else if (!isNaN(numericValue)) {
            flag = getFlag(testId, numericValue);
          }
          
          parameters.push({
            code: paramCode,
            name: paramName || paramCode,
            value: value,
            numericValue: isNaN(numericValue) ? undefined : numericValue,
            unit: unit || '',
            flag: flag,
            normalRange: refRange || undefined,
            codingSystem: codingSystem,
          });
        } else {
          // Unknown parameter - still include with code as testId
          const numericValue = parseFloat(value);
          parameters.push({
            code: paramCode,
            name: paramName || paramCode,
            value: value,
            numericValue: isNaN(numericValue) ? undefined : numericValue,
            unit: unit || '',
            flag: undefined,
            normalRange: refRange || undefined,
            codingSystem: codingSystem,
          });
        }
      }
    }
  } catch (error) {
    console.error('Error parsing HL7 message:', error);
  }
  
  return parameters;
}

// Create HL7 ACK message for Mission HA360
export function createACKMessage(
  originalMessageControlId: string,
  acknowledgementCode: 'AA' | 'AE' | 'AR' = 'AA',
  processingId: 'P' | 'Q' = 'P'
): string {
  const timestamp = new Date().toISOString().replace(/[-:T.Z]/g, '').substring(0, 14);
  
  const message = [
    `MSH|^~\\&|LIS||||${timestamp}||ACK^R01|${crypto.randomUUID().substring(0, 8)}|${processingId}|2.3.1||||||UNICODE`,
    `MSA|${acknowledgementCode}|${originalMessageControlId}`,
  ].join('\r');
  
  return message;
}

// Parse ASTM message (alternative protocol)
export function parseASTMMessage(message: string, parameterMapping: Record<string, string>): CBCResultParameter[] {
  const parameters: CBCResultParameter[] = [];
  
  try {
    const lines = message.split(/\r\n|\r|\n/);
    
    for (const line of lines) {
      // ASTM format: D|testcode^result^unit^refrange||
      if (line.startsWith('D|') || line.startsWith('R|')) {
        const parts = line.substring(2).split('|')[0].split('^');
        if (parts.length >= 2) {
          const analyzerCode = parts[0];
          const value = parts[1];
          const unit = parts[2] || '';
          const refRange = parts[3] || '';
          
          const testId = parameterMapping[analyzerCode];
          if (testId && value) {
            const numericValue = parseFloat(value);
            parameters.push({
              code: analyzerCode,
              name: analyzerCode,
              value: value,
              numericValue: isNaN(numericValue) ? undefined : numericValue,
              unit: unit,
              flag: isNaN(numericValue) ? undefined : getFlag(testId, numericValue),
              normalRange: refRange,
            });
          }
        }
      }
    }
  } catch (error) {
    console.error('Error parsing ASTM message:', error);
  }
  
  return parameters;
}

// Parse ASCII/CSV format (simple format)
export function parseCSVMessage(message: string, parameterMapping: Record<string, string>): CBCResultParameter[] {
  const parameters: CBCResultParameter[] = [];
  
  try {
    const lines = message.split(/\r\n|\r|\n/);
    
    // Skip header if present
    const startIndex = lines[0].toLowerCase().includes('sample') ? 1 : 0;
    
    for (let i = startIndex; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      const parts = line.split(/[,;\t]/);
      if (parts.length >= 2) {
        const analyzerCode = parts[0].trim();
        const value = parts[1].trim();
        const unit = parts[2]?.trim() || '';
        
        const testId = parameterMapping[analyzerCode];
        if (testId && value) {
          const numericValue = parseFloat(value);
          parameters.push({
            code: analyzerCode,
            name: analyzerCode,
            value: value,
            numericValue: isNaN(numericValue) ? undefined : numericValue,
            unit: unit,
            flag: isNaN(numericValue) ? undefined : getFlag(testId, numericValue),
          });
        }
      }
    }
  } catch (error) {
    console.error('Error parsing CSV message:', error);
  }
  
  return parameters;
}

// Auto-detect and parse message
export function parseAnalyzerMessage(
  message: string, 
  protocol: string,
  parameterMapping: Record<string, string>
): CBCResultParameter[] {
  switch (protocol.toUpperCase()) {
    case 'HL7':
      return parseHL7Message(message, parameterMapping);
    case 'ASTM':
      return parseASTMMessage(message, parameterMapping);
    case 'CSV':
    case 'ASCII':
      return parseCSVMessage(message, parameterMapping);
    default:
      // Try to auto-detect
      if (message.includes('MSH|')) {
        return parseHL7Message(message, parameterMapping);
      } else if (message.includes('H|\\^&') || message.match(/^[A-Z]\|/m)) {
        return parseASTMMessage(message, parameterMapping);
      } else {
        return parseCSVMessage(message, parameterMapping);
      }
  }
}

// Calculate derived values (MCH, MCHC, MCV, absolute counts)
export function calculateDerivedValues(parameters: CBCResultParameter[]): CBCResultParameter[] {
  const paramMap = new Map<string, CBCResultParameter>();
  parameters.forEach(p => {
    // Index by code, preferring LOINC codes
    paramMap.set(p.code, p);
    // Also index by name for backward compatibility
    if (p.name && p.name !== p.code) {
      paramMap.set(p.name, p);
    }
  });
  
  const getValue = (codes: string[]): number | undefined => {
    for (const code of codes) {
      const p = paramMap.get(code);
      if (p?.numericValue !== undefined) return p.numericValue;
    }
    return undefined;
  };
  
  const rbc = getValue(['789-8', 'RBC']);
  const hct = getValue(['4544-3', 'HCT']);
  const hgb = getValue(['718-7', 'HGB']);
  const wbc = getValue(['6690-2', 'WBC']);
  
  // MCV calculation if not provided
  if (rbc && rbc > 0 && hct && !getValue(['787-2', 'MCV'])) {
    const mcv = (hct * 10) / rbc;
    paramMap.set('MCV_CALC', {
      code: '787-2',
      name: 'MCV',
      value: mcv.toFixed(1),
      numericValue: mcv,
      unit: 'fL',
      flag: getFlag('t-cbc-mcv', mcv),
      normalRange: '80.0-100.0',
      codingSystem: 'LN',
    });
  }
  
  // MCH calculation if not provided
  if (rbc && rbc > 0 && hgb && !getValue(['785-6', 'MCH'])) {
    const mch = (hgb * 10) / rbc;
    paramMap.set('MCH_CALC', {
      code: '785-6',
      name: 'MCH',
      value: mch.toFixed(1),
      numericValue: mch,
      unit: 'pg',
      flag: getFlag('t-cbc-mch', mch),
      normalRange: '27.0-34.0',
      codingSystem: 'LN',
    });
  }
  
  // MCHC calculation if not provided
  if (hct && hct > 0 && hgb && !getValue(['786-4', 'MCHC'])) {
    const mchc = (hgb * 100) / hct;
    paramMap.set('MCHC_CALC', {
      code: '786-4',
      name: 'MCHC',
      value: mchc.toFixed(0),
      numericValue: mchc,
      unit: 'g/L',
      flag: getFlag('t-cbc-mchc', mchc),
      normalRange: '320-360',
      codingSystem: 'LN',
    });
  }
  
  // Absolute values calculation
  if (wbc && wbc > 0) {
    const lymPercent = getValue(['736-9', 'LYM%', 'LYM']);
    const mxdPercent = getValue(['8007', 'MXD%', 'MXD']);
    const neutPercent = getValue(['8008', 'NEUT%', 'NEUT']);
    
    if (lymPercent && !getValue(['731-0', 'LYM#'])) {
      const lymAbs = (wbc * lymPercent) / 100;
      paramMap.set('LYM#_CALC', {
        code: '731-0',
        name: 'LYM#',
        value: lymAbs.toFixed(2),
        numericValue: lymAbs,
        unit: '10*9/L',
        flag: getFlag('t-cbc-lym-abs', lymAbs),
        normalRange: '0.8-4.0',
        codingSystem: 'LN',
      });
    }
    
    if (mxdPercent && !getValue(['8005', 'MXD#'])) {
      const mxdAbs = (wbc * mxdPercent) / 100;
      paramMap.set('MXD#_CALC', {
        code: '8005',
        name: 'MXD#',
        value: mxdAbs.toFixed(2),
        numericValue: mxdAbs,
        unit: '10*9/L',
        flag: getFlag('t-cbc-mxd-abs', mxdAbs),
        normalRange: '0.1-1.5',
        codingSystem: 'ACC',
      });
    }
    
    if (neutPercent && !getValue(['8006', 'NEUT#'])) {
      const neutAbs = (wbc * neutPercent) / 100;
      paramMap.set('NEUT#_CALC', {
        code: '8006',
        name: 'NEUT#',
        value: neutAbs.toFixed(2),
        numericValue: neutAbs,
        unit: '10*9/L',
        flag: getFlag('t-cbc-neut-abs', neutAbs),
        normalRange: '2.0-7.0',
        codingSystem: 'ACC',
      });
    }
  }
  
  return Array.from(paramMap.values());
}

// Class to manage analyzer connections
export class AnalyzerService {
  private analyzers: Map<string, AnalyzerConfig> = new Map();
  private connections: Map<string, AnalyzerConnection> = new Map();
  private socket: WebSocket | null = null;
  
  addAnalyzer(config: AnalyzerConfig) {
    this.analyzers.set(config.id, config);
    this.connections.set(config.id, { connected: false });
  }
  
  removeAnalyzer(id: string) {
    this.analyzers.delete(id);
    this.connections.delete(id);
  }
  
  async connectAnalyzer(id: string): Promise<boolean> {
    const config = this.analyzers.get(id);
    if (!config) return false;
    
    try {
      // In browser, we need to use WebSocket or fetch to a proxy server
      // For Electron, we can use net module
      // For now, simulate connection
      console.log(`Connecting to analyzer ${config.name} at ${config.ipAddress}:${config.port}`);
      
      // Simulated connection success
      this.connections.set(id, {
        connected: true,
        lastPing: new Date(),
      });
      
      return true;
    } catch (error) {
      this.connections.set(id, {
        connected: false,
        error: String(error),
      });
      return false;
    }
  }
  
  disconnectAnalyzer(id: string) {
    const conn = this.connections.get(id);
    if (conn) {
      conn.connected = false;
      this.connections.set(id, conn);
    }
  }
  
  getConnectionStatus(id: string): AnalyzerConnection {
    return this.connections.get(id) || { connected: false };
  }
  
  async sendData(id: string, data: string): Promise<void> {
    const config = this.analyzers.get(id);
    const conn = this.connections.get(id);
    
    if (!config || !conn?.connected) {
      throw new Error('Analyzer not connected');
    }
    
    // Send data to analyzer (for queries, etc.)
    console.log(`Sending to ${config.name}:`, data);
  }
  
  async receiveData(id: string, data: string): Promise<CBCResultRecord | null> {
    const config = this.analyzers.get(id);
    if (!config) return null;
    
    const parameters = parseAnalyzerMessage(data, config.protocol, 
      Object.fromEntries(config.parameterMapping)
    );
    
    if (parameters.length === 0) return null;
    
    // Calculate derived values
    const allParameters = calculateDerivedValues(parameters);
    
    return {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      protocol: config.protocol,
      deviceName: config.name,
      parameters: allParameters,
      raw: data,
    };
  }
}

// Singleton instance
export const analyzerService = new AnalyzerService();