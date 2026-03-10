import React, { useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useSearchParams } from 'react-router-dom';
import { Search, Save, Printer, ArrowUp, ArrowDown, FileText, ChevronDown, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { RequestedTest } from '@/types';
import histogramWBC from '@/assets/histogram-wbc.png';
import histogramRBC from '@/assets/histogram-rbc.png';
import histogramPLT from '@/assets/histogram-plt.png';
import spermNormal from '@/assets/sperm-normal.png';
import spermAbnormal from '@/assets/sperm-abnormal.png';

export default function Results() {
  const { visits, patients, tests, updateVisit, settings } = useData();
  const { t, font, fontWeight, fontSize, language } = useTheme();
  const [searchParams] = useSearchParams();
  const preVisitId = searchParams.get('visitId');
  const [search, setSearch] = useState('');
  const [selectedVisit, setSelectedVisit] = useState<string | null>(preVisitId);
  const [editedResults, setEditedResults] = useState<Record<string, string>>({});
  const [editedComments, setEditedComments] = useState<Record<string, string>>({});

  const visit = visits.find(v => v.id === selectedVisit);
  const patient = patients.find(p => p.id === visit?.patientId);

  const filteredVisits = visits
    .map(v => ({ ...v, patient: patients.find(p => p.id === v.patientId) }))
    .filter(v => v.patient?.name.toLowerCase().includes(search.toLowerCase()))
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

  const handleSaveResults = () => {
    if (!visit) return;
    const updatedTests: RequestedTest[] = visit.tests.map(t => {
      const result = editedResults[t.id] !== undefined ? editedResults[t.id] : t.result;
      const comment = editedComments[t.id] !== undefined ? editedComments[t.id] : t.comment;
      const flag = result ? getFlag(t.testId, result) : t.flag;
      return { ...t, result: result || t.result, flag: flag || t.flag, comment: comment || t.comment, completedAt: result ? new Date().toISOString() : t.completedAt };
    });
    const allDone = updatedTests.every(t => t.result);
    updateVisit({ ...visit, tests: updatedTests, status: allDone ? 'completed' : 'in_progress' });
    setEditedResults({});
    setEditedComments({});
    toast.success(t('✅ Results saved successfully!', '✅ تم حفظ النتائج بنجاح!'));
  };

  const generateReportHTML = () => {
    if (!visit || !patient) return '';
    // font, fontWeight, fontSize, language already from useTheme()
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

    const groupedTests: Record<string, RequestedTest[]> = {};
    visit.tests.forEach(t => {
      const test = tests.find(tt => tt.id === t.testId);
      const catId = test?.categoryId || 'other';
      if (!groupedTests[catId]) groupedTests[catId] = [];
      groupedTests[catId].push(t);
    });

    return `<html><head><title>Lab Report - ${patient.name}</title>
    <link href="${fontUrl}" rel="stylesheet">
    <style>
      body{font-family:${bodyFont};font-weight:${bodyWeight};font-size:${bodySize};max-width:750px;margin:0 auto;padding:20px;color:#1a1a1a;direction:${dir}}
      .header{display:flex;align-items:center;gap:20px;border-bottom:4px solid #1e40af;padding-bottom:18px;margin-bottom:18px;direction:${dir}}
      .header-logo{flex-shrink:0}
      .header-logo img{height:70px;width:auto;border-radius:8px;box-shadow:0 2px 8px rgba(0,0,0,0.1)}
      .header-info{flex:1;${isRTL ? 'text-align:right' : 'text-align:left'}}
      .header-info h1{color:#1e40af;margin:0 0 4px 0;font-size:28px;font-weight:800;letter-spacing:-0.5px;font-family:${bodyFont}}
      .header-info h2{color:#1e40af;margin:0 0 2px 0;font-size:18px;font-weight:700;font-family:${bodyFont}}
      .header-info .sub{font-size:12px;color:#555;margin:0;line-height:1.6}
      .patient-info{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-bottom:20px;font-size:${bodySize};background:#f0f4ff;padding:12px;border-radius:8px}
      .patient-info span{font-weight:700;color:#1e40af}
      table{width:100%;border-collapse:collapse;margin-bottom:8px;font-size:${bodySize}}
      th{background:#1e40af;color:white;padding:10px 8px;text-align:${isRTL ? 'right' : 'left'};font-weight:600}
      td{padding:7px 8px;border-bottom:1px solid #e5e7eb;text-align:${isRTL ? 'right' : 'left'}}
      .profile-header{background:linear-gradient(135deg,#dbeafe,#eff6ff);font-weight:800;padding:10px 8px;font-size:calc(${bodySize} + 2px);color:#1e40af;border-top:3px solid #3b82f6}
      .separator{height:4px;background:linear-gradient(90deg,#3b82f6,#60a5fa,#93c5fd,transparent);margin:12px 0;border-radius:2px}
      .high{color:#dc2626;font-weight:bold}.low{color:#dc2626;font-weight:bold}.normal{color:#16a34a}
      .signature{margin-top:40px;text-align:${isRTL ? 'left' : 'right'};${isRTL ? 'padding-left:40px' : 'padding-right:40px'}}
      .footer{text-align:center;margin-top:20px;font-size:11px;color:#666;border-top:2px solid #e5e7eb;padding-top:10px}
      @media print{body{margin:0;padding:10px}}
    </style></head><body>
    <div class="header">
      ${isRTL ? `<div class="header-info">
        <h1>${settings.labName}</h1>
        
        <p class="sub">${settings.labAddress || ''}</p>
        ${settings.labPhone ? `<p class="sub">📞 ${settings.labPhone}</p>` : ''}
      </div>
      ${settings.labLogo ? `<div class="header-logo"><img src="${settings.labLogo}" /></div>` : ''}` :
      `${settings.labLogo ? `<div class="header-logo"><img src="${settings.labLogo}" /></div>` : ''}
      <div class="header-info">
        <h1>${settings.labName}</h1>
        
        <p class="sub">${settings.labAddress || ''}</p>
        ${settings.labPhone ? `<p class="sub">📞 ${settings.labPhone}</p>` : ''}
      </div>`}
    </div>
    <div class="patient-info">
      <div><span>${t('Patient', 'المريض')}:</span> ${patient.name}</div>
      <div><span>${t('Age/Gender', 'العمر/الجنس')}:</span> ${patient.age} / ${patient.gender}</div>
      <div><span>${t('Date', 'التاريخ')}:</span> ${new Date(visit.visitDate).toLocaleDateString()}</div>
      <div><span>${t('Doctor', 'الطبيب')}:</span> ${visit.referringDoctor || '-'}</div>
    </div>
    ${Object.entries(groupedTests).map(([catId, catTests], idx) => {
      const profileTest = catTests.find(t => tests.find(tt => tt.id === t.testId)?.isProfile);
      const headerName = profileTest?.testName || catId;
      const isCBCGroup = headerName.toLowerCase().includes('cbc') || headerName.toLowerCase().includes('complete blood');
      return `${idx > 0 ? '<div class="separator"></div>' : ''}
      <table>
        <tr><td colspan="5" class="profile-header">${headerName}</td></tr>
        <tr><th>${t('Test', 'الفحص')}</th><th>${t('Result', 'النتيجة')}</th><th>${t('Unit', 'الوحدة')}</th><th>${t('Normal Range', 'المعدل الطبيعي')}</th><th>${t('Flag', 'العلامة')}</th></tr>
        ${catTests.filter(t => !tests.find(tt => tt.id === t.testId)?.isProfile).map(t => {
          const flagClass = t.flag === 'high' ? 'high' : t.flag === 'low' ? 'low' : 'normal';
          const arrow = t.flag === 'high' ? '↑' : t.flag === 'low' ? '↓' : '';
          return `<tr><td>${t.testName}</td><td class="${flagClass}">${t.result || '-'} ${arrow}</td><td>${t.unit || ''}</td><td>${t.normalRange || ''}</td><td class="${flagClass}">${t.flag === 'high' ? 'H ↑' : t.flag === 'low' ? 'L ↓' : t.flag === 'normal' ? 'Normal' : ''}</td></tr>
          ${t.comment ? `<tr><td colspan="5" style="font-style:italic;color:#666;padding-${isRTL ? 'right' : 'left'}:20px;font-size:12px">💬 ${t.comment}</td></tr>` : ''}`;
        }).join('')}
      </table>
      ${isCBCGroup ? `<div style="display:flex;justify-content:center;gap:16px;margin:12px 0 8px;padding:10px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px">
        <div style="text-align:center;flex:1"><img src="${new URL(histogramWBC, window.location.origin).href}" style="width:100%;max-width:180px;height:80px;object-fit:contain" /><div style="font-size:10px;color:#64748b;margin-top:4px;font-weight:600">WBC</div></div>
        <div style="text-align:center;flex:1"><img src="${new URL(histogramRBC, window.location.origin).href}" style="width:100%;max-width:180px;height:80px;object-fit:contain" /><div style="font-size:10px;color:#64748b;margin-top:4px;font-weight:600">RBC</div></div>
        <div style="text-align:center;flex:1"><img src="${new URL(histogramPLT, window.location.origin).href}" style="width:100%;max-width:180px;height:80px;object-fit:contain" /><div style="font-size:10px;color:#64748b;margin-top:4px;font-weight:600">PLT</div></div>
      </div>` : ''}`;
    }).join('')}
    <div class="signature">
      ${settings.doctorSignature ? `<img src="${settings.doctorSignature}" style="height:50px" /><br/>` : ''}
      <div style="font-weight:bold">${settings.doctorName || ''}</div>
    </div>
    <div class="footer">${settings.labName} - ${t('Laboratory Report', 'تقرير المختبر')} | ${new Date().toLocaleString()}</div>`;
  };

  const handlePrintReport = () => {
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
        groups.push({ catId, profileName: profileTest?.testName || null, tests: visit.tests.filter(vt => { const td = tests.find(tt => tt.id === vt.testId); return td?.categoryId === catId; }) });
      }
    });
    return groups;
  };

  const testGroups = getGroupedVisitTests();
  const statusLabel = (s: string) => s === 'completed' ? t('completed', 'مكتملة') : s === 'in_progress' ? t('in progress', 'قيد التنفيذ') : t('pending', 'معلقة');

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="page-header">{t('Results History', 'سجل النتائج')}</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input value={search} onChange={e => setSearch(e.target.value)} placeholder={t('Search patient...', 'بحث عن مريض...')} className="pl-10" />
          </div>
          <div className="space-y-2 max-h-[70vh] overflow-auto">
            {filteredVisits.map(v => (
              <button key={v.id} onClick={() => setSelectedVisit(v.id)} className={`w-full text-start p-3 rounded-xl border transition-all ${selectedVisit === v.id ? 'border-primary bg-primary/5 shadow-md' : 'border-border bg-card hover:border-primary/20 hover:shadow-sm'}`}>
                <div className="font-medium text-foreground text-sm">{v.patient?.name}</div>
                <div className="text-xs text-muted-foreground">{new Date(v.visitDate).toLocaleDateString()} • {v.tests.length} {t('tests', 'فحوصات')}</div>
                <span className={`inline-flex mt-1 px-2 py-0.5 rounded-full text-xs font-semibold ${v.status === 'completed' ? 'bg-success/10 text-success' : v.status === 'in_progress' ? 'bg-warning/10 text-warning' : 'bg-muted text-muted-foreground'}`}>{statusLabel(v.status)}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2">
          {visit && patient ? (
            <div className="bg-card rounded-xl border border-border p-6">
              <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
                <div>
                  <h2 className="font-heading font-semibold text-foreground">{patient.name}</h2>
                  <p className="text-sm text-muted-foreground">{new Date(visit.visitDate).toLocaleDateString()} | {t('Doctor', 'الطبيب')}: {visit.referringDoctor || '-'}</p>
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleSaveResults} size="sm" className="gap-1 bg-success hover:bg-success/90 text-success-foreground"><Save className="w-4 h-4" /> {t('Save', 'حفظ')}</Button>
                  <Button onClick={handlePrintReport} size="sm" variant="outline" className="gap-1"><Printer className="w-4 h-4" /> {t('Print', 'طباعة')}</Button>
                  <Button onClick={handleExportPDF} size="sm" className="gap-1 bg-primary hover:bg-primary/90"><FileText className="w-4 h-4" /> {t('Export PDF', 'تصدير PDF')}</Button>
                </div>
              </div>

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
                      <div className="grid grid-cols-3 gap-3 mb-3 p-3 bg-muted/30 rounded-lg border border-border/50">
                        <div className="text-center">
                          <img src={histogramWBC} alt="WBC Histogram" className="w-full h-24 object-contain rounded" />
                          <p className="text-xs font-medium text-muted-foreground mt-1">WBC Histogram</p>
                        </div>
                        <div className="text-center">
                          <img src={histogramRBC} alt="RBC Histogram" className="w-full h-24 object-contain rounded" />
                          <p className="text-xs font-medium text-muted-foreground mt-1">RBC Histogram</p>
                        </div>
                        <div className="text-center">
                          <img src={histogramPLT} alt="PLT Histogram" className="w-full h-24 object-contain rounded" />
                          <p className="text-xs font-medium text-muted-foreground mt-1">PLT Histogram</p>
                        </div>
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
                          return (
                            <tr key={rt.id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                              <td className="p-2 font-medium text-foreground">{rt.testName}</td>
                              <td className="p-2"><Input value={currentResult} onChange={e => setEditedResults(r => ({ ...r, [rt.id]: e.target.value }))} className="h-8 text-sm w-24" placeholder={t('Result', 'النتيجة')} /></td>
                              <td className="p-2 text-muted-foreground">{rt.unit}</td>
                              <td className="p-2 text-muted-foreground">{rt.normalRange}</td>
                              <td className="p-2">
                                {flag === 'high' && <span className="flex items-center gap-1 text-destructive font-bold"><ArrowUp className="w-4 h-4" /> H</span>}
                                {flag === 'low' && <span className="flex items-center gap-1 text-destructive font-bold"><ArrowDown className="w-4 h-4" /> L</span>}
                                {flag === 'normal' && <span className="text-success font-semibold">✓ N</span>}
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

/* Multi-comment selector: checkboxes for predefined + free text */
function CommentSelector({ predefined, currentComment, onChange, t }: { predefined: string[]; currentComment: string; onChange: (val: string) => void; t: (en: string, ar: string) => string }) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [customText, setCustomText] = useState('');

  // Parse current comment into array (separated by " | ")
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
