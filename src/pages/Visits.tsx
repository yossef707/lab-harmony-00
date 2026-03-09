import React, { useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Eye, ClipboardList, Sun, Moon, Play, Square } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function Visits() {
  const { patients, visits, addVisit, doctors, currentShift, startShift, endShift } = useData();
  const { t, currency, currencyRate } = useTheme();
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState('');
  const [doctor, setDoctor] = useState('');

  const currSymbol = currency === 'USD' ? '$' : 'SDG';
  const convertPrice = (amount: number) => currency === 'USD' ? (amount / (currencyRate || 1)).toFixed(2) : amount;

  const filtered = visits
    .map(v => ({ ...v, patient: patients.find(p => p.id === v.patientId) }))
    .filter(v => v.patient?.name.toLowerCase().includes(search.toLowerCase()) || false)
    .sort((a, b) => new Date(b.visitDate).getTime() - new Date(a.visitDate).getTime());

  const handleNewVisit = () => {
    if (!selectedPatient) { toast.error(t('Please select a patient', 'يرجى اختيار مريض')); return; }
    if (!currentShift) { toast.error(t('Please start a shift first', 'يرجى بدء الوردية أولاً')); return; }
    const visit = addVisit({ patientId: selectedPatient, visitDate: new Date().toISOString(), referringDoctor: doctor, tests: [], totalAmount: 0, paid: false, status: 'pending', createdBy: currentUser?.id, createdByName: currentUser?.fullName });
    toast.success(t('Visit created — Patient #', 'تم إنشاء الزيارة — مريض رقم #') + (visit.queueNumber || ''));
    setShowNew(false); setSelectedPatient(''); setDoctor('');
    navigate(`/test-request?visitId=${visit.id}`);
  };

  const handleStartShift = (type: 'morning' | 'evening') => {
    startShift(type);
    toast.success(t(`${type === 'morning' ? 'Morning' : 'Evening'} shift started`, `تم بدء وردية ${type === 'morning' ? 'الصباح' : 'المساء'}`));
  };

  const handleEndShift = () => {
    endShift();
    toast.success(t('Shift ended', 'تم إنهاء الوردية'));
  };

  const statusLabel = (s: string) => {
    if (s === 'completed') return t('completed', 'مكتملة');
    if (s === 'in_progress') return t('in progress', 'قيد التنفيذ');
    return t('pending', 'معلقة');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="page-header">{t('Visits', 'الزيارات')}</h1>
        <div className="flex items-center gap-2">
          {!currentShift ? (
            <>
              <Button onClick={() => handleStartShift('morning')} variant="outline" className="gap-2 border-warning/50 text-warning hover:bg-warning/10">
                <Sun className="w-4 h-4" /> {t('Morning Shift', 'وردية صباحية')}
              </Button>
              <Button onClick={() => handleStartShift('evening')} variant="outline" className="gap-2 border-primary/50 text-primary hover:bg-primary/10">
                <Moon className="w-4 h-4" /> {t('Evening Shift', 'وردية مسائية')}
              </Button>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-success/10 border border-success/30">
                <Play className="w-3.5 h-3.5 text-success fill-success" />
                <span className="text-sm font-medium text-success">
                  {currentShift.type === 'morning' ? t('Morning', 'صباحية') : t('Evening', 'مسائية')} — {t('Patients', 'المرضى')}: {currentShift.patientCount}
                </span>
              </div>
              <Button onClick={handleEndShift} variant="outline" size="sm" className="gap-1.5 border-destructive/50 text-destructive hover:bg-destructive/10">
                <Square className="w-3.5 h-3.5" /> {t('End Shift', 'إنهاء الوردية')}
              </Button>
            </div>
          )}
          <Button onClick={() => setShowNew(true)} className="gap-2"><Plus className="w-4 h-4" /> {t('New Visit', 'زيارة جديدة')}</Button>
        </div>
      </div>

      {showNew && (
        <div className="bg-card rounded-xl border border-border p-6 animate-fade-in">
          <h2 className="font-heading font-semibold mb-4">{t('Create New Visit', 'إنشاء زيارة جديدة')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-foreground">{t('Patient', 'المريض')} *</label>
              <select value={selectedPatient} onChange={e => setSelectedPatient(e.target.value)} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm">
                <option value="">{t('Select patient...', 'اختر مريض...')}</option>
                {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-foreground">{t('Referring Doctor', 'الطبيب المحول')}</label>
              <select value={doctor} onChange={e => setDoctor(e.target.value)} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm">
                <option value="">{t('Select doctor...', 'اختر طبيب...')}</option>
                {doctors.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
              </select>
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <Button onClick={handleNewVisit}>{t('Create & Add Tests', 'إنشاء وإضافة فحوصات')}</Button>
            <Button variant="outline" onClick={() => setShowNew(false)}>{t('Cancel', 'إلغاء')}</Button>
          </div>
        </div>
      )}

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input value={search} onChange={e => setSearch(e.target.value)} placeholder={t('Search visits...', 'بحث عن زيارة...')} className="pl-10" />
      </div>

      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="text-start p-3 font-medium text-muted-foreground">#</th>
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Patient', 'المريض')}</th>
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Date', 'التاريخ')}</th>
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Doctor', 'الطبيب')}</th>
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Tests', 'الفحوصات')}</th>
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Status', 'الحالة')}</th>
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Total', 'المجموع')}</th>
                <th className="text-end p-3 font-medium text-muted-foreground">{t('Actions', 'إجراءات')}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={8} className="p-8 text-center text-muted-foreground">{t('No visits found', 'لا توجد زيارات')}</td></tr>
              ) : filtered.map(v => (
                <tr key={v.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  <td className="p-3">
                    {v.queueNumber ? (
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-sm">{v.queueNumber}</span>
                    ) : '-'}
                  </td>
                  <td className="p-3 font-medium text-foreground">{v.patient?.name || t('Unknown', 'غير معروف')}</td>
                  <td className="p-3 text-foreground">{new Date(v.visitDate).toLocaleDateString()}</td>
                  <td className="p-3 text-foreground">{v.referringDoctor || '-'}</td>
                  <td className="p-3 text-foreground">{v.tests.length}</td>
                  <td className="p-3">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${v.status === 'completed' ? 'bg-success/10 text-success' : v.status === 'in_progress' ? 'bg-warning/10 text-warning' : 'bg-muted text-muted-foreground'}`}>{statusLabel(v.status)}</span>
                  </td>
                  <td className="p-3 font-medium text-foreground">{currSymbol} {convertPrice(v.totalAmount)}</td>
                  <td className="p-3 text-end">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => navigate(`/test-request?visitId=${v.id}`)} className="p-1.5 rounded-md hover:bg-primary/10 text-primary" title={t('Add tests', 'إضافة فحوصات')}><ClipboardList className="w-4 h-4" /></button>
                      <button onClick={() => navigate(`/results?visitId=${v.id}`)} className="p-1.5 rounded-md hover:bg-accent/10 text-accent" title={t('View results', 'عرض النتائج')}><Eye className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
