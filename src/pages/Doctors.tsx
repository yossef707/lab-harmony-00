import React, { useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { useTheme } from '@/contexts/ThemeContext';
import { Doctor } from '@/types';
import { Plus, Edit2, Trash2, X, Save, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function Doctors() {
  const { doctors, addDoctor, updateDoctor, deleteDoctor } = useData();
  const { t } = useTheme();
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Doctor | null>(null);
  const [form, setForm] = useState({ name: '', specialty: '', phone: '', hospital: '' });

  const filtered = doctors.filter(d => d.name.toLowerCase().includes(search.toLowerCase()));
  const resetForm = () => { setForm({ name: '', specialty: '', phone: '', hospital: '' }); setEditing(null); setShowForm(false); };

  const handleSave = () => {
    if (!form.name) { toast.error(t('Name is required', 'الاسم مطلوب')); return; }
    if (editing) { updateDoctor({ ...editing, ...form }); toast.success(t('Updated', 'تم التحديث')); }
    else { addDoctor(form); toast.success(t('Added', 'تمت الإضافة')); }
    resetForm();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="page-header">{t('Doctors', 'الأطباء')}</h1>
        <Button onClick={() => { resetForm(); setShowForm(true); }} className="gap-2"><Plus className="w-4 h-4" /> {t('Add Doctor', 'إضافة طبيب')}</Button>
      </div>

      {showForm && (
        <div className="bg-card rounded-xl border border-border p-6 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading font-semibold">{editing ? t('Edit Doctor', 'تعديل الطبيب') : t('New Doctor', 'طبيب جديد')}</h2>
            <button onClick={resetForm}><X className="w-5 h-5 text-muted-foreground" /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label className="text-sm font-medium">{t('Name', 'الاسم')} *</label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
            <div><label className="text-sm font-medium">{t('Specialty', 'التخصص')}</label><Input value={form.specialty} onChange={e => setForm(f => ({ ...f, specialty: e.target.value }))} /></div>
            <div><label className="text-sm font-medium">{t('Phone', 'الهاتف')}</label><Input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} /></div>
            <div><label className="text-sm font-medium">{t('Hospital', 'المستشفى')}</label><Input value={form.hospital} onChange={e => setForm(f => ({ ...f, hospital: e.target.value }))} /></div>
          </div>
          <div className="flex gap-3 mt-4">
            <Button onClick={handleSave} className="gap-2"><Save className="w-4 h-4" /> {t('Save', 'حفظ')}</Button>
            <Button variant="outline" onClick={resetForm}>{t('Cancel', 'إلغاء')}</Button>
          </div>
        </div>
      )}

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input value={search} onChange={e => setSearch(e.target.value)} placeholder={t('Search doctors...', 'بحث عن طبيب...')} className="pl-10" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(d => (
          <div key={d.id} className="bg-card rounded-xl border border-border p-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-medium text-foreground">{d.name}</h3>
                <p className="text-sm text-muted-foreground">{d.specialty || t('General', 'عام')}</p>
                {d.phone && <p className="text-sm text-muted-foreground mt-1">{d.phone}</p>}
                {d.hospital && <p className="text-sm text-muted-foreground">{d.hospital}</p>}
              </div>
              <div className="flex gap-1">
                <button onClick={() => { setForm({ name: d.name, specialty: d.specialty || '', phone: d.phone || '', hospital: d.hospital || '' }); setEditing(d); setShowForm(true); }} className="p-1.5 rounded hover:bg-primary/10 text-primary"><Edit2 className="w-4 h-4" /></button>
                <button onClick={() => { deleteDoctor(d.id); toast.success(t('Deleted', 'تم الحذف')); }} className="p-1.5 rounded hover:bg-destructive/10 text-destructive"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <div className="col-span-full text-center text-muted-foreground py-8">{t('No doctors found', 'لا يوجد أطباء')}</div>}
      </div>
    </div>
  );
}
