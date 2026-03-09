import React, { useState, useMemo } from 'react';
import { useData } from '@/contexts/DataContext';
import { useTheme } from '@/contexts/ThemeContext';
import { Search, Printer, FileText, Filter, Calendar, Users, FlaskConical, DollarSign } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function Reports() {
  const { visits, patients, tests, categories, settings } = useData();
  const { t, currency, currencyRate } = useTheme();
  const [searchType, setSearchType] = useState<'patient' | 'test' | 'result'>('patient');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const currSymbol = currency === 'USD' ? '$' : 'SDG';
  const convertPrice = (amount: number) => currency === 'USD' ? (amount / (currencyRate || 1)).toFixed(2) : amount;

  const filteredVisits = useMemo(() => {
    let result = [...visits];
    if (dateFrom) result = result.filter(v => v.visitDate >= dateFrom);
    if (dateTo) result = result.filter(v => v.visitDate <= dateTo + 'T23:59:59');
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      if (searchType === 'patient') { const matchIds = patients.filter(p => p.name.toLowerCase().includes(q)).map(p => p.id); result = result.filter(v => matchIds.includes(v.patientId)); }
      else if (searchType === 'test') { result = result.filter(v => v.tests.some(tt => tt.testName.toLowerCase().includes(q))); }
      else if (searchType === 'result') { result = result.filter(v => v.tests.some(tt => tt.result?.toLowerCase().includes(q))); }
    }
    return result.sort((a, b) => new Date(b.visitDate).getTime() - new Date(a.visitDate).getTime());
  }, [visits, patients, searchQuery, searchType, dateFrom, dateTo]);

  const totalTests = filteredVisits.reduce((s, v) => s + v.tests.length, 0);
  const totalRevenue = filteredVisits.reduce((s, v) => s + v.totalAmount, 0);
  const uniquePatients = new Set(filteredVisits.map(v => v.patientId)).size;

  const handlePrintReport = () => {
    const w = window.open('', '_blank', 'width=900,height=700');
    if (!w) return;
    const rows = filteredVisits.flatMap(v => {
      const patient = patients.find(p => p.id === v.patientId);
      return v.tests.map(tt => ({ date: new Date(v.visitDate).toLocaleDateString(), patient: patient?.name || '-', test: tt.testName, result: tt.result || '-', flag: tt.flag || '', unit: tt.unit || '', range: tt.normalRange || '' }));
    });
    w.document.write(`<html><head><title>${t('Search Report', 'تقرير البحث')}</title>
    <style>body{font-family:Arial,sans-serif;max-width:850px;margin:0 auto;padding:20px}
    .header{text-align:center;border-bottom:3px solid #2563eb;padding-bottom:15px;margin-bottom:20px}.header h1{color:#2563eb;font-size:22px}
    .summary{display:flex;gap:30px;margin-bottom:20px;font-size:14px;padding:12px;background:#f0f4ff;border-radius:8px}.summary div{font-weight:600}.summary span{color:#2563eb}
    table{width:100%;border-collapse:collapse;font-size:13px}th{background:#1e40af;color:white;padding:10px 8px;text-align:left}td{padding:8px;border-bottom:1px solid #e5e7eb}
    .high{color:#dc2626;font-weight:bold}.low{color:#dc2626;font-weight:bold}.normal{color:#16a34a}
    .footer{text-align:center;margin-top:25px;font-size:11px;color:#666;border-top:1px solid #ddd;padding-top:10px}
    @media print{body{margin:0;padding:10px}}</style></head><body>
    <div class="header">${settings.labLogo ? `<img src="${settings.labLogo}" style="height:50px;margin-bottom:5px" />` : ''}<h1>${settings.labName} - ${t('Search Report', 'تقرير البحث')}</h1></div>
    <div class="summary"><div>${t('Patients', 'المرضى')}: <span>${uniquePatients}</span></div><div>${t('Tests', 'الفحوصات')}: <span>${totalTests}</span></div><div>${t('Revenue', 'الإيرادات')}: <span>${currSymbol} ${convertPrice(totalRevenue)}</span></div></div>
    <table><tr><th>${t('Date', 'التاريخ')}</th><th>${t('Patient', 'المريض')}</th><th>${t('Test', 'الفحص')}</th><th>${t('Result', 'النتيجة')}</th><th>${t('Unit', 'الوحدة')}</th><th>${t('Range', 'المعدل')}</th><th>${t('Flag', 'العلامة')}</th></tr>
    ${rows.map(r => `<tr><td>${r.date}</td><td>${r.patient}</td><td>${r.test}</td><td class="${r.flag === 'high' ? 'high' : r.flag === 'low' ? 'low' : 'normal'}">${r.result} ${r.flag === 'high' ? '↑' : r.flag === 'low' ? '↓' : ''}</td><td>${r.unit}</td><td>${r.range}</td><td class="${r.flag === 'high' || r.flag === 'low' ? 'high' : 'normal'}">${r.flag === 'high' ? 'H' : r.flag === 'low' ? 'L' : r.flag === 'normal' ? 'N' : ''}</td></tr>`).join('')}
    </table><div class="footer">${settings.labName} - ${new Date().toLocaleString()}</div>
    <script>setTimeout(()=>window.print(),300)</script></body></html>`);
    w.document.close();
  };

  const searchTypes = [
    { value: 'patient' as const, label: t('Patient', 'المريض'), icon: Users },
    { value: 'test' as const, label: t('Test Name', 'اسم الفحص'), icon: FlaskConical },
    { value: 'result' as const, label: t('Result Value', 'قيمة النتيجة'), icon: FileText },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="page-header">{t('Reports', 'التقارير')}</h1>
        <Button onClick={handlePrintReport} className="gap-2 bg-primary hover:bg-primary/90">
          <Printer className="w-4 h-4" /> {t('Print / Export PDF', 'طباعة / تصدير PDF')}
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="stat-card flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center"><Users className="w-5 h-5 text-primary" /></div>
          <div><p className="text-2xl font-bold font-heading text-foreground">{uniquePatients}</p><p className="text-sm text-muted-foreground">{t('Patients', 'المرضى')}</p></div>
        </div>
        <div className="stat-card flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-accent/10 flex items-center justify-center"><FlaskConical className="w-5 h-5 text-accent" /></div>
          <div><p className="text-2xl font-bold font-heading text-foreground">{totalTests}</p><p className="text-sm text-muted-foreground">{t('Tests', 'الفحوصات')}</p></div>
        </div>
        <div className="stat-card flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-warning/10 flex items-center justify-center"><DollarSign className="w-5 h-5 text-warning" /></div>
          <div><p className="text-2xl font-bold font-heading text-foreground">{currSymbol} {convertPrice(totalRevenue)}</p><p className="text-sm text-muted-foreground">{t('Revenue', 'الإيرادات')}</p></div>
        </div>
      </div>

      <div className="bg-card rounded-xl border border-border p-5 space-y-4">
        <div className="flex items-center gap-2 text-foreground font-heading font-semibold"><Filter className="w-5 h-5 text-primary" /> {t('Search & Filter', 'بحث وتصفية')}</div>
        <div className="flex gap-2 flex-wrap">
          {searchTypes.map(st => (
            <button key={st.value} onClick={() => setSearchType(st.value)} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${searchType === st.value ? 'bg-primary text-primary-foreground shadow-md' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}>
              <st.icon className="w-4 h-4" /> {st.label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" /><Input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder={`${t('Search by', 'بحث حسب')} ${searchType}...`} className="pl-10" /></div>
          <div className="relative"><Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" /><Input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="pl-10" /></div>
          <div className="relative"><Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" /><Input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="pl-10" /></div>
        </div>
      </div>

      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-primary/10 border-b border-border">
                <th className="text-start p-3 font-semibold text-foreground">{t('Date', 'التاريخ')}</th>
                <th className="text-start p-3 font-semibold text-foreground">{t('Patient', 'المريض')}</th>
                <th className="text-start p-3 font-semibold text-foreground">{t('Test', 'الفحص')}</th>
                <th className="text-start p-3 font-semibold text-foreground">{t('Result', 'النتيجة')}</th>
                <th className="text-start p-3 font-semibold text-foreground">{t('Unit', 'الوحدة')}</th>
                <th className="text-start p-3 font-semibold text-foreground">{t('Range', 'المعدل')}</th>
                <th className="text-start p-3 font-semibold text-foreground">{t('Status', 'الحالة')}</th>
              </tr>
            </thead>
            <tbody>
              {filteredVisits.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-12 text-muted-foreground">{t('No results found', 'لا توجد نتائج')}</td></tr>
              ) : filteredVisits.flatMap((v, vi) => {
                const patient = patients.find(p => p.id === v.patientId);
                return v.tests.map((tt, ti) => {
                  const testDef = tests.find(ttt => ttt.id === tt.testId);
                  const isProfile = testDef?.isProfile;
                  return (
                    <tr key={`${v.id}-${tt.id}`} className={`border-b transition-colors hover:bg-muted/30 ${isProfile ? 'bg-primary/5' : ''} ${ti === 0 && vi > 0 ? 'border-t-2 border-t-primary/20' : 'border-border/50'}`}>
                      <td className="p-3 text-muted-foreground">{ti === 0 ? new Date(v.visitDate).toLocaleDateString() : ''}</td>
                      <td className="p-3 font-medium text-foreground">{ti === 0 ? patient?.name : ''}</td>
                      <td className={`p-3 ${isProfile ? 'font-bold text-primary' : 'text-foreground'}`}>{tt.testName}</td>
                      <td className={`p-3 font-medium ${tt.flag === 'high' || tt.flag === 'low' ? 'text-destructive' : tt.flag === 'normal' ? 'text-success' : 'text-foreground'}`}>{tt.result || '-'}{tt.flag === 'high' && ' ↑'}{tt.flag === 'low' && ' ↓'}</td>
                      <td className="p-3 text-muted-foreground">{tt.unit}</td>
                      <td className="p-3 text-muted-foreground">{tt.normalRange}</td>
                      <td className="p-3">
                        {tt.flag === 'high' && <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-destructive/10 text-destructive">{t('High', 'مرتفع')}</span>}
                        {tt.flag === 'low' && <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-destructive/10 text-destructive">{t('Low', 'منخفض')}</span>}
                        {tt.flag === 'normal' && <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-success/10 text-success">{t('Normal', 'طبيعي')}</span>}
                        {!tt.flag && tt.result && <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-muted text-muted-foreground">{t('Done', 'تم')}</span>}
                        {!tt.result && <span className="px-2 py-0.5 rounded-full text-xs bg-warning/10 text-warning">{t('Pending', 'معلق')}</span>}
                      </td>
                    </tr>
                  );
                });
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
