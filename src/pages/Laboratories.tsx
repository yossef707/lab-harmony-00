import React, { useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { useTheme } from '@/contexts/ThemeContext';
import { ExternalLab } from '@/types';
import { Plus, Edit2, Trash2, X, Save } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function Laboratories() {
  const { labs, addLab, updateLab, deleteLab } = useData();
  const { t } = useTheme();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<ExternalLab | null>(null);
  const [form, setForm] = useState({ name: '', address: '', phone: '', contactPerson: '' });

  const resetForm = () => { setForm({ name: '', address: '', phone: '', contactPerson: '' }); setEditing(null); setShowForm(false); };

  const handleSave = () => {
    if (!form.name) { toast.error(t('Name required', 'الاسم مطلوب')); return; }
    if (editing) { updateLab({ ...editing, ...form }); toast.success(t('Updated', 'تم التحديث')); }
    else { addLab(form); toast.success(t('Added', 'تمت الإضافة')); }
    resetForm();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="page-header">{t('External Laboratories', 'المختبرات الخارجية')}</h1>
        <Button onClick={() => { resetForm(); setShowForm(true); }} className="gap-2"><Plus className="w-4 h-4" /> {t('Add Lab', 'إضافة مختبر')}</Button>
      </div>

      {showForm && (
        <div className="bg-card rounded-xl border border-border p-6 animate-fade-in">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label className="text-sm font-medium">{t('Lab Name', 'اسم المختبر')} *</label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
            <div><label className="text-sm font-medium">{t('Address', 'العنوان')}</label><Input value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} /></div>
            <div><label className="text-sm font-medium">{t('Phone', 'الهاتف')}</label><Input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} /></div>
            <div><label className="text-sm font-medium">{t('Contact Person', 'شخص الاتصال')}</label><Input value={form.contactPerson} onChange={e => setForm(f => ({ ...f, contactPerson: e.target.value }))} /></div>
          </div>
          <div className="flex gap-3 mt-4">
            <Button onClick={handleSave} className="gap-2"><Save className="w-4 h-4" /> {t('Save', 'حفظ')}</Button>
            <Button variant="outline" onClick={resetForm}>{t('Cancel', 'إلغاء')}</Button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {labs.map(l => (
          <div key={l.id} className="bg-card rounded-xl border border-border p-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-medium text-foreground">{l.name}</h3>
                {l.address && <p className="text-sm text-muted-foreground">{l.address}</p>}
                {l.phone && <p className="text-sm text-muted-foreground">{l.phone}</p>}
                {l.contactPerson && <p className="text-sm text-muted-foreground">{t('Contact', 'اتصال')}: {l.contactPerson}</p>}
              </div>
              <div className="flex gap-1">
                <button onClick={() => { setForm({ name: l.name, address: l.address || '', phone: l.phone || '', contactPerson: l.contactPerson || '' }); setEditing(l); setShowForm(true); }} className="p-1.5 rounded hover:bg-primary/10 text-primary"><Edit2 className="w-4 h-4" /></button>
                <button onClick={() => { deleteLab(l.id); toast.success(t('Deleted', 'تم الحذف')); }} className="p-1.5 rounded hover:bg-destructive/10 text-destructive"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          </div>
        ))}
        {labs.length === 0 && <div className="col-span-full text-center text-muted-foreground py-8">{t('No external labs added yet', 'لم يتم إضافة مختبرات خارجية بعد')}</div>}
      </div>
    </div>
  );
}
