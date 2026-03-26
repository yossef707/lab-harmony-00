// Analyzer Communication Service
// Supports Mission HA360 CBC Analyzer and extensible for other analyzers

import { Analyzer, AnalyzerParameter, CBCResultRecord, CBCResultParameter } from '@/types';

export interface AnalyzerConfig {
  id: string;
  name: string;
  model: string;
  ipAddress: string;
  port: number;
  protocol: 'HL7' | 'ASTM' | 'ASCII' | ' proprietary';
  parameterMapping: Map<string, string>; // analyzer code -> test id
}

export interface AnalyzerConnection {
  connected: boolean;
  lastPing?: Date;
  error?: string;
}

// Mission HA360 Parameter Codes (from protocol documentation)
// These can be customized in settings
export const MISSION_HA360_DEFAULT_PARAMS: Record<string, string> = {
  'WBC': 't-cbc-wbc',
  'RBC': 't-cbc-rbc',
  'HGB': 't-cbc-hgb',
  'HCT': 't-cbc-hct',
  'MCV': 't-cbc-mcv',
  'MCH': 't-cbc-mch',
  'MCHC': 't-cbc-mchc',
  'PLT': 't-cbc-plt',
  'LYM%': 't-cbc-lym',
  'MID%': 't-cbc-mid',
  'GRA%': 't-cbc-gra',
  'LYM#': 't-cbc-lym-abs',
  'MID#': 't-cbc-mid-abs',
  'GRA#': 't-cbc-gra-abs',
  'RDW': 't-cbc-rdw',
  'MPV': 't-cbc-mpv',
};

// Normal ranges for flags
const NORMAL_RANGES: Record<string, { min: number; max: number }> = {
  't-cbc-wbc': { min: 4.0, max: 11.0 },
  't-cbc-rbc': { min: 4.5, max: 5.5 },
  't-cbc-hgb': { min: 12.0, max: 17.0 },
  't-cbc-hct': { min: 36, max: 50 },
  't-cbc-mcv': { min: 80, max: 100 },
  't-cbc-mch': { min: 27, max: 33 },
  't-cbc-mchc': { min: 32, max: 36 },
  't-cbc-plt': { min: 150, max: 400 },
  't-cbc-lym': { min: 20, max: 40 },
  't-cbc-mid': { min: 3, max: 10 },
  't-cbc-gra': { min: 50, max: 70 },
  't-cbc-lym-abs': { min: 1.0, max: 4.0 },
  't-cbc-mid-abs': { min: 0.2, max: 0.8 },
  't-cbc-gra-abs': { min: 2.0, max: 7.0 },
  't-cbc-rdw': { min: 11.5, max: 14.5 },
  't-cbc-mpv': { min: 7.5, max: 11.5 },
};

export function getFlag(testId: string, value: number): 'high' | 'low' | 'normal' {
  const range = NORMAL_RANGES[testId];
  if (!range) return 'normal';
  if (value < range.min) return 'low';
  if (value > range.max) return 'high';
  return 'normal';
}

// Parse HL7 message from Mission HA360
export function parseHL7Message(message: string, parameterMapping: Record<string, string>): CBCResultParameter[] {
  const parameters: CBCResultParameter[] = [];
  
  try {
    // HL7 message structure: MSH|... PID|... OBR|... OBX|...
    const segments = message.split(/\r\n|\r|\n/);
    
    let currentSampleId = '';
    
    for (const segment of segments) {
      const fields = segment.split('|');
      const segmentType = fields[0];
      
      if (segmentType === 'PID') {
        // Patient ID
        currentSampleId = fields[3] || '';
      } else if (segmentType === 'OBX') {
        // Observation/Result
        const valueType = fields[2]; // NM = numeric
        const testInfo = fields[3]; // Test ID^Test Name
        const value = fields[5]; // Result value
        const unit = fields[6]; // Unit
        const refRange = fields[7]; // Reference range
        
        if (valueType === 'NM' && testInfo && value) {
          const [analyzerCode, testName] = testInfo.split('^');
          const testId = parameterMapping[analyzerCode] || parameterMapping[testName];
          
          if (testId) {
            const numericValue = parseFloat(value);
            parameters.push({
              code: analyzerCode,
              name: testName || analyzerCode,
              value: value,
              numericValue: isNaN(numericValue) ? undefined : numericValue,
              unit: unit || '',
              flag: isNaN(numericValue) ? undefined : getFlag(testId, numericValue),
              normalRange: refRange,
            });
          }
        }
      }
    }
  } catch (error) {
    console.error('Error parsing HL7 message:', error);
  }
  
  return parameters;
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
  parameters.forEach(p => paramMap.set(p.code, p));
  
  const getValue = (code: string): number | undefined => {
    const p = paramMap.get(code);
    return p?.numericValue;
  };
  
  // MCV = (HCT * 10) / RBC
  const rbc = getValue('RBC');
  const hct = getValue('HCT');
  const hgb = getValue('HGB');
  const wbc = getValue('WBC');
  
  if (rbc && rbc > 0) {
    if (hct) {
      const mcv = (hct * 10) / rbc;
      paramMap.set('MCV_CALC', {
        code: 'MCV',
        name: 'MCV',
        value: mcv.toFixed(1),
        numericValue: mcv,
        unit: 'fL',
        flag: getFlag('t-cbc-mcv', mcv),
        normalRange: '80-100',
      });
    }
    
    if (hgb) {
      // MCH = (HGB * 10) / RBC
      const mch = (hgb * 10) / rbc;
      paramMap.set('MCH_CALC', {
        code: 'MCH',
        name: 'MCH',
        value: mch.toFixed(1),
        numericValue: mch,
        unit: 'pg',
        flag: getFlag('t-cbc-mch', mch),
        normalRange: '27-33',
      });
    }
  }
  
  if (hct && hct > 0 && hgb) {
    // MCHC = (HGB * 100) / HCT
    const mchc = (hgb * 100) / hct;
    paramMap.set('MCHC_CALC', {
      code: 'MCHC',
      name: 'MCHC',
      value: mchc.toFixed(1),
      numericValue: mchc,
      unit: 'g/dL',
      flag: getFlag('t-cbc-mchc', mchc),
      normalRange: '32-36',
    });
  }
  
  // Absolute values
  if (wbc && wbc > 0) {
    const lymPercent = getValue('LYM%') || getValue('LYM');
    const midPercent = getValue('MID%') || getValue('MID');
    const graPercent = getValue('GRA%') || getValue('GRA');
    
    if (lymPercent) {
      const lymAbs = (wbc * lymPercent) / 100;
      paramMap.set('LYM#_CALC', {
        code: 'LYM#',
        name: 'LYM#',
        value: lymAbs.toFixed(2),
        numericValue: lymAbs,
        unit: '×10³/µL',
        flag: getFlag('t-cbc-lym-abs', lymAbs),
        normalRange: '1.0-4.0',
      });
    }
    
    if (midPercent) {
      const midAbs = (wbc * midPercent) / 100;
      paramMap.set('MID#_CALC', {
        code: 'MID#',
        name: 'MID#',
        value: midAbs.toFixed(2),
        numericValue: midAbs,
        unit: '×10³/µL',
        flag: getFlag('t-cbc-mid-abs', midAbs),
        normalRange: '0.2-0.8',
      });
    }
    
    if (graPercent) {
      const graAbs = (wbc * graPercent) / 100;
      paramMap.set('GRA#_CALC', {
        code: 'GRA#',
        name: 'GRA#',
        value: graAbs.toFixed(2),
        numericValue: graAbs,
        unit: '×10³/µL',
        flag: getFlag('t-cbc-gra-abs', graAbs),
        normalRange: '2.0-7.0',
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