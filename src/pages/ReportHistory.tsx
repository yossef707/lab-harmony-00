import React, { useState, useMemo } from 'react';
import { useData } from '@/contexts/DataContext';
import { useTheme } from '@/contexts/ThemeContext';
import { Search, Filter, Printer, Download, Calendar, User, FlaskConical, FileText, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface SearchResult {
  visitId: string;
  visitDate: string;
  patientId: string;
  patientName: string;
  patientAge: number;
  patientGender: string;
  testName: string;
  testResult: string;
  flag?: 'high' | 'low' | 'normal';
  doctor?: string;
}

type ConditionType = 'positive' | 'negative' | 'high' | 'low' | 'abnormal' | 'normal' | 'contains';

export default function ReportHistory() {
  const { visits, patients, tests, settings } = useData();
  const { t, language, currency, currencyRate } = useTheme();
  
  const [searchType, setSearchType] = useState<ConditionType>('contains');
  const [searchValue, setSearchValue] = useState('');
  const [selectedTest, setSelectedTest] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [selectedResults, setSelectedResults] = useState<string[]>([]);
  const [showPreview, setShowPreview] = useState(false);

  // Get all unique test names from visits
  const allTestNames = useMemo(() => {
    const names = new Set<string>();
    visits.forEach(v => {
      v.tests.forEach(t => names.add(t.testName));
    });
    return Array.from(names).sort();
  }, [visits]);

  // Search logic
  const searchResults = useMemo(() => {
    if (!searchValue && !selectedTest && !dateFrom && !dateTo) return [];
    
    const results: SearchResult[] = [];
    
    visits.forEach(visit => {
      const patient = patients.find(p => p.id === visit.patientId);
      if (!patient) return;
      
      // Date filter
      const visitDate = new Date(visit.visitDate);
      if (dateFrom && visitDate < new Date(dateFrom)) return;
      if (dateTo && visitDate > new Date(dateTo + 'T23:59:59')) return;
      
      visit.tests.forEach(test => {
        if (!test.result) return;
        
        // Test name filter
        if (selectedTest && test.testName !== selectedTest) return;
        
        // Condition filter
        const resultLower = test.result.toLowerCase();
        let matches = false;
        
        switch (searchType) {
          case 'positive':
            matches = ['positive', '+', 'pos', 'present'].some(v => resultLower.includes(v));
            break;
          case 'negative':
            matches = ['negative', '-', 'neg', 'nil', 'absent'].some(v => resultLower.includes(v));
            break;
          case 'high':
            matches = test.flag === 'high';
            break;
          case 'low':
            matches = test.flag === 'low';
            break;
          case 'abnormal':
            matches = test.flag === 'high' || test.flag === 'low';
            break;
          case 'normal':
            matches = test.flag === 'normal' || (!test.flag && test.result);
            break;
          case 'contains':
            matches = searchValue ? resultLower.includes(searchValue.toLowerCase()) || 
                      test.testName.toLowerCase().includes(searchValue.toLowerCase()) : true;
            break;
        }
        
        if (matches && (searchType !== 'contains' || searchValue)) {
          results.push({
            visitId: visit.id,
            visitDate: visit.visitDate,
            patientId: patient.id,
            patientName: patient.name,
            patientAge: patient.age,
            patientGender: patient.gender,
            testName: test.testName,
            testResult: test.result || '',
            flag: test.flag,
            doctor: visit.referringDoctor,
          });
        }
      });
    });
    
    return results.sort((a, b) => new Date(b.visitDate).getTime() - new Date(a.visitDate).getTime());
  }, [visits, patients, searchType, searchValue, selectedTest, dateFrom, dateTo]);

  const toggleSelectResult = (visitId: string) => {
    setSelectedResults(prev => 
      prev.includes(visitId) ? prev.filter(id => id !== visitId) : [...prev, visitId]
    );
  };

  const selectAll = () => {
    if (selectedResults.length === searchResults.length) {
      setSelectedResults([]);
    } else {
      setSelectedResults(searchResults.map(r => r.visitId));
    }
  };

  const generatePrintHTML = () => {
    const selectedData = searchResults.filter(r => selectedResults.includes(r.visitId));
    if (selectedData.length === 0) return '';

    const isRTL = language === 'ar';
    const dir = isRTL ? 'rtl' : 'ltr';
    
    return `
<!DOCTYPE html>
<html>
<head>
  <title>${t('Search Results Report', 'تقرير نتائج البحث')}</title>
  <style>
    body { font-family: ${isRTL ? "'Cairo', sans-serif" : "'Inter', sans-serif"}; direction: ${dir}; padding: 20px; max-width: 800px; margin: 0 auto; }
    h1 { color: ${settings.reportColorScheme?.header || '#1e40af'}; border-bottom: 2px solid ${settings.reportColorScheme?.header || '#1e40af'}; padding-bottom: 10px; }
    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
    th { background: ${settings.reportColorScheme?.header || '#1e40af'}; color: white; padding: 10px; text-align: ${isRTL ? 'right' : 'left'}; }
    td { padding: 8px; border-bottom: 1px solid #e5e7eb; }
    .high { color: #dc2626; font-weight: bold; }
    .low { color: #2563eb; font-weight: bold; }
    .normal { color: #16a34a; }
    .header-info { margin-bottom: 20px; }
    .search-criteria { background: #f3f4f6; padding: 10px; border-radius: 8px; margin-bottom: 20px; }
    @media print { body { margin: 0; } }
  </style>
</head>
<body>
  <div class="header-info">
    <h1>${settings.labName || 'Lab Harmony'}</h1>
    <p>${settings.labAddress || ''}</p>
  </div>
  
  <div class="search-criteria">
    <strong>${t('Search Criteria', 'معايير البحث')}:</strong><br>
    ${t('Type', 'النوع')}: ${searchType} |
    ${searchValue ? `${t('Value', 'القيمة')}: ${searchValue}` : ''} |
    ${selectedTest ? `${t('Test', 'الفحص')}: ${selectedTest}` : ''} |
    ${dateFrom || dateTo ? `${t('Date Range', 'نطاق التاريخ')}: ${dateFrom || '...'} - ${dateTo || '...'}` : ''}
  </div>
  
  <h2>${t('Search Results', 'نتائج البحث')} (${selectedData.length})</h2>
  
  <table>
    <thead>
      <tr>
        <th>${t('Date', 'التاريخ')}</th>
        <th>${t('Patient', 'المريض')}</th>
        <th>${t('Age/Gender', 'العمر/الجنس')}</th>
        <th>${t('Test', 'الفحص')}</th>
        <th>${t('Result', 'النتيجة')}</th>
        <th>${t('Doctor', 'الطبيب')}</th>
      </tr>
    </thead>
    <tbody>
      ${selectedData.map(r => `
        <tr>
          <td>${new Date(r.visitDate).toLocaleDateString()}</td>
          <td>${r.patientName}</td>
          <td>${r.patientAge}/${r.patientGender}</td>
          <td>${r.testName}</td>
          <td class="${r.flag || ''}">${r.testResult} ${r.flag === 'high' ? '↑' : r.flag === 'low' ? '↓' : ''}</td>
          <td>${r.doctor || '-'}</td>
        </tr>
      `).join('')}
    </tbody>
  </table>
  
  <script>setTimeout(() => window.print(), 300);</script>
</body>
</html>`;
  };

  const handlePrint = () => {
    if (selectedResults.length === 0) {
      toast.error(t('Please select results to print', 'يرجى اختيار نتائج للطباعة'));
      return;
    }
    const html = generatePrintHTML();
    const w = window.open('', '_blank', 'width=800,height=1000');
    if (w) {
      w.document.write(html);
      w.document.close();
    }
  };

  const handleExportPDF = () => {
    if (selectedResults.length === 0) {
      toast.error(t('Please select results to export', 'يرجى اختيار نتائج للتصدير'));
      return;
    }
    handlePrint();
    toast.success(t('PDF export ready - use Save as PDF in print dialog', 'التصدير جاهز - استخدم حفظ كـ PDF في نافذة الطباعة'));
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
          <FileText className="w-5 h-5 text-primary" />
        </div>
        <h1 className="page-header">{t('Result History Search', 'بحث سجل النتائج')}</h1>
      </div>

      {/* Search Filters */}
      <div className="bg-card rounded-xl border border-border p-6 space-y-4">
        <h3 className="font-semibold text-foreground flex items-center gap-2">
          <Filter className="w-4 h-4" /> {t('Search Criteria', 'معايير البحث')}
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Condition Type */}
          <div>
            <label className="text-sm font-medium mb-1 block">{t('Condition', 'الحالة')}</label>
            <select
              value={searchType}
              onChange={e => setSearchType(e.target.value as ConditionType)}
              className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="contains">{t('Contains', 'يحتوي على')}</option>
              <option value="positive">{t('Positive', 'إيجابي')}</option>
              <option value="negative">{t('Negative', 'سلبي')}</option>
              <option value="high">{t('High Values', 'قيم مرتفعة')}</option>
              <option value="low">{t('Low Values', 'قيم منخفضة')}</option>
              <option value="abnormal">{t('Abnormal', 'غير طبيعي')}</option>
              <option value="normal">{t('Normal', 'طبيعي')}</option>
            </select>
          </div>

          {/* Search Value */}
          <div>
            <label className="text-sm font-medium mb-1 block">{t('Search Value', 'قيمة البحث')}</label>
            <Input
              value={searchValue}
              onChange={e => setSearchValue(e.target.value)}
              placeholder={searchType === 'contains' ? t('e.g., TWBC, Albumin...', 'مثال: TWBC، ألبيومين...') : t('Auto-applied', 'تلقائي')}
              disabled={searchType !== 'contains'}
            />
          </div>

          {/* Test Filter */}
          <div>
            <label className="text-sm font-medium mb-1 block">{t('Specific Test', 'فحص محدد')}</label>
            <select
              value={selectedTest}
              onChange={e => setSelectedTest(e.target.value)}
              className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="">{t('All Tests', 'كل الفحوصات')}</option>
              {allTestNames.map(name => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
          </div>

          {/* Date Range */}
          <div>
            <label className="text-sm font-medium mb-1 block">{t('From Date', 'من تاريخ')}</label>
            <Input
              type="date"
              value={dateFrom}
              onChange={e => setDateFrom(e.target.value)}
            />
          </div>
          
          <div>
            <label className="text-sm font-medium mb-1 block">{t('To Date', 'إلى تاريخ')}</label>
            <Input
              type="date"
              value={dateTo}
              onChange={e => setDateTo(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Results */}
      {searchResults.length > 0 && (
        <>
          <div className="flex items-center justify-between flex-wrap gap-3">
            <p className="text-sm text-muted-foreground">
              {t(`${searchResults.length} results found`, `تم العثور على ${searchResults.length} نتيجة`)}
            </p>
            <div className="flex items-center gap-2">
              <Button onClick={selectAll} variant="outline" size="sm">
                {selectedResults.length === searchResults.length ? t('Deselect All', 'إلغاء الكل') : t('Select All', 'تحديد الكل')}
              </Button>
              <Button onClick={handlePrint} variant="outline" size="sm" className="gap-1">
                <Printer className="w-4 h-4" /> {t('Print Selected', 'طباعة المحدد')}
              </Button>
              <Button onClick={handleExportPDF} size="sm" className="gap-1">
                <Download className="w-4 h-4" /> {t('Export PDF', 'تصدير PDF')}
              </Button>
            </div>
          </div>

          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="p-3 w-10">
                      <input
                        type="checkbox"
                        checked={selectedResults.length === searchResults.length}
                        onChange={selectAll}
                        className="rounded"
                      />
                    </th>
                    <th className="text-start p-3 font-medium text-muted-foreground">{t('Date', 'التاريخ')}</th>
                    <th className="text-start p-3 font-medium text-muted-foreground">{t('Patient', 'المريض')}</th>
                    <th className="text-start p-3 font-medium text-muted-foreground">{t('Test', 'الفحص')}</th>
                    <th className="text-start p-3 font-medium text-muted-foreground">{t('Result', 'النتيجة')}</th>
                    <th className="text-start p-3 font-medium text-muted-foreground">{t('Doctor', 'الطبيب')}</th>
                  </tr>
                </thead>
                <tbody>
                  {searchResults.map((result, idx) => (
                    <tr 
                      key={`${result.visitId}-${idx}`}
                      className={`border-b border-border/50 hover:bg-muted/20 transition-colors cursor-pointer ${selectedResults.includes(result.visitId) ? 'bg-primary/5' : ''}`}
                      onClick={() => toggleSelectResult(result.visitId)}
                    >
                      <td className="p-3">
                        <input
                          type="checkbox"
                          checked={selectedResults.includes(result.visitId)}
                          onChange={() => toggleSelectResult(result.visitId)}
                          className="rounded"
                        />
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          {new Date(result.visitDate).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-muted-foreground" />
                          <div>
                            <p className="font-medium">{result.patientName}</p>
                            <p className="text-xs text-muted-foreground">{result.patientAge}y / {result.patientGender}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <FlaskConical className="w-4 h-4 text-muted-foreground" />
                          {result.testName}
                        </div>
                      </td>
                      <td className="p-3">
                        <span className={`font-medium ${
                          result.flag === 'high' ? 'text-destructive' : 
                          result.flag === 'low' ? 'text-blue-600' : 
                          'text-foreground'
                        }`}>
                          {result.testResult}
                          {result.flag === 'high' && ' ↑'}
                          {result.flag === 'low' && ' ↓'}
                        </span>
                      </td>
                      <td className="p-3 text-muted-foreground">{result.doctor || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {searchResults.length === 0 && (searchValue || selectedTest || dateFrom || dateTo) && (
        <div className="bg-card rounded-xl border border-border p-12 text-center">
          <Search className="w-16 h-16 text-muted-foreground/50 mx-auto mb-4" />
          <p className="text-muted-foreground">{t('No results match your criteria', 'لا توجد نتائج تطابق معاييرك')}</p>
        </div>
      )}

      {searchResults.length === 0 && !searchValue && !selectedTest && !dateFrom && !dateTo && (
        <div className="bg-card rounded-xl border border-border p-12 text-center">
          <FileText className="w-16 h-16 text-muted-foreground/50 mx-auto mb-4" />
          <p className="text-muted-foreground">{t('Enter search criteria to find results', 'أدخل معايير البحث للعثور على النتائج')}</p>
        </div>
      )}
    </div>
  );
}