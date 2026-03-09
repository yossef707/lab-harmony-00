import React, { useState, useMemo } from 'react';
import { useData } from '@/contexts/DataContext';
import { Search, Printer, FileText, Filter, Calendar, Users, FlaskConical, DollarSign } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function Reports() {
  const { visits, patients, tests, categories, settings } = useData();
  const [searchType, setSearchType] = useState<'patient' | 'test' | 'result'>('patient');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const filteredVisits = useMemo(() => {
    let result = [...visits];

    // Date filter
    if (dateFrom) result = result.filter(v => v.visitDate >= dateFrom);
    if (dateTo) result = result.filter(v => v.visitDate <= dateTo + 'T23:59:59');

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      if (searchType === 'patient') {
        const matchIds = patients.filter(p => p.name.toLowerCase().includes(q)).map(p => p.id);
        result = result.filter(v => matchIds.includes(v.patientId));
      } else if (searchType === 'test') {
        result = result.filter(v => v.tests.some(t => t.testName.toLowerCase().includes(q)));
      } else if (searchType === 'result') {
        result = result.filter(v => v.tests.some(t => t.result?.toLowerCase().includes(q)));
      }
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
      return v.tests.map(t => ({
        date: new Date(v.visitDate).toLocaleDateString(),
        patient: patient?.name || '-',
        test: t.testName,
        result: t.result || '-',
        flag: t.flag || '',
        unit: t.unit || '',
        range: t.normalRange || '',
      }));
    });

    w.document.write(`<html><head><title>Search Report</title>
    <style>
      body{font-family:Arial,sans-serif;max-width:850px;margin:0 auto;padding:20px;color:#1a1a1a}
      .header{text-align:center;border-bottom:3px solid #2563eb;padding-bottom:15px;margin-bottom:20px}
      .header h1{color:#2563eb;margin:5px 0;font-size:22px}
      .summary{display:flex;gap:30px;margin-bottom:20px;font-size:14px;padding:12px;background:#f0f4ff;border-radius:8px}
      .summary div{font-weight:600}
      .summary span{color:#2563eb}
      table{width:100%;border-collapse:collapse;font-size:13px}
      th{background:#1e40af;color:white;padding:10px 8px;text-align:left}
      td{padding:8px;border-bottom:1px solid #e5e7eb}
      tr:nth-child(even){background:#f8fafc}
      .high{color:#dc2626;font-weight:bold}
      .low{color:#dc2626;font-weight:bold}
      .normal{color:#16a34a}
      .footer{text-align:center;margin-top:25px;font-size:11px;color:#666;border-top:1px solid #ddd;padding-top:10px}
      @media print{body{margin:0;padding:10px}}
    </style></head><body>
    <div class="header">
      ${settings.labLogo ? `<img src="${settings.labLogo}" style="height:50px;margin-bottom:5px" />` : ''}
      <h1>${settings.labName} - Search Report</h1>
      <div style="font-size:12px;color:#666">${dateFrom ? 'From: ' + dateFrom : ''} ${dateTo ? ' To: ' + dateTo : ''} ${!dateFrom && !dateTo ? 'All dates' : ''}</div>
    </div>
    <div class="summary">
      <div>Patients: <span>${uniquePatients}</span></div>
      <div>Tests: <span>${totalTests}</span></div>
      <div>Revenue: <span>$${totalRevenue.toFixed(2)}</span></div>
    </div>
    <table>
      <tr><th>Date</th><th>Patient</th><th>Test</th><th>Result</th><th>Unit</th><th>Range</th><th>Flag</th></tr>
      ${rows.map(r => `<tr>
        <td>${r.date}</td><td>${r.patient}</td><td>${r.test}</td>
        <td class="${r.flag === 'high' ? 'high' : r.flag === 'low' ? 'low' : r.flag === 'normal' ? 'normal' : ''}">${r.result} ${r.flag === 'high' ? '↑' : r.flag === 'low' ? '↓' : ''}</td>
        <td>${r.unit}</td><td>${r.range}</td>
        <td class="${r.flag === 'high' || r.flag === 'low' ? 'high' : 'normal'}">${r.flag === 'high' ? 'H' : r.flag === 'low' ? 'L' : r.flag === 'normal' ? 'N' : ''}</td>
      </tr>`).join('')}
    </table>
    <div class="footer">${settings.labName} - Generated ${new Date().toLocaleString()}</div>
    <script>setTimeout(()=>window.print(),300)</script>
    </body></html>`);
    w.document.close();
  };

  const searchTypes = [
    { value: 'patient' as const, label: 'Patient', icon: Users },
    { value: 'test' as const, label: 'Test Name', icon: FlaskConical },
    { value: 'result' as const, label: 'Result Value', icon: FileText },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="page-header">Reports</h1>
        <Button onClick={handlePrintReport} className="gap-2 bg-primary hover:bg-primary/90">
          <Printer className="w-4 h-4" /> Print / Export PDF
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="stat-card flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center">
            <Users className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="text-2xl font-bold font-heading text-foreground">{uniquePatients}</p>
            <p className="text-sm text-muted-foreground">Patients</p>
          </div>
        </div>
        <div className="stat-card flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-accent/10 flex items-center justify-center">
            <FlaskConical className="w-5 h-5 text-accent" />
          </div>
          <div>
            <p className="text-2xl font-bold font-heading text-foreground">{totalTests}</p>
            <p className="text-sm text-muted-foreground">Tests</p>
          </div>
        </div>
        <div className="stat-card flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-warning/10 flex items-center justify-center">
            <DollarSign className="w-5 h-5 text-warning" />
          </div>
          <div>
            <p className="text-2xl font-bold font-heading text-foreground">${totalRevenue.toFixed(2)}</p>
            <p className="text-sm text-muted-foreground">Revenue</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-card rounded-xl border border-border p-5 space-y-4">
        <div className="flex items-center gap-2 text-foreground font-heading font-semibold">
          <Filter className="w-5 h-5 text-primary" /> Search & Filter
        </div>

        {/* Search type tabs */}
        <div className="flex gap-2 flex-wrap">
          {searchTypes.map(st => (
            <button
              key={st.value}
              onClick={() => setSearchType(st.value)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                searchType === st.value
                  ? 'bg-primary text-primary-foreground shadow-md'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              <st.icon className="w-4 h-4" /> {st.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder={`Search by ${searchType}...`}
              className="pl-10"
            />
          </div>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="pl-10" />
          </div>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="pl-10" />
          </div>
        </div>
      </div>

      {/* Results Table */}
      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-primary/10 border-b border-border">
                <th className="text-left p-3 font-semibold text-foreground">Date</th>
                <th className="text-left p-3 font-semibold text-foreground">Patient</th>
                <th className="text-left p-3 font-semibold text-foreground">Test</th>
                <th className="text-left p-3 font-semibold text-foreground">Result</th>
                <th className="text-left p-3 font-semibold text-foreground">Unit</th>
                <th className="text-left p-3 font-semibold text-foreground">Range</th>
                <th className="text-left p-3 font-semibold text-foreground">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredVisits.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-12 text-muted-foreground">No results found</td></tr>
              ) : (
                filteredVisits.flatMap((v, vi) => {
                  const patient = patients.find(p => p.id === v.patientId);
                  return v.tests.map((t, ti) => {
                    const testDef = tests.find(tt => tt.id === t.testId);
                    const isProfile = testDef?.isProfile;
                    return (
                      <tr
                        key={`${v.id}-${t.id}`}
                        className={`border-b transition-colors hover:bg-muted/30 ${
                          isProfile ? 'bg-primary/5' : ''
                        } ${ti === 0 && vi > 0 ? 'border-t-2 border-t-primary/20' : 'border-border/50'}`}
                      >
                        <td className="p-3 text-muted-foreground">{ti === 0 ? new Date(v.visitDate).toLocaleDateString() : ''}</td>
                        <td className="p-3 font-medium text-foreground">{ti === 0 ? patient?.name : ''}</td>
                        <td className={`p-3 ${isProfile ? 'font-bold text-primary' : 'text-foreground'}`}>{t.testName}</td>
                        <td className={`p-3 font-medium ${
                          t.flag === 'high' || t.flag === 'low' ? 'text-destructive' : t.flag === 'normal' ? 'text-success' : 'text-foreground'
                        }`}>
                          {t.result || '-'}
                          {t.flag === 'high' && ' ↑'}
                          {t.flag === 'low' && ' ↓'}
                        </td>
                        <td className="p-3 text-muted-foreground">{t.unit}</td>
                        <td className="p-3 text-muted-foreground">{t.normalRange}</td>
                        <td className="p-3">
                          {t.flag === 'high' && <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-destructive/10 text-destructive">High</span>}
                          {t.flag === 'low' && <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-destructive/10 text-destructive">Low</span>}
                          {t.flag === 'normal' && <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-success/10 text-success">Normal</span>}
                          {!t.flag && t.result && <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-muted text-muted-foreground">Done</span>}
                          {!t.result && <span className="px-2 py-0.5 rounded-full text-xs bg-warning/10 text-warning">Pending</span>}
                        </td>
                      </tr>
                    );
                  });
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
