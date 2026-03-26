import React, { useState, useMemo } from 'react';
import { useData } from '@/contexts/DataContext';
import { useTheme } from '@/contexts/ThemeContext';
import { LabTest, Visit, Patient } from '@/types';
import { Search, Filter, FileText, Calendar, User, TestTube, ChevronDown, ChevronUp, Download } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface FilterResult {
  visit: Visit;
  patient: Patient;
  test: {
    testName: string;
    result: string;
    status?: string;
  };
  date: string;
}

export default function ReportFilter() {
  const { tests, visits, patients } = useData();
  const { t, currency, currencyRate } = useTheme();
  
  const [selectedTestId, setSelectedTestId] = useState<string>('');
  const [resultFilter, setResultFilter] = useState<string>('');
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');
  const [showResults, setShowResults] = useState(false);
  const [expandedResult, setExpandedResult] = useState<string | null>(null);
  
  // Get all tests that can be filtered
  const filterableTests = useMemo(() => {
    const allTests: LabTest[] = [];
    const profileTests = tests.filter(t => t.isProfile);
    
    profileTests.forEach(profile => {
      const subTests = (profile.profileTests || [])
        .map(id => tests.find(t => t.id === id))
        .filter(Boolean) as LabTest[];
      allTests.push(...subTests);
    });
    
    // Also add single tests
    allTests.push(...tests.filter(t => !t.isProfile));
    
    // Remove duplicates by id
    const uniqueTests = Array.from(new Map(allTests.map(t => [t.id, t])).values());
    return uniqueTests.sort((a, b) => a.name.localeCompare(b.name));
  }, [tests]);
  
  // Get unique result values for selected test
  const availableResults = useMemo(() => {
    if (!selectedTestId) return [];
    
    const results = new Set<string>();
    visits.forEach(visit => {
      visit.tests.forEach(vt => {
        const test = tests.find(t => t.id === vt.testId);
        if (test?.isProfile && test.profileTests?.includes(selectedTestId)) {
          // Find the sub-test result
          const subResult = vt.result; // This might need to be adapted based on how sub-results are stored
          if (subResult) results.add(subResult);
        } else if (vt.testId === selectedTestId && vt.result) {
          results.add(vt.result);
        }
      });
    });
    
    return Array.from(results).sort();
  }, [selectedTestId, visits, tests]);
  
  // Perform search
  const searchResults = useMemo((): FilterResult[] => {
    if (!selectedTestId) return [];
    
    const results: FilterResult[] = [];
    
    visits.forEach(visit => {
      const patient = patients.find(p => p.id === visit.patientId);
      if (!patient) return;
      
      // Date filter
      const visitDate = new Date(visit.visitDate).toISOString().split('T')[0];
      if (dateFrom && visitDate < dateFrom) return;
      if (dateTo && visitDate > dateTo) return;
      
      visit.tests.forEach(vt => {
        const test = tests.find(t => t.id === vt.testId);
        
        // Check if this is the test we're looking for
        let isMatch = false;
        let matchedResult = '';
        let matchedTest = '';
        
        if (test?.isProfile && test.profileTests?.includes(selectedTestId)) {
          // Profile test - check sub-tests
          const subTest = tests.find(t => t.id === selectedTestId);
          matchedTest = subTest?.name || '';
          matchedResult = vt.result || '';
          
          // For profiles, we need to check if the result matches
          // This is simplified - may need to be adapted for actual sub-test results
          isMatch = true;
        } else if (vt.testId === selectedTestId) {
          matchedTest = test?.name || '';
          matchedResult = vt.result || '';
          isMatch = true;
        }
        
        if (isMatch && matchedResult) {
          // Apply result filter
          if (resultFilter && !matchedResult.toLowerCase().includes(resultFilter.toLowerCase())) {
            return;
          }
          
          results.push({
            visit,
            patient,
            test: {
              testName: matchedTest,
              result: matchedResult,
              status: vt.flag,
            },
            date: visit.visitDate,
          });
        }
      });
    });
    
    return results;
  }, [selectedTestId, resultFilter, dateFrom, dateTo, visits, patients, tests]);
  
  const handleExport = () => {
    if (searchResults.length === 0) {
      toast.error(t('No results to export', 'لا توجد نتائج للتصدير'));
      return;
    }
    
    const headers = [t('Patient Name', 'اسم المريض'), t('Test', 'الفحص'), t('Result', 'النتيجة'), t('Date', 'التاريخ'), t('Visit Code', 'كود الزيارة')];
    const rows = searchResults.map(r => [
      r.patient.name,
      r.test.testName,
      r.test.result,
      new Date(r.date).toLocaleDateString(),
      r.visit.visitCode || r.visit.id.slice(0, 8),
    ]);
    
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `report-filter-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(t('Exported successfully', 'تم التصدير بنجاح'));
  };
  
  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="page-header">{t('Report Filter', 'تصفية التقارير')}</h1>
      
      <div className="bg-card rounded-xl border border-border p-6">
        <h2 className="font-heading font-semibold mb-4 flex items-center gap-2">
          <Filter className="w-5 h-5 text-primary" />
          {t('Search Criteria', 'معايير البحث')}
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Test Selection */}
          <div>
            <label className="text-sm font-medium">{t('Test Name', 'اسم الفحص')}</label>
            <select
              value={selectedTestId}
              onChange={(e) => {
                setSelectedTestId(e.target.value);
                setShowResults(false);
              }}
              className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="">{t('Select a test...', 'اختر فحص...')}</option>
              {filterableTests.map(test => (
                <option key={test.id} value={test.id}>
                  {test.code ? `${test.code} - ` : ''}{test.name}
                </option>
              ))}
            </select>
          </div>
          
          {/* Result Filter */}
          <div>
            <label className="text-sm font-medium">{t('Result Contains', 'النتيجة تحتوي')}</label>
            <Input
              value={resultFilter}
              onChange={(e) => setResultFilter(e.target.value)}
              placeholder={t('e.g. Positive, Negative', 'مثال: إيجابي، سلبي')}
            />
          </div>
          
          {/* Date From */}
          <div>
            <label className="text-sm font-medium">{t('From Date', 'من تاريخ')}</label>
            <Input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
          </div>
          
          {/* Date To */}
          <div>
            <label className="text-sm font-medium">{t('To Date', 'إلى تاريخ')}</label>
            <Input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
            />
          </div>
        </div>
        
        <div className="flex gap-3 mt-4">
          <Button onClick={() => setShowResults(true)} disabled={!selectedTestId} className="gap-2">
            <Search className="w-4 h-4" />
            {t('Search', 'بحث')}
          </Button>
          <Button variant="outline" onClick={() => {
            setSelectedTestId('');
            setResultFilter('');
            setDateFrom('');
            setDateTo('');
            setShowResults(false);
          }}>
            {t('Clear', 'مسح')}
          </Button>
        </div>
      </div>
      
      {/* Results */}
      {showResults && selectedTestId && (
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="p-4 bg-muted/50 border-b border-border flex items-center justify-between">
            <div>
              <h3 className="font-semibold">{t('Search Results', 'نتائج البحث')}</h3>
              <p className="text-sm text-muted-foreground">
                {t(
                  `Found ${searchResults.length} patient(s) matching criteria`,
                  `تم العثور على ${searchResults.length} مريض يطابق المعايير`
                )}
              </p>
            </div>
            {searchResults.length > 0 && (
              <Button variant="outline" onClick={handleExport} className="gap-2">
                <Download className="w-4 h-4" />
                {t('Export CSV', 'تصدير CSV')}
              </Button>
            )}
          </div>
          
          {searchResults.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              <TestTube className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>{t('No results found matching your criteria', 'لا توجد نتائج تطابق معاييرك')}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30">
                    <th className="text-start p-3 font-medium text-muted-foreground">{t('#', '#')}</th>
                    <th className="text-start p-3 font-medium text-muted-foreground">{t('Patient Name', 'اسم المريض')}</th>
                    <th className="text-start p-3 font-medium text-muted-foreground">{t('Test', 'الفحص')}</th>
                    <th className="text-start p-3 font-medium text-muted-foreground">{t('Result', 'النتيجة')}</th>
                    <th className="text-start p-3 font-medium text-muted-foreground">{t('Date', 'التاريخ')}</th>
                    <th className="text-start p-3 font-medium text-muted-foreground">{t('Reference Code', 'كود المرجع')}</th>
                  </tr>
                </thead>
                <tbody>
                  {searchResults.map((result, index) => (
                    <tr 
                      key={`${result.visit.id}-${index}`}
                      className="border-b border-border/50 hover:bg-muted/30 cursor-pointer"
                      onClick={() => setExpandedResult(expandedResult === `${result.visit.id}-${index}` ? null : `${result.visit.id}-${index}`)}
                    >
                      <td className="p-3 font-mono text-muted-foreground">{index + 1}</td>
                      <td className="p-3 font-medium">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-muted-foreground" />
                          {result.patient.name}
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <TestTube className="w-4 h-4 text-primary" />
                          {result.test.testName}
                        </div>
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          result.test.result.toLowerCase().includes('positive') || result.test.result.toLowerCase().includes('إيجابي')
                            ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                            : result.test.result.toLowerCase().includes('negative') || result.test.result.toLowerCase().includes('سلبي')
                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                            : 'bg-muted'
                        }`}>
                          {result.test.result}
                        </span>
                      </td>
                      <td className="p-3 text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          {new Date(result.date).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="p-3 font-mono text-primary">
                        {result.visit.visitCode || result.visit.id.slice(0, 8)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          
          {/* Summary */}
          {searchResults.length > 0 && (
            <div className="p-4 bg-primary/5 border-t border-border">
              <p className="text-sm">
                <strong className="text-primary text-lg">{searchResults.length}</strong>
                {' '}
                {t('patient(s) found with matching results', 'مريض تم العثور عليهم بنتائج مطابقة')}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}