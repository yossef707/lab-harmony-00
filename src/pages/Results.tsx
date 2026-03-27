import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useData } from '@/contexts/DataContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useSearchParams } from 'react-router-dom';
import { Search, Save, Printer, FileText, ChevronDown, X, Plus, History, Check } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { RequestedTest } from '@/types';
import { CBCHistogram, generateHistogramSVG } from '@/components/CBCHistogram';
import { playAlarmSound, getStoredAlarmSound } from '@/lib/alarmSounds';
import spermNormal from '@/assets/sperm-normal.png';
import spermAbnormal from '@/assets/sperm-abnormal.png';

export default function Results() {
  const { visits, patients, tests, updateVisit, settings, inventory, updateInventoryItem } = useData();
  const { t, font, fontWeight, fontSize, language } = useTheme();
  const [searchParams] = useSearchParams();
  const preVisitId = searchParams.get('visitId');
  const [search, setSearch] = useState('');
  const [selectedVisit, setSelectedVisit] = useState<string | null>(preVisitId);
  const [editedResults, setEditedResults] = useState<Record<string, string>>({});
  const [editedComments, setEditedComments] = useState<Record<string, string>>({});
  const [defaultsApplied, setDefaultsApplied] = useState<string | null>(null);
  const [csData, setCsData] = useState<Record<string, { sensitive: { abbr: string; fullName: string; grade: string }[]; moderate: { abbr: string; fullName: string; grade: string }[]; resistant: { abbr: string; fullName: string; grade: string }[] }>>({});
  const [showHistory, setShowHistory] = useState(false);
  const [selectedHistoryVisits, setSelectedHistoryVisits] = useState<string[]>([]);
  const [printHistogram, setPrintHistogram] = useState(true);
  const [customAntibiotic, setCustomAntibiotic] = useState<{ abbr: string; fullName: string }>({ abbr: '', fullName: '' });
  const resultInputRefs = useRef<Record<string, HTMLInputElement | HTMLSelectElement | null>>({});
  const [orderedInputIds, setOrderedInputIds] = useState<string[]>([]);
  const [showAllDays, setShowAllDays] = useState(false);

  const visit = visits.find(v => v.id === selectedVisit);
  const patient = patients.find(p => p.id === visit?.patientId);

  // Get patient's history visits
  const patientHistoryVisits = patient
    ? visits.filter(v => v.patientId === patient.id && v.id !== visit?.id && v.tests.some(t => t.result))
        .sort((a, b) => new Date(b.visitDate).getTime() - new Date(a.visitDate).getTime())
    : [];

  // Apply default values when selecting a new visit
  useEffect(() => {
    if (!visit || defaultsApplied === visit.id) return;
    const defaults: Record<string, string> = {};
    visit.tests.forEach(rt => {
      if (rt.result) return;
      const testDef = tests.find(tt => tt.id === rt.testId);
      if (testDef?.defaultValue) {
        defaults[rt.id] = testDef.defaultValue;
      }
    });
    if (Object.keys(defaults).length > 0) {
      setEditedResults(prev => ({ ...defaults, ...prev }));
    }
    // Load C&S data from saved visit tests
    const loadedCsData: Record<string, { sensitive: { abbr: string; fullName: string; grade: string }[]; moderate: { abbr: string; fullName: string; grade: string }[]; resistant: { abbr: string; fullName: string; grade: string }[] }> = {};
    visit.tests.forEach(rt => {
      if (rt.cultureSensitivity) {
        loadedCsData[rt.id] = rt.cultureSensitivity;
      }
    });
    if (Object.keys(loadedCsData).length > 0) {
      setCsData(loadedCsData);
    }
    setDefaultsApplied(visit.id);
  }, [visit?.id]);

  // Build ordered input IDs for keyboard navigation
  useEffect(() => {
    if (!visit) return;
    const ids: string[] = [];
    const groups = getGroupedVisitTests();
    groups.forEach(group => {
      group.tests.forEach(rt => {
        const testDef = tests.find(tt => tt.id === rt.testId);
        if (testDef?.isProfile) return;
        ids.push(rt.id);
      });
    });
    setOrderedInputIds(ids);
  }, [visit?.id, visit?.tests.length]);

  const filteredVisits = visits
    .map(v => ({ ...v, patient: patients.find(p => p.id === v.patientId) }))
    .filter(v => {
      // Filter by search (patient name or visit code)
      if (search) {
        const searchLower = search.toLowerCase();
        const matchesName = v.patient?.name.toLowerCase().includes(searchLower) || false;
        const matchesCode = v.visitCode?.toLowerCase().includes(searchLower) || false;
        if (!matchesName && !matchesCode) {
          return false;
        }
      }
      // By default, show only today's patients unless showAllDays is true
      if (!showAllDays && !search) {
        const today = new Date().toISOString().split('T')[0];
        const visitDate = new Date(v.visitDate).toISOString().split('T')[0];
        return visitDate === today;
      }
      return true;
    })
    .sort((a, b) => new Date(b.visitDate).getTime() - new Date(a.visitDate).getTime());

  const getFlag = (testId: string, value: string): 'high' | 'low' | 'normal' | undefined => {
    const num = parseFloat(value);
    if (isNaN(num)) return undefined;
    const test = tests.find(t => t.id === testId);
    if (!test || test.normalMin === undefined || test.normalMax === undefined) return undefined;
    if (num > test.normalMax) return 'high';
    if (num < test.normalMin) return 'low';
    return 'normal';
  };

  const cbcTestIds = {
    rbc: tests.find(t => t.name === 'RBC' && t.categoryId === 'cat-1')?.id,
    hb: tests.find(t => t.name.startsWith('Hemoglobin') && t.categoryId === 'cat-1')?.id,
    hct: tests.find(t => t.name.startsWith('Hematocrit') && t.categoryId === 'cat-1')?.id,
    mcv: tests.find(t => t.name === 'MCV' && t.categoryId === 'cat-1')?.id,
    mch: tests.find(t => t.name === 'MCH' && t.categoryId === 'cat-1')?.id,
    mchc: tests.find(t => t.name === 'MCHC' && t.categoryId === 'cat-1')?.id,
    hbPercent: tests.find(t => t.name === 'Hb%' && t.categoryId === 'cat-1')?.id,
  };

  const ptTest = tests.find(t => t.name.includes('PT') && t.categoryId === 'cat-6' && !t.name.includes('aPTT'));
  const inrTest = tests.find(t => t.name === 'INR' && t.categoryId === 'cat-6');
  const coagProfile = tests.find(t => t.isProfile && t.categoryId === 'cat-6');
  const cbcProfile = tests.find(t => t.isProfile && t.categoryId === 'cat-1');
  const hbTest = cbcTestIds.hb ? tests.find(t => t.id === cbcTestIds.hb) : null;
  const hbMultiplier = cbcProfile?.hbPercentMultiplier || hbTest?.hbPercentMultiplier || 6.8;

  // Auto-calculate CBC & INR
  useEffect(() => {
    if (!visit) return;
    const getVal = (testId: string | undefined) => {
      if (!testId) return NaN;
      const rt = visit.tests.find(t => t.testId === testId);
      if (!rt) return NaN;
      const edited = editedResults[rt.id];
      return parseFloat(edited !== undefined ? edited : (rt.result || ''));
    };
    const rbc = getVal(cbcTestIds.rbc);
    const hb = getVal(cbcTestIds.hb);
    const hct = getVal(cbcTestIds.hct);
    
    const newEdits: Record<string, string> = {};

    if (!isNaN(rbc) && rbc > 0 && !isNaN(hct)) {
      if (cbcTestIds.mcv) {
        const mcvRt = visit.tests.find(t => t.testId === cbcTestIds.mcv);
        if (mcvRt) newEdits[mcvRt.id] = ((hct * 10) / rbc).toFixed(1);
      }
    }
    if (!isNaN(rbc) && rbc > 0 && !isNaN(hb)) {
      if (cbcTestIds.mch) {
        const mchRt = visit.tests.find(t => t.testId === cbcTestIds.mch);
        if (mchRt) newEdits[mchRt.id] = ((hb * 10) / rbc).toFixed(1);
      }
    }
    if (!isNaN(hb) && !isNaN(hct) && hct > 0) {
      if (cbcTestIds.mchc) {
        const mchcRt = visit.tests.find(t => t.testId === cbcTestIds.mchc);
        if (mchcRt) newEdits[mchcRt.id] = ((hb * 100) / hct).toFixed(1);
      }
    }
    if (!isNaN(hb) && cbcTestIds.hbPercent) {
      const hbpRt = visit.tests.find(t => t.testId === cbcTestIds.hbPercent);
      if (hbpRt) newEdits[hbpRt.id] = (hb * hbMultiplier).toFixed(1);
    }

    if (ptTest && inrTest && coagProfile) {
      const ptRt = visit.tests.find(t => t.testId === ptTest.id);
      const inrRt = visit.tests.find(t => t.testId === inrTest.id);
      if (ptRt && inrRt) {
        const ptVal = parseFloat(editedResults[ptRt.id] !== undefined ? editedResults[ptRt.id] : (ptRt.result || ''));
        const isi = coagProfile.isiValue || ptTest.isiValue || 1.0;
        const controlPT = coagProfile.controlPT || ptTest.controlPT || 12.0;
        if (!isNaN(ptVal) && ptVal > 0 && controlPT > 0) {
          newEdits[inrRt.id] = Math.pow(ptVal / controlPT, isi).toFixed(2);
        }
      }
    }

    if (Object.keys(newEdits).length > 0) {
      setEditedResults(prev => ({ ...prev, ...newEdits }));
    }
  }, [
    visit?.id,
    editedResults[visit?.tests.find(t => t.testId === cbcTestIds.rbc)?.id || ''],
    editedResults[visit?.tests.find(t => t.testId === cbcTestIds.hb)?.id || ''],
    editedResults[visit?.tests.find(t => t.testId === cbcTestIds.hct)?.id || ''],
    editedResults[visit?.tests.find(t => t.testId === ptTest?.id)?.id || ''],
  ]);

  // Keyboard navigation handler
  const handleKeyDown = useCallback((e: React.KeyboardEvent, rtId: string) => {
    const idx = orderedInputIds.indexOf(rtId);
    if (idx === -1) return;
    
    if (e.key === 'ArrowDown' || e.key === 'Enter') {
      e.preventDefault();
      const nextId = orderedInputIds[idx + 1];
      if (nextId) resultInputRefs.current[nextId]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prevId = orderedInputIds[idx - 1];
      if (prevId) resultInputRefs.current[prevId]?.focus();
    }
  }, [orderedInputIds]);

  const handleSaveResults = () => {
    if (!visit) return;
    const updatedTests: RequestedTest[] = visit.tests.map(t => {
      const result = editedResults[t.id] !== undefined ? editedResults[t.id] : t.result;
      const comment = editedComments[t.id] !== undefined ? editedComments[t.id] : t.comment;
      const flag = result ? getFlag(t.testId, result) : t.flag;
      // Include C&S data if available
      const cultureSensitivity = csData[t.id] && (csData[t.id].sensitive.length > 0 || csData[t.id].moderate.length > 0 || csData[t.id].resistant.length > 0) 
        ? csData[t.id] 
        : t.cultureSensitivity;
      return { ...t, result: result || t.result, flag: flag || t.flag, comment: comment || t.comment, completedAt: result ? new Date().toISOString() : t.completedAt, cultureSensitivity };
    });
    const allDone = updatedTests.every(t => {
      const testDef = tests.find(tt => tt.id === t.testId);
      if (testDef?.isProfile) return true;
      return !!t.result;
    });
    updateVisit({ ...visit, tests: updatedTests, status: allDone ? 'completed' : 'in_progress' });

    // Consume inventory for linked tests
    visit.tests.forEach(rt => {
      const testDef = tests.find(tt => tt.id === rt.testId);
      if (testDef?.linkedInventoryIds) {
        testDef.linkedInventoryIds.forEach(invId => {
          const item = inventory.find(i => i.id === invId);
          if (item) {
            const newQty = Math.max(0, item.quantity - 1);
            const transaction = {
              id: crypto.randomUUID(),
              type: 'outcome' as const,
              amount: 1,
              reason: `Test: ${rt.testName}`,
              date: new Date().toISOString(),
              visitId: visit.id,
            };
            updateInventoryItem({
              ...item,
              quantity: newQty,
              transactions: [...(item.transactions || []), transaction],
            });
            if (newQty <= item.minQuantity) {
              playAlarmSound(getStoredAlarmSound());
              toast.warning(
                t(`⚠️ Low stock: ${item.name} (${newQty} ${item.unit} remaining)`, `⚠️ مخزون منخفض: ${item.name} (${newQty} ${item.unit} متبقي)`),
                { duration: 8000, style: { fontWeight: 'bold', fontSize: '16px' } }
              );
            }
          }
        });
      }
    });

    setEditedResults({});
    setEditedComments({});
    const statusMsg = allDone
      ? t('✅ Results saved — Visit is COMPLETE', '✅ تم حفظ النتائج — الزيارة مكتملة')
      : t('⏳ Results saved — Visit still IN PROGRESS (some tests pending)', '⏳ تم حفظ النتائج — الزيارة لا تزال قيد التنفيذ (بعض الفحوصات معلقة)');
    toast[allDone ? 'success' : 'warning'](statusMsg, { duration: 5000, style: { fontWeight: 'bold', fontSize: '15px' } });
  };

  const generateReportHTML = () => {
    if (!visit || !patient) return '';
    const fontFamilies: Record<string, string> = {
      inter: "'Inter', sans-serif", cairo: "'Cairo', sans-serif", 'noto-sans': "'Noto Sans', sans-serif",
      roboto: "'Roboto', sans-serif", poppins: "'Poppins', sans-serif", tajawal: "'Tajawal', sans-serif",
    };
    const fontWeightMap: Record<string, string> = { light: '300', normal: '400', medium: '500', semibold: '600', bold: '700' };
    const fontSizeMap: Record<string, string> = { sm: '13px', base: '14px', lg: '15px', xl: '16px' };
    const fontUrl = `https://fonts.googleapis.com/css2?family=${font === 'noto-sans' ? 'Noto+Sans' : font.charAt(0).toUpperCase() + font.slice(1)}:wght@300;400;500;600;700;800&display=swap`;
    const bodyFont = fontFamilies[font] || fontFamilies.inter;
    const bodyWeight = fontWeightMap[fontWeight] || '400';
    const bodySize = fontSizeMap[fontSize] || '14px';
    const isRTL = language === 'ar';
    const dir = isRTL ? 'rtl' : 'ltr';

    const logoPos = settings.reportLogoPosition || 'left';
    const headerFontSize = settings.reportHeaderFontSize || 28;
    const labNameFontSize = settings.reportLabNameFontSize || 28;
    const doctorPos = settings.reportDoctorPosition || 'right';
    const isBW = settings.printMode === 'bw';
    const colorScheme = settings.reportColorScheme;
    const primaryColor = isBW ? '#000' : (colorScheme?.header || '#1e40af');
    const headerBorder = isBW ? '#000' : (colorScheme?.header || '#1e40af');
    const profileBg = isBW ? '#f5f5f5' : `linear-gradient(135deg,${colorScheme?.profileTitle || '#dbeafe'},${colorScheme?.profileTitle ? colorScheme.profileTitle + '40' : '#eff6ff'})`;
    const profileColor = isBW ? '#000' : (colorScheme?.profileTitle || '#1e40af');
    const logoHeight = settings.reportLogoHeight || 70;

    const groupedTests: Record<string, RequestedTest[]> = {};
    visit.tests.forEach(t => {
      const test = tests.find(tt => tt.id === t.testId);
      const catId = test?.categoryId || 'other';
      if (!groupedTests[catId]) groupedTests[catId] = [];
      groupedTests[catId].push(t);
    });

    Object.entries(groupedTests).forEach(([catId, catTests]) => {
      const profileTest = catTests.find(t => tests.find(tt => tt.id === t.testId)?.isProfile);
      if (profileTest) {
        const profileDef = tests.find(tt => tt.id === profileTest.testId);
        if (profileDef?.subTestOrder) {
          const order = profileDef.subTestOrder;
          catTests.sort((a, b) => {
            if (tests.find(tt => tt.id === a.testId)?.isProfile) return -1;
            if (tests.find(tt => tt.id === b.testId)?.isProfile) return 1;
            return (order.indexOf(a.testId) ?? 999) - (order.indexOf(b.testId) ?? 999);
          });
        }
      }
    });

    const headerAlign = logoPos === 'center' ? 'center' : logoPos === 'right' ? 'flex-end' : 'flex-start';
    const headerDirection = logoPos === 'right' ? 'row-reverse' : 'row';

    // C&S print section - Always use English terms for sensitivity (LTR)
    const csHTML = (rtId: string) => {
      const data = csData[rtId];
      if (!data) return '';
      const hasData = data.sensitive.length > 0 || data.moderate.length > 0 || data.resistant.length > 0;
      if (!hasData) return '';
      // Always use English for sensitivity terms in print
      const renderCol = (title: string, items: typeof data.sensitive, color: string) => {
        if (items.length === 0) return `<td style="vertical-align:top;width:33%;padding:4px;direction:ltr"><div style="font-weight:800;color:${color};font-size:13px;border-bottom:2px solid ${color};padding-bottom:4px;margin-bottom:6px">${title}</div><p style="color:#999;font-size:11px">—</p></td>`;
        return `<td style="vertical-align:top;width:33%;padding:4px;direction:ltr"><div style="font-weight:800;color:${color};font-size:13px;border-bottom:2px solid ${color};padding-bottom:4px;margin-bottom:6px">${title}</div>${items.map(a => `<div style="display:flex;justify-content:space-between;font-size:12px;padding:2px 0;border-bottom:1px solid #f0f0f0"><span style="font-weight:600">${a.fullName}</span><span style="font-weight:700;color:${color}">${a.grade || ''}</span></div>`).join('')}</td>`;
      };
      return `<tr><td colspan="5" style="padding:8px"><table style="width:100%;border-collapse:collapse;direction:ltr"><tr>${renderCol('Sensitive', data.sensitive, '#16a34a')}${renderCol('Moderate', data.moderate, '#d97706')}${renderCol('Resistant', data.resistant, '#dc2626')}</tr></table></td></tr>`;
    };

    // History section
    let historyHTML = '';
    if (selectedHistoryVisits.length > 0) {
      const histVisits = selectedHistoryVisits.map(vid => visits.find(v => v.id === vid)).filter(Boolean);
      if (histVisits.length > 0) {
        historyHTML = `<div style="margin-top:20px;border-top:2px solid #e5e7eb;padding-top:12px">
          <h3 style="font-size:13px;font-weight:700;color:${primaryColor};margin-bottom:8px">${t('📋 Previous Results History', '📋 سجل النتائج السابقة')}</h3>
          <table style="width:100%;border-collapse:collapse;font-size:11px">
          <tr style="background:${primaryColor};color:white"><th style="padding:4px 6px;text-align:${isRTL ? 'right' : 'left'}">${t('Date', 'التاريخ')}</th><th style="padding:4px 6px;text-align:${isRTL ? 'right' : 'left'}">${t('Test', 'الفحص')}</th><th style="padding:4px 6px;text-align:${isRTL ? 'right' : 'left'}">${t('Result', 'النتيجة')}</th><th style="padding:4px 6px;text-align:${isRTL ? 'right' : 'left'}">${t('Flag', 'العلامة')}</th></tr>
          ${histVisits.map(hv => hv!.tests.filter(ht => ht.result).map(ht => `<tr style="border-bottom:1px solid #f0f0f0"><td style="padding:3px 6px">${new Date(hv!.visitDate).toLocaleDateString()}</td><td style="padding:3px 6px">${ht.testName}</td><td style="padding:3px 6px;font-weight:600">${ht.result}</td><td style="padding:3px 6px;font-weight:700;color:${ht.flag === 'high' ? '#dc2626' : ht.flag === 'low' ? '#2563eb' : '#16a34a'}">${ht.flag === 'high' ? 'H' : ht.flag === 'low' ? 'L' : ht.flag === 'normal' ? 'N' : ''}</td></tr>`).join('')).join('')}
          </table></div>`;
      }
    }

    // Semen images
    const semenImgHTML = `<div style="display:flex;justify-content:center;gap:20px;margin:15px 0;padding:10px;border:1px solid #e5e7eb;border-radius:8px;background:#f8fafc">
      <div style="text-align:center"><img src="${spermNormal}" style="height:80px;object-fit:contain" /><p style="font-size:10px;color:#16a34a;font-weight:600;margin-top:4px">${t('Normal', 'طبيعي')}</p></div>
      <div style="text-align:center"><img src="${spermAbnormal}" style="height:80px;object-fit:contain" /><p style="font-size:10px;color:#dc2626;font-weight:600;margin-top:4px">${t('Abnormal', 'غير طبيعي')}</p></div>
    </div>`;

    // Patient info header for each page
    const patientHeader = `<div class="patient-info">
      <div><span>${t('Patient', 'المريض')}:</span> ${patient.name}</div>
      <div><span>${t('Age/Gender', 'العمر/الجنس')}:</span> ${patient.age} / ${patient.gender}</div>
      <div><span>${t('Date', 'التاريخ')}:</span> ${new Date(visit.visitDate).toLocaleDateString()}</div>
      <div><span>${t('Doctor', 'الطبيب')}:</span> ${visit.referringDoctor || '-'}</div>
      ${visit.visitCode ? `<div><span>${t('Visit Code', 'رمز الزيارة')}:</span> <span style="font-family:monospace;font-weight:800;letter-spacing:1px;direction:ltr">${visit.visitCode}</span></div>` : ''}
    </div>`;

    return `<html><head><title>Lab Report - ${patient.name}</title>
    <link href="${fontUrl}" rel="stylesheet">
    <style>
      body{font-family:${bodyFont};font-weight:${bodyWeight};font-size:${bodySize};max-width:750px;margin:0 auto;padding:20px;color:#1a1a1a;direction:${dir}}
      .header{display:flex;align-items:center;gap:20px;border-bottom:4px solid ${headerBorder};padding-bottom:18px;margin-bottom:18px;direction:${dir};flex-direction:${headerDirection};justify-content:${headerAlign}}
      .header-logo{flex-shrink:0}
      .header-logo img{height:${logoHeight}px;width:auto;border-radius:8px;${isBW ? '' : 'box-shadow:0 2px 8px rgba(0,0,0,0.1)'}}
      .header-info{flex:1;text-align:${logoPos === 'center' ? 'center' : isRTL ? 'right' : 'left'}}
      .header-info h1{color:${primaryColor};margin:0 0 4px 0;font-size:${labNameFontSize}px;font-weight:800;letter-spacing:-0.5px;font-family:${bodyFont}}
      .header-info .sub{font-size:12px;color:#555;margin:0;line-height:1.6}
      .patient-info{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-bottom:20px;font-size:${bodySize};background:${isBW ? '#f5f5f5' : '#f0f4ff'};padding:12px;border-radius:8px}
      .patient-info span{font-weight:700;color:${primaryColor}}
      table{width:100%;border-collapse:collapse;margin-bottom:8px;font-size:${bodySize}}
      th{background:${primaryColor};color:white;padding:10px 8px;text-align:${isRTL ? 'right' : 'left'};font-weight:600}
      td{padding:7px 8px;border-bottom:1px solid #e5e7eb;text-align:${isRTL ? 'right' : 'left'}}
      .profile-header{background:${profileBg};font-weight:800;padding:10px 8px;font-size:calc(${bodySize} + 2px);color:${profileColor};border-top:3px solid ${isBW ? '#000' : (colorScheme?.profileTitle || '#3b82f6')}}
      .separator{height:4px;background:${isBW ? '#000' : `linear-gradient(90deg,${colorScheme?.header || '#3b82f6'},${colorScheme?.header || '#60a5fa'},transparent)`};margin:12px 0;border-radius:2px}
      .high{color:${isBW ? '#000' : '#dc2626'};font-weight:bold}.low{color:${isBW ? '#000' : '#2563eb'};font-weight:bold}.normal{color:${isBW ? '#000' : '#16a34a'}}
      .profile-group{page-break-inside:avoid;break-inside:avoid}
      .signature{margin-top:40px;text-align:${doctorPos};${doctorPos === 'center' ? '' : doctorPos === 'left' ? 'padding-right:40px' : 'padding-left:40px'}}
      .footer{text-align:center;margin-top:20px;font-size:11px;color:${colorScheme?.footer || '#666'};border-top:2px solid ${colorScheme?.footer || '#e5e7eb'};padding-top:10px}
      @media print{body{margin:0;padding:10px}.profile-group{page-break-inside:avoid;break-inside:avoid}@page{size:A4;margin:10mm}}
    </style></head><body>
    <div class="header">
      ${settings.labLogo ? `<div class="header-logo"><img src="${settings.labLogo}" /></div>` : ''}
      <div class="header-info">
        <h1>${settings.labName}</h1>
        <p class="sub">${settings.labAddress || ''}</p>
        ${settings.labPhone ? `<p class="sub">📞 ${settings.labPhone}</p>` : ''}
      </div>
    </div>
    ${patientHeader}
    ${Object.entries(groupedTests).map(([catId, catTests], idx) => {
      const profileTest = catTests.find(t => tests.find(tt => tt.id === t.testId)?.isProfile);
      const headerName = profileTest?.testName || catId;
      const isCBCGroup = headerName.toLowerCase().includes('cbc') || headerName.toLowerCase().includes('complete blood');
      const isSemenGroup = catId === 'cat-11';
      return `${idx > 0 ? '<div class="separator"></div>' : ''}
      <div class="profile-group">
      <table>
        <tr><td colspan="5" class="profile-header">${headerName}</td></tr>
        <tr><th>${t('Test', 'الفحص')}</th><th>${t('Result', 'النتيجة')}</th><th>${t('Unit', 'الوحدة')}</th><th>${t('Normal Range', 'المعدل الطبيعي')}</th><th>${t('Flag', 'العلامة')}</th></tr>
        ${catTests.filter(t => !tests.find(tt => tt.id === t.testId)?.isProfile).map(t => {
          const flagClass = t.flag === 'high' ? 'high' : t.flag === 'low' ? 'low' : 'normal';
          const flagText = t.flag === 'high' ? 'H' : t.flag === 'low' ? 'L' : t.flag === 'normal' ? 'N' : '';
          return `<tr><td>${t.testName}</td><td class="${flagClass}">${t.result || '-'}</td><td>${t.unit || ''}</td><td>${t.normalRange || ''}</td><td class="${flagClass}" style="font-weight:bold;font-size:${parseInt(bodySize)+2}px">${flagText}</td></tr>
          ${t.comment ? `<tr><td colspan="5" style="font-style:italic;color:#666;padding-${isRTL ? 'right' : 'left'}:20px;font-size:12px">💬 ${t.comment}</td></tr>` : ''}
          ${csHTML(t.id)}`;
        }).join('')}
      </table>
      ${isCBCGroup && printHistogram ? `<div style="display:flex;justify-content:center;gap:12px;margin:12px 0 8px;padding:10px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px">
        <div style="text-align:center;flex:1">${generateHistogramSVG('WBC')}</div>
        <div style="text-align:center;flex:1">${generateHistogramSVG('RBC')}</div>
        <div style="text-align:center;flex:1">${generateHistogramSVG('PLT')}</div>
      </div>` : ''}
      ${isSemenGroup ? semenImgHTML : ''}
      </div>`;
    }).join('')}
    ${historyHTML}
    <div class="signature">
      ${settings.doctorSignature ? `<img src="${settings.doctorSignature}" style="height:50px" /><br/>` : ''}
      <div style="font-weight:bold">${settings.doctorName || ''}</div>
    </div>
    <div class="footer">${settings.labName} - ${t('Laboratory Report', 'تقرير المختبر')} | ${new Date().toLocaleString()}</div>`;
  };

  const handlePrintReport = () => {
    if (!visit) return;
    const allDone = visit.tests.every(t => {
      const testDef = tests.find(tt => tt.id === t.testId);
      if (testDef?.isProfile) return true;
      return t.result || editedResults[t.id];
    });
    if (allDone && visit.status !== 'completed') {
      const updatedTests = visit.tests.map(t => ({
        ...t,
        result: editedResults[t.id] || t.result,
        completedAt: t.completedAt || new Date().toISOString(),
      }));
      updateVisit({ ...visit, tests: updatedTests, status: 'completed' });
    }
    const w = window.open('', '_blank', 'width=800,height=1000');
    if (!w) return;
    w.document.write(generateReportHTML() + `<script>setTimeout(()=>window.print(),300)</script></body></html>`);
    w.document.close();
  };

  const handleExportPDF = () => {
    const w = window.open('', '_blank', 'width=800,height=1000');
    if (!w) return;
    w.document.write(generateReportHTML() + `<script>setTimeout(()=>window.print(),300)</script></body></html>`);
    w.document.close();
    toast.success(t('📄 PDF export ready - use Save as PDF in print dialog', '📄 جاهز للتصدير - استخدم حفظ كـ PDF في نافذة الطباعة'));
  };

  const getGroupedVisitTests = () => {
    if (!visit) return [];
    const groups: { catId: string; profileName: string | null; tests: typeof visit.tests }[] = [];
    const seen = new Set<string>();
    visit.tests.forEach(t => {
      const testDef = tests.find(tt => tt.id === t.testId);
      const catId = testDef?.categoryId || 'other';
      if (!seen.has(catId)) {
        seen.add(catId);
        const profileTest = visit.tests.find(vt => { const td = tests.find(tt => tt.id === vt.testId); return td?.categoryId === catId && td?.isProfile; });
        const catTests = visit.tests.filter(vt => { const td = tests.find(tt => tt.id === vt.testId); return td?.categoryId === catId; });
        
        const profileDef = profileTest ? tests.find(tt => tt.id === profileTest.testId) : null;
        if (profileDef?.subTestOrder) {
          const order = profileDef.subTestOrder;
          catTests.sort((a, b) => {
            if (tests.find(tt => tt.id === a.testId)?.isProfile) return -1;
            if (tests.find(tt => tt.id === b.testId)?.isProfile) return 1;
            return (order.indexOf(a.testId) ?? 999) - (order.indexOf(b.testId) ?? 999);
          });
        }
        
        groups.push({ catId, profileName: profileTest?.testName || null, tests: catTests });
      }
    });
    return groups;
  };

  const testGroups = getGroupedVisitTests();
  const statusLabel = (s: string) => s === 'completed' ? t('✅ completed', '✅ مكتملة') : s === 'in_progress' ? t('⏳ in progress', '⏳ قيد التنفيذ') : t('pending', 'معلقة');

  const isQualitativeTest = (testId: string) => {
    const def = tests.find(t => t.id === testId);
    return def?.resultOptions && def.resultOptions.length > 0;
  };

  const getResultOptions = (testId: string): string[] => {
    const def = tests.find(t => t.id === testId);
    return def?.resultOptions || [];
  };

  const isAutoCalcField = (testId: string) => {
    return testId === cbcTestIds.mcv || testId === cbcTestIds.mch || testId === cbcTestIds.mchc || testId === cbcTestIds.hbPercent || testId === inrTest?.id;
  };

  const isCultureSensitivityTest = (testId: string) => {
    const def = tests.find(t => t.id === testId);
    return def && (def.name.toLowerCase().includes('culture') || def.name.toLowerCase().includes('sensitivity')) && def.antibiotics && def.antibiotics.length > 0;
  };

  const getAntibiotics = (testId: string) => {
    const def = tests.find(t => t.id === testId);
    return def?.antibiotics || [];
  };

  const addToCsCategory = (rtId: string, category: 'sensitive' | 'moderate' | 'resistant', ab: { abbr: string; fullName: string }) => {
    setCsData(prev => {
      const current = prev[rtId] || { sensitive: [], moderate: [], resistant: [] };
      const exists = current[category].some(a => a.abbr === ab.abbr);
      if (exists) return prev;
      return { ...prev, [rtId]: { ...current, [category]: [...current[category], { ...ab, grade: '' }] } };
    });
  };

  const updateCsGrade = (rtId: string, category: 'sensitive' | 'moderate' | 'resistant', abbr: string, grade: string) => {
    setCsData(prev => {
      const current = prev[rtId] || { sensitive: [], moderate: [], resistant: [] };
      return { ...prev, [rtId]: { ...current, [category]: current[category].map(a => a.abbr === abbr ? { ...a, grade } : a) } };
    });
  };

  const removeCsAntibiotic = (rtId: string, category: 'sensitive' | 'moderate' | 'resistant', abbr: string) => {
    setCsData(prev => {
      const current = prev[rtId] || { sensitive: [], moderate: [], resistant: [] };
      return { ...prev, [rtId]: { ...current, [category]: current[category].filter(a => a.abbr !== abbr) } };
    });
  };

  // Check if a test result is missing (for red highlight)
  const isResultMissing = (rt: RequestedTest) => {
    const testDef = tests.find(tt => tt.id === rt.testId);
    if (testDef?.isProfile) return false;
    const result = editedResults[rt.id] !== undefined ? editedResults[rt.id] : rt.result;
    return !result;
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="page-header">{t('Results History', 'سجل النتائج')}</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input value={search} onChange={e => setSearch(e.target.value)} placeholder={t('Search patient or visit code...', 'بحث عن مريض أو رمز زيارة...')} className="pl-10" />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={showAllDays}
              onChange={(e) => setShowAllDays(e.target.checked)}
              id="showAllDays"
              className="rounded"
            />
            <label htmlFor="showAllDays" className="text-sm text-muted-foreground">
              {t('Show all days (default: today only)', 'عرض كل الأيام (افتراضي: اليوم فقط)')}
            </label>
          </div>
          <div className="space-y-2 max-h-[70vh] overflow-auto">
            {filteredVisits.map(v => {
              const allTestsDone = v.tests.every(t => {
                const testDef = tests.find(tt => tt.id === t.testId);
                if (testDef?.isProfile) return true;
                return !!t.result;
              });
              const hasAnyResult = v.tests.some(t => t.result);
              const computedStatus = allTestsDone && hasAnyResult ? 'completed' : hasAnyResult ? 'in_progress' : 'pending';
              return (
                <button key={v.id} onClick={() => { setSelectedVisit(v.id); setEditedResults({}); setEditedComments({}); setDefaultsApplied(null); setCsData({}); setShowHistory(false); setSelectedHistoryVisits([]); }} className={`w-full text-start p-3 rounded-xl border transition-all ${selectedVisit === v.id ? 'border-primary bg-primary/5 shadow-md' : 'border-border bg-card hover:border-primary/20 hover:shadow-sm'}`}>
                  <div className="font-medium text-foreground text-sm">{v.patient?.name}</div>
                  <div className="text-xs text-muted-foreground">{new Date(v.visitDate).toLocaleDateString()} • {v.tests.length} {t('tests', 'فحوصات')}</div>
                  <span className={`inline-flex mt-1 px-2 py-0.5 rounded-full text-xs font-bold ${computedStatus === 'completed' ? 'bg-success/10 text-success' : computedStatus === 'in_progress' ? 'bg-warning/10 text-warning' : 'bg-muted text-muted-foreground'}`}>{statusLabel(computedStatus)}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-2">
          {visit && patient ? (
            <div className="bg-card rounded-xl border border-border p-6">
              <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
                <div>
                  <h2 className="font-heading font-semibold text-foreground">{patient.name}</h2>
                  <p className="text-sm text-muted-foreground">
                    {new Date(visit.visitDate).toLocaleDateString()} | {t('Doctor', 'الطبيب')}: {visit.referringDoctor || '-'}
                    {visit.visitCode && <span className="ml-2 px-2 py-0.5 bg-primary/10 text-primary rounded font-mono font-bold text-xs ltr">{visit.visitCode}</span>}
                  </p>
                  <span className={`inline-flex mt-1 px-2.5 py-1 rounded-full text-xs font-bold ${visit.status === 'completed' ? 'bg-success/15 text-success' : visit.status === 'in_progress' ? 'bg-warning/15 text-warning' : 'bg-muted text-muted-foreground'}`}>
                    {statusLabel(visit.status)}
                  </span>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {patientHistoryVisits.length > 0 && (
                    <Button onClick={() => setShowHistory(!showHistory)} size="sm" variant="outline" className="gap-1">
                      <History className="w-4 h-4" /> {t('History', 'السجل')} ({patientHistoryVisits.length})
                    </Button>
                  )}
                  <Button onClick={handleSaveResults} size="sm" className="gap-1 bg-success hover:bg-success/90 text-success-foreground"><Save className="w-4 h-4" /> {t('Save', 'حفظ')}</Button>
                  <Button onClick={handlePrintReport} size="sm" variant="outline" className="gap-1"><Printer className="w-4 h-4" /> {t('Print', 'طباعة')}</Button>
                  <Button onClick={handleExportPDF} size="sm" className="gap-1 bg-primary hover:bg-primary/90"><FileText className="w-4 h-4" /> {t('Export PDF', 'تصدير PDF')}</Button>
                  <label className="flex items-center gap-2 text-sm cursor-pointer ml-2">
                    <input
                      type="checkbox"
                      checked={printHistogram}
                      onChange={(e) => setPrintHistogram(e.target.checked)}
                      className="rounded border-gray-300"
                    />
                    {t('Print Histogram', 'طباعة الهيستوجرام')}
                  </label>
                </div>
              </div>

              {/* History panel */}
              {showHistory && patientHistoryVisits.length > 0 && (
                <div className="mb-4 p-3 bg-muted/30 rounded-xl border border-border/50">
                  <h3 className="text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                    <History className="w-4 h-4 text-primary" />
                    {t('Previous Results — Select to print with current', 'النتائج السابقة — اختر للطباعة مع الحالية')}
                  </h3>
                  <div className="space-y-1 max-h-40 overflow-auto">
                    {patientHistoryVisits.map(hv => (
                      <label key={hv.id} className="flex items-center gap-2 text-xs p-1.5 rounded hover:bg-muted/50 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedHistoryVisits.includes(hv.id)}
                          onChange={() => setSelectedHistoryVisits(prev => prev.includes(hv.id) ? prev.filter(id => id !== hv.id) : [...prev, hv.id])}
                          className="rounded"
                        />
                        <span className="text-foreground font-medium">{new Date(hv.visitDate).toLocaleDateString()}</span>
                        <span className="text-muted-foreground">— {hv.tests.filter(t => t.result).length} {t('results', 'نتائج')}</span>
                        {selectedHistoryVisits.includes(hv.id) && <Check className="w-3 h-3 text-success ml-auto" />}
                      </label>
                    ))}
                  </div>
                </div>
              )}

              <div className="overflow-x-auto space-y-4">
                {testGroups.map((group, gi) => {
                  const isCBC = group.profileName?.toLowerCase().includes('cbc') || group.profileName?.toLowerCase().includes('complete blood');
                  const isSemen = group.catId === 'cat-11';
                  return (
                  <div key={group.catId}>
                    {gi > 0 && (
                      <div className="flex items-center gap-3 my-4">
                        <div className="flex-1 h-0.5 bg-gradient-to-r from-primary/40 via-primary/20 to-transparent rounded-full" />
                        <div className="w-2 h-2 rounded-full bg-primary/40" />
                        <div className="flex-1 h-0.5 bg-gradient-to-l from-primary/40 via-primary/20 to-transparent rounded-full" />
                      </div>
                    )}
                    {group.profileName && (
                      <div className="bg-primary/10 border border-primary/20 rounded-lg px-4 py-2.5 mb-2">
                        <span className="font-bold text-primary font-heading text-base">{group.profileName}</span>
                      </div>
                    )}
                    {isCBC && (
                      <div className="grid grid-cols-3 gap-3 mb-3 p-3 bg-muted/30 rounded-xl border border-border/50">
                        <div className="text-center"><CBCHistogram type="WBC" width={200} height={100} /></div>
                        <div className="text-center"><CBCHistogram type="RBC" width={200} height={100} /></div>
                        <div className="text-center"><CBCHistogram type="PLT" width={200} height={100} /></div>
                      </div>
                    )}
                    {isSemen && (
                      <div className="grid grid-cols-2 gap-3 mb-3 p-3 bg-muted/30 rounded-lg border border-border/50">
                        <div className="text-center">
                          <img src={spermNormal} alt="Normal Sperm Morphology" className="w-full h-28 object-contain rounded" />
                          <p className="text-xs font-medium text-success mt-1">{t('Normal Morphology', 'التشكل الطبيعي')}</p>
                        </div>
                        <div className="text-center">
                          <img src={spermAbnormal} alt="Abnormal Sperm Morphology" className="w-full h-28 object-contain rounded" />
                          <p className="text-xs font-medium text-destructive mt-1">{t('Abnormal Morphology', 'التشكل غير الطبيعي')}</p>
                        </div>
                      </div>
                    )}
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border bg-muted/50">
                          <th className="text-start p-2 font-medium text-muted-foreground">{t('Test', 'الفحص')}</th>
                          <th className="text-start p-2 font-medium text-muted-foreground">{t('Result', 'النتيجة')}</th>
                          <th className="text-start p-2 font-medium text-muted-foreground">{t('Unit', 'الوحدة')}</th>
                          <th className="text-start p-2 font-medium text-muted-foreground">{t('Range', 'المعدل')}</th>
                          <th className="text-start p-2 font-medium text-muted-foreground">{t('Flag', 'العلامة')}</th>
                          <th className="text-start p-2 font-medium text-muted-foreground">{t('Comment', 'ملاحظة')}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {group.tests.map(rt => {
                          const testDef = tests.find(tt => tt.id === rt.testId);
                          if (testDef?.isProfile) return null;
                          const currentResult = editedResults[rt.id] !== undefined ? editedResults[rt.id] : (rt.result || '');
                          const flag = currentResult ? getFlag(rt.testId, currentResult) : rt.flag;
                          const currentComment = editedComments[rt.id] !== undefined ? editedComments[rt.id] : (rt.comment || '');
                          const qualitative = isQualitativeTest(rt.testId);
                          const options = getResultOptions(rt.testId);
                          const isAutoCalc = isAutoCalcField(rt.testId);
                          const isCS = isCultureSensitivityTest(rt.testId);
                          const antibiotics = getAntibiotics(rt.testId);
                          const missing = isResultMissing(rt);
                          return (
                            <React.Fragment key={rt.id}>
                              <tr className={`border-b border-border/50 hover:bg-muted/20 transition-colors ${isAutoCalc ? 'bg-accent/5' : ''} ${missing ? 'bg-destructive/5 hover:bg-destructive/10' : ''}`}>
                                <td className={`p-2 font-medium ${missing ? 'text-destructive' : 'text-foreground'}`}>
                                  {rt.testName}
                                  {isAutoCalc && <span className="ml-1 text-[10px] text-accent font-normal">⚡auto</span>}
                                  {missing && <span className="ml-1 text-[10px] text-destructive font-normal">⚠</span>}
                                </td>
                                <td className="p-2">
                                  {qualitative && options.length > 0 ? (
                                    <select
                                      ref={el => { resultInputRefs.current[rt.id] = el; }}
                                      value={currentResult}
                                      onChange={e => setEditedResults(r => ({ ...r, [rt.id]: e.target.value }))}
                                      onKeyDown={e => handleKeyDown(e, rt.id)}
                                      className="h-8 text-sm w-32 rounded-md border border-input bg-background px-2"
                                    >
                                      <option value="">{t('Select...', 'اختر...')}</option>
                                      <option value="Nil">Nil</option>
                                      {options.map(opt => (
                                        <option key={opt} value={opt}>{opt}</option>
                                      ))}
                                    </select>
                                  ) : (
                                    <Input
                                      ref={el => { resultInputRefs.current[rt.id] = el; }}
                                      value={currentResult}
                                      onChange={e => setEditedResults(r => ({ ...r, [rt.id]: e.target.value }))}
                                      onKeyDown={e => handleKeyDown(e, rt.id)}
                                      className={`h-8 text-sm w-24 ${isAutoCalc ? 'bg-accent/10 border-accent/30' : ''}`}
                                      placeholder={t('Result', 'النتيجة')}
                                    />
                                  )}
                                </td>
                                <td className="p-2 text-muted-foreground">{rt.unit}</td>
                                <td className="p-2 text-muted-foreground">{rt.normalRange}</td>
                                <td className="p-2">
                                  {flag === 'high' && <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-destructive/15 text-destructive">H</span>}
                                  {flag === 'low' && <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-blue-500/15 text-blue-600">L</span>}
                                  {flag === 'normal' && <span className="text-success font-semibold text-xs">N</span>}
                                </td>
                                <td className="p-2">
                                  <CommentSelector
                                    predefined={testDef?.comments || []}
                                    currentComment={currentComment}
                                    onChange={(val) => setEditedComments(c => ({ ...c, [rt.id]: val }))}
                                    t={t}
                                  />
                                </td>
                              </tr>
                              {/* C&S Antibiotic Tables */}
                              {isCS && (
                                <tr>
                                  <td colSpan={6} className="p-3 bg-muted/10">
                                    <div className="space-y-3">
                                      {/* Custom Antibiotic Input */}
                                      <div className="flex items-center gap-2 flex-wrap p-2 bg-background rounded-lg border border-border">
                                        <span className="text-xs font-bold text-foreground">{t('Add Custom Antibiotic:', 'إضافة مضاد حيوي جديد:')}</span>
                                        <Input
                                          placeholder={t('Abbreviation', 'الاختصار')}
                                          value={customAntibiotic.abbr}
                                          onChange={e => setCustomAntibiotic(prev => ({ ...prev, abbr: e.target.value }))}
                                          className="h-7 text-[11px] w-24"
                                        />
                                        <Input
                                          placeholder={t('Full Name', 'الاسم الكامل')}
                                          value={customAntibiotic.fullName}
                                          onChange={e => setCustomAntibiotic(prev => ({ ...prev, fullName: e.target.value }))}
                                          className="h-7 text-[11px] w-40"
                                        />
                                        {(['sensitive', 'moderate', 'resistant'] as const).map(cat => (
                                          <Button
                                            key={cat}
                                            size="sm"
                                            variant="outline"
                                            className="h-7 text-[11px]"
                                            disabled={!customAntibiotic.abbr.trim() || !customAntibiotic.fullName.trim()}
                                            onClick={() => {
                                              addToCsCategory(rt.id, cat, { abbr: customAntibiotic.abbr.trim(), fullName: customAntibiotic.fullName.trim() });
                                              setCustomAntibiotic({ abbr: '', fullName: '' });
                                            }}
                                          >
                                            + {cat === 'sensitive' ? t('Sensitive', 'حساس') : cat === 'moderate' ? t('Moderate', 'متوسط') : t('Resistant', 'مقاوم')}
                                          </Button>
                                        ))}
                                      </div>
                                      {/* Predefined Antibiotics */}
                                      {antibiotics.length > 0 && (
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <span className="text-xs font-bold text-foreground">{t('Predefined Antibiotics:', 'المضادات المعرّفة:')}</span>
                                        {(['sensitive', 'moderate', 'resistant'] as const).map(cat => (
                                          <select
                                            key={cat}
                                            className="h-7 text-[11px] rounded border border-input bg-background px-1"
                                            onChange={e => {
                                              const ab = antibiotics.find(a => a.abbr === e.target.value);
                                              if (ab) addToCsCategory(rt.id, cat, ab);
                                              e.target.value = '';
                                            }}
                                            value=""
                                          >
                                            <option value="">+ {cat === 'sensitive' ? t('Sensitive', 'حساس') : cat === 'moderate' ? t('Moderate', 'متوسط') : t('Resistant', 'مقاوم')}</option>
                                            {antibiotics.map(ab => (
                                              <option key={ab.abbr} value={ab.abbr}>{ab.abbr} — {ab.fullName}</option>
                                            ))}
                                          </select>
                                        ))}
                                      </div>
                                      )}

                                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                        {(['sensitive', 'moderate', 'resistant'] as const).map(cat => {
                                          const items = csData[rt.id]?.[cat] || [];
                                          const bgColor = cat === 'sensitive' ? 'bg-success/5 border-success/30' : cat === 'moderate' ? 'bg-warning/5 border-warning/30' : 'bg-destructive/5 border-destructive/30';
                                          const titleColor = cat === 'sensitive' ? 'text-success' : cat === 'moderate' ? 'text-warning' : 'text-destructive';
                                          return (
                                            <div key={cat} className={`rounded-lg border-2 p-3 ${bgColor}`}>
                                              <p className={`text-sm font-extrabold ${titleColor} mb-2 pb-1 border-b-2 ${cat === 'sensitive' ? 'border-success/40' : cat === 'moderate' ? 'border-warning/40' : 'border-destructive/40'}`}>
                                                {cat === 'sensitive' ? t('Sensitive', 'حساس') : cat === 'moderate' ? t('Moderate Sensitive', 'حساسية متوسطة') : t('Resistant', 'مقاوم')}
                                              </p>
                                              {items.length === 0 ? (
                                                <p className="text-[10px] text-muted-foreground italic">{t('No antibiotics added', 'لم تتم إضافة مضادات')}</p>
                                              ) : (
                                                <div className="space-y-1.5">
                                                  {items.map(ab => (
                                                    <div key={ab.abbr} className="flex items-center gap-2 text-xs">
                                                      <button onClick={() => removeCsAntibiotic(rt.id, cat, ab.abbr)} className="text-destructive hover:text-destructive/80"><X className="w-3 h-3" /></button>
                                                      <span className="font-bold text-foreground min-w-[90px]">{ab.fullName}</span>
                                                      <select
                                                        value={ab.grade}
                                                        onChange={e => updateCsGrade(rt.id, cat, ab.abbr, e.target.value)}
                                                        className="h-6 text-[11px] rounded border border-input bg-background px-1 w-16"
                                                      >
                                                        <option value="">—</option>
                                                        <option value="+">+</option>
                                                        <option value="++">++</option>
                                                        <option value="+++">+++</option>
                                                        <option value="++++">++++</option>
                                                      </select>
                                                    </div>
                                                  ))}
                                                </div>
                                              )}
                                            </div>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  </td>
                                </tr>
                              )}
                            </React.Fragment>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="bg-card rounded-xl border border-border p-8 text-center text-muted-foreground">
              {t('Select a visit to view/enter results', 'اختر زيارة لعرض/إدخال النتائج')}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* Multi-comment selector */
function CommentSelector({ predefined, currentComment, onChange, t }: { predefined: string[]; currentComment: string; onChange: (val: string) => void; t: (en: string, ar: string) => string }) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [customText, setCustomText] = useState('');

  const selected = currentComment ? currentComment.split(' | ').filter(Boolean) : [];

  const toggleComment = (c: string) => {
    const newSelected = selected.includes(c) ? selected.filter(s => s !== c) : [...selected, c];
    onChange(newSelected.join(' | '));
  };

  const addCustom = () => {
    if (customText.trim() && !selected.includes(customText.trim())) {
      onChange([...selected, customText.trim()].join(' | '));
      setCustomText('');
    }
  };

  if (predefined.length === 0) {
    return <Input value={currentComment} onChange={e => onChange(e.target.value)} className="h-8 text-xs w-36" placeholder={t('Comment', 'ملاحظة')} />;
  }

  return (
    <div className="relative">
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="h-8 min-w-[100px] max-w-[200px] rounded border border-input bg-background px-2 text-xs text-start truncate flex items-center gap-1"
      >
        {selected.length > 0 ? (
          <span className="truncate">{selected.length} {t('selected', 'مختار')}</span>
        ) : (
          <span className="text-muted-foreground">-</span>
        )}
        <ChevronDown className="w-3 h-3 shrink-0 text-muted-foreground ms-auto" />
      </button>
      {showDropdown && (
        <div className="absolute z-50 top-9 start-0 bg-card border border-border rounded-lg shadow-lg p-2 min-w-[220px] max-h-[240px] overflow-auto animate-fade-in">
          {predefined.map(c => (
            <label key={c} className="flex items-center gap-2 px-2 py-1.5 hover:bg-muted/50 rounded cursor-pointer text-xs">
              <input type="checkbox" checked={selected.includes(c)} onChange={() => toggleComment(c)} className="rounded" />
              <span className="text-foreground">{c}</span>
            </label>
          ))}
          <div className="border-t border-border mt-1 pt-1">
            <div className="flex gap-1 px-1">
              <Input
                value={customText}
                onChange={e => setCustomText(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addCustom()}
                className="h-6 text-[10px] flex-1"
                placeholder={t('Custom comment...', 'تعليق مخصص...')}
              />
              <button onClick={addCustom} className="text-primary text-xs font-medium px-1">{t('Add', 'إضافة')}</button>
            </div>
          </div>
          {selected.length > 0 && (
            <div className="border-t border-border mt-1 pt-1 px-2">
              <p className="text-[10px] text-muted-foreground mb-1">{t('Selected', 'المختارة')}:</p>
              <div className="flex flex-wrap gap-1">
                {selected.map(s => (
                  <span key={s} className="inline-flex items-center gap-0.5 bg-primary/10 text-primary px-1.5 py-0.5 rounded text-[10px]">
                    {s}
                    <button onClick={() => toggleComment(s)}><X className="w-2.5 h-2.5" /></button>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
