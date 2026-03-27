import React, { useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Eye, ClipboardList, Sun, Moon, Play, Square, Edit2, X, Save, CreditCard, Banknote, Trash2, UserPlus, Syringe, AlertTriangle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function Visits() {
  const { patients, visits, addVisit, updateVisit, deleteVisit, doctors, currentShift, startShift, endShift, tests } = useData();
  const { t, currency, currencyRate } = useTheme();
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState('');
  const [doctor, setDoctor] = useState('');
  const [editingVisitId, setEditingVisitId] = useState<string | null>(null);
  const [editShiftType, setEditShiftType] = useState<'morning' | 'evening'>('morning');
  const [editPayment, setEditPayment] = useState<'cash' | 'bank'>('cash');
  const [editDiscount, setEditDiscount] = useState('');
  const [editReason, setEditReason] = useState('');
  const [deletingVisitId, setDeletingVisitId] = useState<string | null>(null);
  const [deleteReason, setDeleteReason] = useState('');

  const currSymbol = currency === 'USD' ? '$' : 'SDG';
  const convertPrice = (amount: number) => currency === 'USD' ? (amount / (currencyRate || 1)).toFixed(2) : amount;

  const filtered = visits
    .map(v => ({ ...v, patient: patients.find(p => p.id === v.patientId) }))
    .filter(v => {
      const searchLower = search.toLowerCase();
      const matchesName = v.patient?.name.toLowerCase().includes(searchLower) || false;
      const matchesCode = v.visitCode?.toLowerCase().includes(searchLower) || false;
      return matchesName || matchesCode;
    })
    .sort((a, b) => new Date(b.visitDate).getTime() - new Date(a.visitDate).getTime());

  const handleNewVisit = () => {
    if (!selectedPatient) { toast.error(t('Please select a patient', 'يرجى اختيار مريض')); return; }
    if (!currentShift) { toast.error(t('Please start a shift first', 'يرجى بدء الوردية أولاً')); return; }
    const visit = addVisit({ patientId: selectedPatient, visitDate: new Date().toISOString(), referringDoctor: doctor, tests: [], totalAmount: 0, paid: false, status: 'pending', shiftType: currentShift.type, createdBy: currentUser?.id, createdByName: currentUser?.fullName, paymentMethod: 'cash' });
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

  const startEditVisit = (v: any) => {
    setEditingVisitId(v.id);
    setEditShiftType(v.shiftType || 'morning');
    setEditPayment(v.paymentMethod || 'cash');
    setEditDiscount(v.discount ? String(v.discount) : '');
    setEditReason('');
  };

  const saveEditVisit = () => {
    if (!editingVisitId) return;
    if (!editReason.trim()) { toast.error(t('Please provide a reason for the change', 'يرجى ذكر سبب التغيير')); return; }
    const visit = visits.find(v => v.id === editingVisitId);
    if (!visit) return;
    const discount = parseFloat(editDiscount) || 0;
    updateVisit({ ...visit, shiftType: editShiftType, paymentMethod: editPayment, discount, editReason: editReason.trim() });
    toast.success(t('Visit updated', 'تم تحديث الزيارة'));
    setEditingVisitId(null);
  };

  // Compute real status based on test results
  const getComputedStatus = (v: typeof visits[0]) => {
    if (v.tests.length === 0) return 'pending';
    const nonProfileTests = v.tests.filter(t => {
      const testDef = tests.find(tt => tt.id === t.testId);
      return !testDef?.isProfile;
    });
    if (nonProfileTests.length === 0) return v.status;
    const allDone = nonProfileTests.every(t => !!t.result);
    const anyDone = nonProfileTests.some(t => !!t.result);
    if (allDone) return 'completed';
    if (anyDone) return 'in_progress';
    return 'pending';
  };

  const statusLabel = (s: string) => {
    if (s === 'completed') return t('✅ completed', '✅ مكتملة');
    if (s === 'in_progress') return t('⏳ in progress', '⏳ قيد التنفيذ');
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

      {editingVisitId && (
        <div className="bg-card rounded-xl border-2 border-primary/30 p-6 animate-fade-in shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading font-semibold text-primary">{t('Edit Visit', 'تعديل الزيارة')}</h2>
            <button onClick={() => setEditingVisitId(null)}><X className="w-5 h-5 text-muted-foreground" /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">{t('Shift Type', 'نوع الوردية')}</label>
              <div className="flex gap-2">
                <button onClick={() => setEditShiftType('morning')} className={`flex-1 px-4 py-2 rounded-lg border text-sm font-medium flex items-center justify-center gap-2 transition-all ${editShiftType === 'morning' ? 'border-warning bg-warning/10 text-warning' : 'border-border text-muted-foreground'}`}>
                  <Sun className="w-4 h-4" /> {t('Morning', 'صباحية')}
                </button>
                <button onClick={() => setEditShiftType('evening')} className={`flex-1 px-4 py-2 rounded-lg border text-sm font-medium flex items-center justify-center gap-2 transition-all ${editShiftType === 'evening' ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'}`}>
                  <Moon className="w-4 h-4" /> {t('Evening', 'مسائية')}
                </button>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">{t('Payment Method', 'طريقة الدفع')}</label>
              <div className="flex gap-2">
                <button onClick={() => setEditPayment('cash')} className={`flex-1 px-4 py-2 rounded-lg border text-sm font-medium flex items-center justify-center gap-2 transition-all ${editPayment === 'cash' ? 'border-success bg-success/10 text-success' : 'border-border text-muted-foreground'}`}>
                  <Banknote className="w-4 h-4" /> {t('Cash', 'نقدي')}
                </button>
                <button onClick={() => setEditPayment('bank')} className={`flex-1 px-4 py-2 rounded-lg border text-sm font-medium flex items-center justify-center gap-2 transition-all ${editPayment === 'bank' ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'}`}>
                  <CreditCard className="w-4 h-4" /> {t('Bank', 'بنكي')}
                </button>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">{t('Discount Amount', 'مبلغ الخصم')}</label>
              <Input type="number" value={editDiscount} onChange={e => setEditDiscount(e.target.value)} placeholder="0" />
            </div>
            <div>
              <label className="text-sm font-medium">{t('Reason for Change', 'سبب التغيير')} *</label>
              <select value={editReason} onChange={e => setEditReason(e.target.value)} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm">
                <option value="">{t('Select reason...', 'اختر السبب...')}</option>
                <option value="Forgot to open shift">{t('Forgot to open shift', 'نسيت فتح الوردية')}</option>
                <option value="Wrong payment method">{t('Wrong payment method', 'طريقة دفع خاطئة')}</option>
                <option value="Patient request">{t('Patient request', 'طلب المريض')}</option>
                <option value="Discount applied">{t('Discount applied', 'تم تطبيق خصم')}</option>
                <option value="Other">{t('Other', 'أخرى')}</option>
              </select>
              {editReason === 'Other' && (
                <Input className="mt-2" onChange={e => setEditReason(e.target.value)} placeholder={t('Enter reason...', 'أدخل السبب...')} />
              )}
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <Button onClick={saveEditVisit} className="gap-2"><Save className="w-4 h-4" /> {t('Save Changes', 'حفظ التغييرات')}</Button>
            <Button variant="outline" onClick={() => setEditingVisitId(null)}>{t('Cancel', 'إلغاء')}</Button>
          </div>
        </div>
      )}

      {/* Delete Visit Confirmation Modal */}
      {deletingVisitId && (
        <div className="bg-card rounded-xl border-2 border-destructive/30 p-6 animate-fade-in shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading font-semibold text-destructive flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" /> {t('Delete Visit', 'حذف الزيارة')}
            </h2>
            <button onClick={() => setDeletingVisitId(null)}><X className="w-5 h-5 text-muted-foreground" /></button>
          </div>
          <p className="text-sm text-muted-foreground mb-4">
            {t('Are you sure you want to delete this visit? This action cannot be undone.', 'هل أنت متأكد من حذف هذه الزيارة؟ لا يمكن التراجع عن هذا الإجراء.')}
          </p>
          <div className="mb-4">
            <label className="text-sm font-medium mb-2 block">{t('Reason for Deletion', 'سبب الحذف')} *</label>
            <select 
              value={deleteReason} 
              onChange={e => setDeleteReason(e.target.value)} 
              className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="">{t('Select reason...', 'اختر السبب...')}</option>
              <option value="Duplicate entry">{t('Duplicate entry', 'إدخال مكرر')}</option>
              <option value="Patient request">{t('Patient request', 'طلب المريض')}</option>
              <option value="Wrong patient">{t('Wrong patient', 'مريض خاطئ')}</option>
              <option value="Cancelled tests">{t('Cancelled tests', 'فحوصات ملغاة')}</option>
              <option value="Other">{t('Other', 'أخرى')}</option>
            </select>
            {deleteReason === 'Other' && (
              <Input 
                className="mt-2" 
                value={deleteReason} 
                onChange={e => setDeleteReason(e.target.value)} 
                placeholder={t('Enter reason...', 'أدخل السبب...')} 
              />
            )}
          </div>
          <div className="flex gap-3">
            <Button 
              variant="destructive" 
              className="gap-2"
              onClick={() => {
                if (!deleteReason) {
                  toast.error(t('Please provide a reason for deletion', 'يرجى ذكر سبب الحذف'));
                  return;
                }
                deleteVisit(deletingVisitId, deleteReason, currentUser?.id, currentUser?.fullName);
                toast.success(t('Visit deleted successfully', 'تم حذف الزيارة بنجاح'));
                setDeletingVisitId(null);
                setDeleteReason('');
              }}
            >
              <Trash2 className="w-4 h-4" /> {t('Delete Visit', 'حذف الزيارة')}
            </Button>
            <Button variant="outline" onClick={() => { setDeletingVisitId(null); setDeleteReason(''); }}>
              {t('Cancel', 'إلغاء')}
            </Button>
          </div>
        </div>
      )}

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input value={search} onChange={e => setSearch(e.target.value)} placeholder={t('Search patient or visit code...', 'بحث عن مريض أو رمز زيارة...')} className="pl-10" />
      </div>

      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="text-start p-3 font-medium text-muted-foreground">#</th>
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Patient', 'المريض')}</th>
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Date', 'التاريخ')}</th>
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Shift', 'الوردية')}</th>
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Payment', 'الدفع')}</th>
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Status', 'الحالة')}</th>
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Total', 'المجموع')}</th>
                <th className="text-end p-3 font-medium text-muted-foreground">{t('Actions', 'إجراءات')}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={8} className="p-8 text-center text-muted-foreground">{t('No visits found', 'لا توجد زيارات')}</td></tr>
              ) : filtered.map(v => {
                const finalTotal = (v.totalAmount || 0) - (v.discount || 0);
                const computedStatus = getComputedStatus(v);
                return (
                <tr key={v.id} className={`border-b border-border/50 hover:bg-muted/30 transition-colors ${computedStatus === 'in_progress' ? 'bg-warning/5' : ''}`}>
                  <td className="p-3">
                    {v.queueNumber ? (
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-sm">{v.queueNumber}</span>
                    ) : '-'}
                  </td>
                  <td className="p-3 font-medium text-foreground">{v.patient?.name || t('Unknown', 'غير معروف')}</td>
                  <td className="p-3 text-foreground">{new Date(v.visitDate).toLocaleDateString()}</td>
                  <td className="p-3">
                    {v.shiftType === 'morning' ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-warning"><Sun className="w-3 h-3" /> {t('AM', 'ص')}</span>
                    ) : v.shiftType === 'evening' ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-primary"><Moon className="w-3 h-3" /> {t('PM', 'م')}</span>
                    ) : '-'}
                  </td>
                  <td className="p-3">
                    {v.paymentMethod === 'bank' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary"><CreditCard className="w-3 h-3" /> {t('Bank', 'بنكي')}</span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-success/10 text-success"><Banknote className="w-3 h-3" /> {t('Cash', 'نقدي')}</span>
                    )}
                  </td>
                  <td className="p-3">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${computedStatus === 'completed' ? 'bg-success/10 text-success' : computedStatus === 'in_progress' ? 'bg-warning/10 text-warning' : 'bg-muted text-muted-foreground'}`}>{statusLabel(computedStatus)}</span>
                  </td>
                  <td className="p-3 font-medium text-foreground">
                    {currSymbol} {convertPrice(finalTotal)}
                    {(v.discount || 0) > 0 && (
                      <span className="block text-[10px] text-destructive">-{currSymbol} {convertPrice(v.discount || 0)}</span>
                    )}
                  </td>
                  <td className="p-3 text-end">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => startEditVisit(v)} className="p-1.5 rounded-md hover:bg-warning/10 text-warning" title={t('Edit visit', 'تعديل الزيارة')}><Edit2 className="w-4 h-4" /></button>
                      <button onClick={() => navigate(`/test-request?visitId=${v.id}`)} className="p-1.5 rounded-md hover:bg-primary/10 text-primary" title={t('Add tests', 'إضافة فحوصات')}><ClipboardList className="w-4 h-4" /></button>
                      <button onClick={() => navigate(`/results?visitId=${v.id}`)} className="p-1.5 rounded-md hover:bg-accent/10 text-accent" title={t('View results', 'عرض النتائج')}><Eye className="w-4 h-4" /></button>
                      <button onClick={() => setDeletingVisitId(v.id)} className="p-1.5 rounded-md hover:bg-destructive/10 text-destructive" title={t('Delete visit', 'حذف الزيارة')}><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
