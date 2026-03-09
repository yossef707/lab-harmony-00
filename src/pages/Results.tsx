import React, { useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { useSearchParams } from 'react-router-dom';
import { Search, Save, Printer, ArrowUp, ArrowDown, FileText } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { RequestedTest } from '@/types';

export default function Results() {
  const { visits, patients, tests, updateVisit, settings } = useData();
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
    toast.success('✅ Results saved successfully!');
  };

  const generateReportHTML = () => {
    if (!visit || !patient) return '';

    const groupedTests: Record<string, RequestedTest[]> = {};
    visit.tests.forEach(t => {
      const test = tests.find(tt => tt.id === t.testId);
      const catId = test?.categoryId || 'other';
      if (!groupedTests[catId]) groupedTests[catId] = [];
      groupedTests[catId].push(t);
    });

    return `<html><head><title>Lab Report - ${patient.name}</title>
    <style>
      body{font-family:'Segoe UI',Arial,sans-serif;max-width:750px;margin:0 auto;padding:20px;color:#1a1a1a}
      .header{text-align:center;border-bottom:3px solid #1e40af;padding-bottom:15px;margin-bottom:15px}
      .header h1{color:#1e40af;margin:5px 0;font-size:22px;letter-spacing:0.5px}
      .patient-info{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-bottom:20px;font-size:13px;background:#f0f4ff;padding:12px;border-radius:8px}
      .patient-info span{font-weight:700;color:#1e40af}
      table{width:100%;border-collapse:collapse;margin-bottom:8px;font-size:13px}
      th{background:#1e40af;color:white;padding:10px 8px;text-align:left;font-size:12px;text-transform:uppercase;letter-spacing:0.5px}
      td{padding:7px 8px;border-bottom:1px solid #e5e7eb}
      .profile-header{background:linear-gradient(135deg,#dbeafe,#eff6ff);font-weight:800;padding:10px 8px;font-size:14px;color:#1e40af;border-top:3px solid #3b82f6;border-bottom:1px solid #93c5fd;letter-spacing:0.3px}
      .separator{height:4px;background:linear-gradient(90deg,#3b82f6,#60a5fa,#93c5fd,transparent);margin:12px 0;border-radius:2px}
      .high{color:#dc2626;font-weight:bold}
      .low{color:#dc2626;font-weight:bold}
      .normal{color:#16a34a}
      .arrow{font-size:14px;margin-left:3px}
      .signature{margin-top:40px;text-align:right;padding-right:40px}
      .footer{text-align:center;margin-top:20px;font-size:11px;color:#666;border-top:2px solid #e5e7eb;padding-top:10px}
      @media print{body{margin:0;padding:10px}}
    </style></head><body>
    <div class="header">
      ${settings.labLogo ? `<img src="${settings.labLogo}" style="height:55px;margin-bottom:5px" />` : ''}
      <h1>${settings.labName}</h1>
      <div style="font-size:12px;color:#666">${settings.labAddress || ''} ${settings.labPhone ? '| ' + settings.labPhone : ''}</div>
    </div>
    <div class="patient-info">
      <div><span>Patient:</span> ${patient.name}</div>
      <div><span>Age/Gender:</span> ${patient.age} / ${patient.gender}</div>
      <div><span>Date:</span> ${new Date(visit.visitDate).toLocaleDateString()}</div>
      <div><span>Doctor:</span> ${visit.referringDoctor || '-'}</div>
    </div>
    ${Object.entries(groupedTests).map(([catId, catTests], idx) => {
      const profileTest = catTests.find(t => tests.find(tt => tt.id === t.testId)?.isProfile);
      const headerName = profileTest?.testName || catId;
      return `${idx > 0 ? '<div class="separator"></div>' : ''}
      <table>
        <tr><td colspan="5" class="profile-header">${headerName}</td></tr>
        <tr><th>Test</th><th>Result</th><th>Unit</th><th>Normal Range</th><th>Flag</th></tr>
        ${catTests.filter(t => !tests.find(tt => tt.id === t.testId)?.isProfile).map(t => {
          const flagClass = t.flag === 'high' ? 'high' : t.flag === 'low' ? 'low' : 'normal';
          const arrow = t.flag === 'high' ? '<span class="arrow">↑</span>' : t.flag === 'low' ? '<span class="arrow">↓</span>' : '';
          return `<tr>
            <td>${t.testName}</td>
            <td class="${flagClass}">${t.result || '-'} ${arrow}</td>
            <td>${t.unit || ''}</td>
            <td>${t.normalRange || ''}</td>
            <td class="${flagClass}">${t.flag === 'high' ? 'H ↑' : t.flag === 'low' ? 'L ↓' : t.flag === 'normal' ? 'Normal' : ''}</td>
          </tr>${t.comment ? `<tr><td colspan="5" style="font-style:italic;color:#666;padding-left:20px;font-size:12px">💬 ${t.comment}</td></tr>` : ''}`;
        }).join('')}
      </table>`;
    }).join('')}
    <div class="signature">
      ${settings.doctorSignature ? `<img src="${settings.doctorSignature}" style="height:50px" /><br/>` : ''}
      <div style="font-weight:bold">${settings.doctorName || ''}</div>
    </div>
    <div class="footer">${settings.labName} - Laboratory Report | Generated ${new Date().toLocaleString()}</div>`;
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
    toast.success('📄 PDF export ready - use Save as PDF in print dialog');
  };

  // Group tests by category for display with separators
  const getGroupedVisitTests = () => {
    if (!visit) return [];
    const groups: { catId: string; profileName: string | null; tests: typeof visit.tests }[] = [];
    const seen = new Set<string>();
    
    visit.tests.forEach(t => {
      const testDef = tests.find(tt => tt.id === t.testId);
      const catId = testDef?.categoryId || 'other';
      if (!seen.has(catId)) {
        seen.add(catId);
        const profileTest = visit.tests.find(vt => {
          const td = tests.find(tt => tt.id === vt.testId);
          return td?.categoryId === catId && td?.isProfile;
        });
        groups.push({
          catId,
          profileName: profileTest?.testName || null,
          tests: visit.tests.filter(vt => {
            const td = tests.find(tt => tt.id === vt.testId);
            return td?.categoryId === catId;
          }),
        });
      }
    });
    return groups;
  };

  const testGroups = getGroupedVisitTests();

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="page-header">Results History</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Visit list */}
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search patient..." className="pl-10" />
          </div>
          <div className="space-y-2 max-h-[70vh] overflow-auto">
            {filteredVisits.map(v => (
              <button
                key={v.id}
                onClick={() => setSelectedVisit(v.id)}
                className={`w-full text-left p-3 rounded-xl border transition-all ${selectedVisit === v.id ? 'border-primary bg-primary/5 shadow-md' : 'border-border bg-card hover:border-primary/20 hover:shadow-sm'}`}
              >
                <div className="font-medium text-foreground text-sm">{v.patient?.name}</div>
                <div className="text-xs text-muted-foreground">{new Date(v.visitDate).toLocaleDateString()} • {v.tests.length} tests</div>
                <span className={`inline-flex mt-1 px-2 py-0.5 rounded-full text-xs font-semibold ${v.status === 'completed' ? 'bg-success/10 text-success' : v.status === 'in_progress' ? 'bg-warning/10 text-warning' : 'bg-muted text-muted-foreground'}`}>{v.status}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Results entry */}
        <div className="lg:col-span-2">
          {visit && patient ? (
            <div className="bg-card rounded-xl border border-border p-6">
              <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
                <div>
                  <h2 className="font-heading font-semibold text-foreground">{patient.name}</h2>
                  <p className="text-sm text-muted-foreground">{new Date(visit.visitDate).toLocaleDateString()} | Doctor: {visit.referringDoctor || '-'}</p>
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleSaveResults} size="sm" className="gap-1 bg-success hover:bg-success/90 text-success-foreground">
                    <Save className="w-4 h-4" /> Save
                  </Button>
                  <Button onClick={handlePrintReport} size="sm" variant="outline" className="gap-1">
                    <Printer className="w-4 h-4" /> Print
                  </Button>
                  <Button onClick={handleExportPDF} size="sm" className="gap-1 bg-primary hover:bg-primary/90">
                    <FileText className="w-4 h-4" /> Export PDF
                  </Button>
                </div>
              </div>

              <div className="overflow-x-auto space-y-4">
                {testGroups.map((group, gi) => (
                  <div key={group.catId}>
                    {/* Separator between groups */}
                    {gi > 0 && (
                      <div className="flex items-center gap-3 my-4">
                        <div className="flex-1 h-0.5 bg-gradient-to-r from-primary/40 via-primary/20 to-transparent rounded-full" />
                        <div className="w-2 h-2 rounded-full bg-primary/40" />
                        <div className="flex-1 h-0.5 bg-gradient-to-l from-primary/40 via-primary/20 to-transparent rounded-full" />
                      </div>
                    )}

                    {/* Profile/Category Header */}
                    {group.profileName && (
                      <div className="bg-primary/10 border border-primary/20 rounded-lg px-4 py-2.5 mb-2">
                        <span className="font-bold text-primary font-heading text-base">{group.profileName}</span>
                      </div>
                    )}

                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border bg-muted/50">
                          <th className="text-left p-2 font-medium text-muted-foreground">Test</th>
                          <th className="text-left p-2 font-medium text-muted-foreground">Result</th>
                          <th className="text-left p-2 font-medium text-muted-foreground">Unit</th>
                          <th className="text-left p-2 font-medium text-muted-foreground">Range</th>
                          <th className="text-left p-2 font-medium text-muted-foreground">Flag</th>
                          <th className="text-left p-2 font-medium text-muted-foreground">Comment</th>
                        </tr>
                      </thead>
                      <tbody>
                        {group.tests.map(t => {
                          const testDef = tests.find(tt => tt.id === t.testId);
                          const isProfileHeader = testDef?.isProfile;
                          if (isProfileHeader) return null;
                          const currentResult = editedResults[t.id] !== undefined ? editedResults[t.id] : (t.result || '');
                          const flag = currentResult ? getFlag(t.testId, currentResult) : t.flag;
                          const currentComment = editedComments[t.id] !== undefined ? editedComments[t.id] : (t.comment || '');

                          return (
                            <tr key={t.id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                              <td className="p-2 font-medium text-foreground">{t.testName}</td>
                              <td className="p-2">
                                <Input
                                  value={currentResult}
                                  onChange={e => setEditedResults(r => ({ ...r, [t.id]: e.target.value }))}
                                  className="h-8 text-sm w-24"
                                  placeholder="Result"
                                />
                              </td>
                              <td className="p-2 text-muted-foreground">{t.unit}</td>
                              <td className="p-2 text-muted-foreground">{t.normalRange}</td>
                              <td className="p-2">
                                {flag === 'high' && <span className="flex items-center gap-1 text-destructive font-bold"><ArrowUp className="w-4 h-4" /> H</span>}
                                {flag === 'low' && <span className="flex items-center gap-1 text-destructive font-bold"><ArrowDown className="w-4 h-4" /> L</span>}
                                {flag === 'normal' && <span className="text-success font-semibold">✓ N</span>}
                              </td>
                              <td className="p-2">
                                {testDef?.comments && testDef.comments.length > 0 ? (
                                  <select
                                    value={currentComment}
                                    onChange={e => setEditedComments(c => ({ ...c, [t.id]: e.target.value }))}
                                    className="h-8 rounded border border-input bg-background px-2 text-xs"
                                  >
                                    <option value="">-</option>
                                    {testDef.comments.map(c => <option key={c} value={c}>{c}</option>)}
                                  </select>
                                ) : (
                                  <Input
                                    value={currentComment}
                                    onChange={e => setEditedComments(c => ({ ...c, [t.id]: e.target.value }))}
                                    className="h-8 text-xs w-32"
                                    placeholder="Comment"
                                  />
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-card rounded-xl border border-border p-8 text-center text-muted-foreground">
              Select a visit to view/enter results
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
