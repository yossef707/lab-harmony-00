// HL7 v2.x Message Parser for Hematology Analyzers (CBC)

export interface HL7Message {
  segments: HL7Segment[];
  raw: string;
}

export interface HL7Segment {
  name: string;
  fields: string[];
}

export interface CBCResult {
  sampleId: string;
  patientId?: string;
  patientName?: string;
  dateTime: string;
  parameters: CBCParameter[];
  deviceName?: string;
}

export interface CBCParameter {
  code: string;
  name: string;
  value: string;
  numericValue?: number;
  unit: string;
  flag?: 'high' | 'low' | 'normal';
  normalRange?: string;
}

// Known CBC parameter mappings from common analyzers
const CBC_PARAM_MAP: Record<string, string> = {
  'WBC': 'WBC', '6690-2': 'WBC',
  'RBC': 'RBC', '789-8': 'RBC',
  'HGB': 'Hemoglobin (Hb)', 'HB': 'Hemoglobin (Hb)', '718-7': 'Hemoglobin (Hb)',
  'HCT': 'Hematocrit (HCT)', '4544-3': 'Hematocrit (HCT)',
  'MCV': 'MCV', '787-2': 'MCV',
  'MCH': 'MCH', '785-6': 'MCH',
  'MCHC': 'MCHC', '786-4': 'MCHC',
  'PLT': 'Platelets', '777-3': 'Platelets',
  'RDW-CV': 'RDW-CV', 'RDW': 'RDW-CV',
  'MPV': 'MPV',
  'PDW': 'PDW',
  'PCT': 'PCT',
  'NEUT%': 'Neutrophils %', 'NEU%': 'Neutrophils %',
  'LYMPH%': 'Lymphocytes %', 'LYM%': 'Lymphocytes %',
  'MONO%': 'Monocytes %', 'MON%': 'Monocytes %',
  'EO%': 'Eosinophils %', 'EOS%': 'Eosinophils %',
  'BASO%': 'Basophils %', 'BAS%': 'Basophils %',
  'NEUT#': 'Neutrophils #', 'NEU#': 'Neutrophils #',
  'LYMPH#': 'Lymphocytes #', 'LYM#': 'Lymphocytes #',
  'MONO#': 'Monocytes #', 'MON#': 'Monocytes #',
  'EO#': 'Eosinophils #', 'EOS#': 'Eosinophils #',
  'BASO#': 'Basophils #', 'BAS#': 'Basophils #',
};

export function parseHL7Message(raw: string): HL7Message {
  const lines = raw.replace(/\r\n/g, '\r').replace(/\n/g, '\r').split('\r').filter(l => l.trim());
  const segments: HL7Segment[] = lines.map(line => {
    const fields = line.split('|');
    return { name: fields[0], fields };
  });
  return { segments, raw };
}

export function extractCBCResults(msg: HL7Message): CBCResult {
  let sampleId = '';
  let patientId = '';
  let patientName = '';
  let dateTime = new Date().toISOString();
  const parameters: CBCParameter[] = [];

  for (const seg of msg.segments) {
    // MSH - message header
    if (seg.name === 'MSH' && seg.fields.length > 6) {
      dateTime = seg.fields[6] || dateTime;
    }
    // PID - patient identification
    if (seg.name === 'PID') {
      patientId = seg.fields[3] || '';
      patientName = (seg.fields[5] || '').replace('^', ' ').trim();
    }
    // OBR - order info
    if (seg.name === 'OBR') {
      sampleId = seg.fields[3] || seg.fields[2] || '';
    }
    // OBX - observation/result
    if (seg.name === 'OBX') {
      const valueType = seg.fields[2] || '';
      const identifier = seg.fields[3] || '';
      const code = identifier.split('^')[0] || '';
      const displayName = identifier.split('^')[1] || code;
      const value = seg.fields[5] || '';
      const unit = (seg.fields[6] || '').split('^')[0] || '';
      const refRange = seg.fields[7] || '';
      const abnFlag = (seg.fields[8] || '').toUpperCase();

      const numericValue = parseFloat(value);
      let flag: 'high' | 'low' | 'normal' = 'normal';
      if (abnFlag === 'H' || abnFlag === 'HH') flag = 'high';
      else if (abnFlag === 'L' || abnFlag === 'LL') flag = 'low';

      const mappedName = CBC_PARAM_MAP[code.toUpperCase()] || displayName || code;

      parameters.push({
        code: code.toUpperCase(),
        name: mappedName,
        value,
        numericValue: isNaN(numericValue) ? undefined : numericValue,
        unit,
        flag,
        normalRange: refRange,
      });
    }
  }

  return { sampleId, patientId, patientName, dateTime, parameters };
}

// Parse ASTM protocol (used by some Mindray, Sysmex)
export function parseASTMMessage(raw: string): CBCResult {
  const lines = raw.split(/[\r\n]+/).filter(l => l.trim());
  const parameters: CBCParameter[] = [];
  let sampleId = '';
  let patientId = '';
  let patientName = '';

  for (const line of lines) {
    const fields = line.split('|');
    const recType = fields[0]?.replace(/[^A-Z]/gi, '');

    if (recType === 'P') {
      patientId = fields[3] || '';
      patientName = (fields[5] || '').replace('^', ' ');
    }
    if (recType === 'O') {
      sampleId = fields[3] || fields[2] || '';
    }
    if (recType === 'R') {
      const testId = (fields[2] || '').split('^');
      const code = (testId[3] || testId[0] || '').toUpperCase();
      const value = fields[3] || '';
      const unit = fields[4] || '';
      const refRange = fields[5] || '';
      const abnFlag = (fields[6] || '').toUpperCase();
      const numericValue = parseFloat(value);

      let flag: 'high' | 'low' | 'normal' = 'normal';
      if (abnFlag === 'H' || abnFlag === 'HH') flag = 'high';
      else if (abnFlag === 'L' || abnFlag === 'LL') flag = 'low';

      const mappedName = CBC_PARAM_MAP[code] || code;
      parameters.push({ code, name: mappedName, value, numericValue: isNaN(numericValue) ? undefined : numericValue, unit, flag, normalRange: refRange });
    }
  }

  return { sampleId, patientId, patientName, dateTime: new Date().toISOString(), parameters };
}

// Parse CSV export (generic fallback)
export function parseCSVResults(raw: string): CBCResult {
  const lines = raw.split(/[\r\n]+/).filter(l => l.trim());
  if (lines.length < 2) return { sampleId: '', dateTime: new Date().toISOString(), parameters: [] };

  const headers = lines[0].split(/[,;\t]/);
  const parameters: CBCParameter[] = [];

  for (let i = 1; i < lines.length; i++) {
    const vals = lines[i].split(/[,;\t]/);
    const code = (vals[0] || '').trim().toUpperCase();
    const value = (vals[1] || '').trim();
    const unit = (vals[2] || '').trim();
    const refRange = (vals[3] || '').trim();
    const numericValue = parseFloat(value);
    const mappedName = CBC_PARAM_MAP[code] || code;

    if (code) {
      parameters.push({ code, name: mappedName, value, numericValue: isNaN(numericValue) ? undefined : numericValue, unit, flag: 'normal', normalRange: refRange });
    }
  }

  return { sampleId: '', dateTime: new Date().toISOString(), parameters };
}

export function autoDetectAndParse(content: string): { protocol: string; result: CBCResult } {
  const trimmed = content.trim();
  if (trimmed.startsWith('MSH|')) {
    return { protocol: 'HL7', result: extractCBCResults(parseHL7Message(trimmed)) };
  }
  if (/^\d*H\|/.test(trimmed) || /^H\|/.test(trimmed)) {
    return { protocol: 'ASTM', result: parseASTMMessage(trimmed) };
  }
  return { protocol: 'CSV', result: parseCSVResults(trimmed) };
}
