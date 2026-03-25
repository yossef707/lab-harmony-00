import React, { useState, useMemo } from 'react';
import { useData } from '@/contexts/DataContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Patient } from '@/types';
import { Plus, Search, Edit2, Trash2, X, Save, CheckCircle, ClipboardList, Eye, Syringe, UserPlus } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function Patients() {
  const { patients, addPatient, updatePatient, deletePatient, visits } = useData();
  const { t, currency, currencyRate } = useTheme();
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [deleteReason, setDeleteReason] = useState('');
  const [editing, setEditing] = useState<Patient | null>(null);
  const [form, setForm] = useState({ name: '', age: '', gender: 'Male' as 'Male' | 'Female', title: '', phone: '', job: '' });
  
  const currSymbol = currency === 'USD' ? '$' : 'SDG';
  const convertPrice = (amount: number) => currency === 'USD' ? (amount / (currencyRate || 1)).toFixed(2) : amount;

  const filtered = patients.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) || p.phone?.includes(search)
  );

  // Duplicate check
  const isDuplicate = useMemo(() => {
    if (!form.name.trim()) return false;
    const name = form.name.trim().toLowerCase();
    return patients.some(p => p.name.toLowerCase() === name && p.id !== editing?.id);
  }, [form.name, patients, editing?.id]);

  const resetForm = () => { setForm({ name: '', age: '', gender: 'Male', title: '', phone: '', job: '' }); setEditing(null); setShowForm(false); };

  const handleSave = () => {
    if (!form.name || !form.age || !form.gender) { toast.error(t('Name, Age, and Gender are required', 'الاسم والعمر والجنس مطلوبة')); return; }
    if (isDuplicate) { toast.error(t('Patient name already exists!', 'اسم المريض موجود بالفعل!')); return; }
    if (editing) { updatePatient({ ...editing, ...form, age: Number(form.age) }); toast.success(t('Patient updated', 'تم تحديث المريض')); }
    else { addPatient({ ...form, age: Number(form.age) }); toast.success(t('Patient registered', 'تم تسجيل المريض')); }
    resetForm();
  };

  const handleEdit = (p: Patient) => {
    setForm({ name: p.name, age: String(p.age), gender: p.gender, title: p.title || '', phone: p.phone || '', job: p.job || '' });
    setEditing(p); setShowForm(true);
  };

  const handleDelete = (id: string) => {
    const patient = patients.find(p => p.id === id);
    if (!patient) return;
    
    const patientVisits = visits.filter(v => v.patientId === id);
    const totalAmount = patientVisits.reduce((sum, v) => sum + v.totalAmount, 0);
    
    if (patientVisits.length > 0) {
      // Show confirmation with income impact
      const confirmMsg = t(
        `Delete "${patient.name}" with ${patientVisits.length} visits (${currSymbol} ${totalAmount} income impact)?`,
        `حذف "${patient.name}" مع ${patientVisits.length} زيارات (تأثير على الدخل ${currSymbol} ${totalAmount})؟`
      );
      if (confirm(confirmMsg)) {
        deletePatient(id, `Deleted patient with ${patientVisits.length} visits`, currentUser?.id, currentUser?.fullName);
        toast.success(t('Patient and associated visits deleted', 'تم حذف المريض والزيارات المرتبطة'));
      }
    } else {
      if (confirm(t('Delete this patient?', 'حذف هذا المريض؟'))) {
        deletePatient(id, 'Patient deleted', currentUser?.id, currentUser?.fullName);
        toast.success(t('Patient deleted', 'تم حذف المريض'));
      }
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="page-header">{t('Patients', 'المرضى')}</h1>
        <Button onClick={() => { resetForm(); setShowForm(true); }} className="gap-2">
          <Plus className="w-4 h-4" /> {t('Register Patient', 'تسجيل مريض')}
        </Button>
      </div>

      {showForm && (
        <div className="bg-card rounded-xl border border-border p-6 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading font-semibold text-lg">{editing ? t('Edit Patient', 'تعديل المريض') : t('New Patient', 'مريض جديد')}</h2>
            <button onClick={resetForm}><X className="w-5 h-5 text-muted-foreground" /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium text-foreground">{t('Name', 'الاسم')} *</label>
              <div className="relative">
                <Input
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  placeholder={t('Patient name', 'اسم المريض')}
                  className={isDuplicate ? 'border-destructive pr-8' : form.name.trim() && !isDuplicate ? 'border-success pr-8' : ''}
                />
                {form.name.trim() && !isDuplicate && (
                  <CheckCircle className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-success" />
                )}
                {isDuplicate && (
                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-destructive text-xs font-bold">✗</span>
                )}
              </div>
              {isDuplicate && <p className="text-xs text-destructive mt-1">{t('Name already exists!', 'الاسم موجود بالفعل!')}</p>}
            </div>
            <div><label className="text-sm font-medium text-foreground">{t('Age', 'العمر')} *</label><Input type="number" value={form.age} onChange={e => setForm(f => ({ ...f, age: e.target.value }))} placeholder={t('Age', 'العمر')} /></div>
            <div><label className="text-sm font-medium text-foreground">{t('Gender', 'الجنس')} *</label>
              <select value={form.gender} onChange={e => setForm(f => ({ ...f, gender: e.target.value as 'Male' | 'Female' }))} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm">
                <option value="Male">{t('Male', 'ذكر')}</option>
                <option value="Female">{t('Female', 'أنثى')}</option>
              </select>
            </div>
            <div><label className="text-sm font-medium text-foreground">{t('Title', 'اللقب')}</label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder={t('Mr/Mrs/Dr', 'سيد/سيدة/دكتور')} /></div>
            <div><label className="text-sm font-medium text-foreground">{t('Phone', 'الهاتف')}</label><Input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder={t('Phone number', 'رقم الهاتف')} /></div>
            <div><label className="text-sm font-medium text-foreground">{t('Job', 'الوظيفة')}</label><Input value={form.job} onChange={e => setForm(f => ({ ...f, job: e.target.value }))} placeholder={t('Occupation', 'المهنة')} /></div>
          </div>
          <div className="flex gap-3 mt-4">
            <Button onClick={handleSave} className="gap-2" disabled={isDuplicate}><Save className="w-4 h-4" /> {t('Save', 'حفظ')}</Button>
            <Button variant="outline" onClick={resetForm}>{t('Cancel', 'إلغاء')}</Button>
          </div>
        </div>
      )}

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input value={search} onChange={e => setSearch(e.target.value)} placeholder={t('Search patients...', 'بحث عن مريض...')} className="pl-10" />
      </div>

      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Name', 'الاسم')}</th>
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Age', 'العمر')}</th>
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Gender', 'الجنس')}</th>
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Phone', 'الهاتف')}</th>
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Visits', 'الزيارات')}</th>
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Registered', 'تاريخ التسجيل')}</th>
                <th className="text-end p-3 font-medium text-muted-foreground">{t('Actions', 'إجراءات')}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={7} className="p-8 text-center text-muted-foreground">{t('No patients found', 'لا يوجد مرضى')}</td></tr>
              ) : filtered.map(p => {
                const patientVisits = visits.filter(v => v.patientId === p.id);
                return (
                  <tr key={p.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                    <td className="p-3 font-medium text-foreground">{p.title ? `${p.title} ` : ''}{p.name}</td>
                    <td className="p-3 text-foreground">{p.age}</td>
                    <td className="p-3 text-foreground">{t(p.gender, p.gender === 'Male' ? 'ذكر' : 'أنثى')}</td>
                    <td className="p-3 text-foreground">{p.phone || '-'}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-primary/10 text-primary">{patientVisits.length}</span>
                    </td>
                    <td className="p-3 text-muted-foreground">{new Date(p.createdAt).toLocaleDateString()}</td>
                    <td className="p-3 text-end">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => {
                          navigate('/visits');
                        }} className="p-1.5 rounded-md hover:bg-success/10 text-success" title={t('Add Visit', 'إضافة زيارة')}><UserPlus className="w-4 h-4" /></button>
                        <button onClick={() => {
                          const lastVisit = patientVisits[patientVisits.length - 1];
                          if (lastVisit) navigate(`/results?visitId=${lastVisit.id}`);
                          else toast.info(t('No visits yet', 'لا توجد زيارات'));
                        }} className="p-1.5 rounded-md hover:bg-accent/10 text-accent" title={t('View Results', 'عرض النتائج')}><Eye className="w-4 h-4" /></button>
                        <button onClick={() => handleEdit(p)} className="p-1.5 rounded-md hover:bg-primary/10 text-primary" title={t('Edit', 'تعديل')}><Edit2 className="w-4 h-4" /></button>
                        <button onClick={() => handleDelete(p.id)} className="p-1.5 rounded-md hover:bg-destructive/10 text-destructive" title={t('Delete', 'حذف')}><Trash2 className="w-4 h-4" /></button>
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
