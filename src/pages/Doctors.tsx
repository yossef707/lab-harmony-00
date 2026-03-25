import React, { useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { useTheme } from '@/contexts/ThemeContext';
import { Doctor } from '@/types';
import { Plus, Edit2, Trash2, X, Save, Search, DollarSign, Percent } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function Doctors() {
  const { doctors, addDoctor, updateDoctor, deleteDoctor, visits } = useData();
  const { t, currency, currencyRate } = useTheme();
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Doctor | null>(null);
  const [form, setForm] = useState({ name: '', specialty: '', phone: '', hospital: '', ticketPrice: 0, commissionPercentage: 0 });

  const currSymbol = currency === 'USD' ? '$' : 'SDG';
  const convertPrice = (amount: number) => currency === 'USD' ? (amount / (currencyRate || 1)).toFixed(2) : amount;

  const filtered = doctors.filter(d => d.name.toLowerCase().includes(search.toLowerCase()));
  const resetForm = () => { setForm({ name: '', specialty: '', phone: '', hospital: '', ticketPrice: 0, commissionPercentage: 0 }); setEditing(null); setShowForm(false); };

  // Calculate commission for each doctor
  const getDoctorStats = (doctorId: string) => {
    const doctor = doctors.find(d => d.id === doctorId);
    if (!doctor) return { totalReferrals: 0, commissionEarned: 0 };
    
    const doctorVisits = visits.filter(v => v.referringDoctor === doctor.name);
    const totalReferrals = doctorVisits.length;
    
    // Calculate commission based on ticket price and percentage
    const ticketPrice = doctor.ticketPrice || 0;
    const commissionPct = doctor.commissionPercentage || 0;
    const commissionEarned = totalReferrals * ticketPrice * (commissionPct / 100);
    
    return { totalReferrals, commissionEarned };
  };

  const handleSave = () => {
    if (!form.name) { toast.error(t('Name is required', 'الاسم مطلوب')); return; }
    if (editing) { updateDoctor({ ...editing, ...form, ticketPrice: Number(form.ticketPrice), commissionPercentage: Number(form.commissionPercentage) }); toast.success(t('Updated', 'تم التحديث')); }
    else { addDoctor({ ...form, ticketPrice: Number(form.ticketPrice), commissionPercentage: Number(form.commissionPercentage) }); toast.success(t('Added', 'تمت الإضافة')); }
    resetForm();
  };

  const handleEdit = (d: Doctor) => {
    setForm({ 
      name: d.name, 
      specialty: d.specialty || '', 
      phone: d.phone || '', 
      hospital: d.hospital || '',
      ticketPrice: d.ticketPrice || 0,
      commissionPercentage: d.commissionPercentage || 0
    }); 
    setEditing(d); 
    setShowForm(true);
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
            <div>
              <label className="text-sm font-medium flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5" /> {t('Ticket Price', 'سعر التذكرة')}
              </label>
              <Input 
                type="number" 
                value={form.ticketPrice} 
                onChange={e => setForm(f => ({ ...f, ticketPrice: Number(e.target.value) }))} 
                placeholder="0.00"
              />
            </div>
            <div>
              <label className="text-sm font-medium flex items-center gap-1">
                <Percent className="w-3.5 h-3.5" /> {t('Commission %', 'نسبة العمولة')}
              </label>
              <Input 
                type="number" 
                value={form.commissionPercentage} 
                onChange={e => setForm(f => ({ ...f, commissionPercentage: Number(e.target.value) }))} 
                placeholder="0"
                min="0"
                max="100"
              />
            </div>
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
        {filtered.map(d => {
          const stats = getDoctorStats(d.id);
          return (
            <div key={d.id} className="bg-card rounded-xl border border-border p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-medium text-foreground">{d.name}</h3>
                  <p className="text-sm text-muted-foreground">{d.specialty || t('General', 'عام')}</p>
                  {d.phone && <p className="text-sm text-muted-foreground mt-1">{d.phone}</p>}
                  {d.hospital && <p className="text-sm text-muted-foreground">{d.hospital}</p>}
                  
                  {/* Ticket Price and Commission Info */}
                  <div className="mt-3 pt-3 border-t border-border/50 space-y-1">
                    {d.ticketPrice !== undefined && d.ticketPrice > 0 && (
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">{t('Ticket Price', 'سعر التذكرة')}:</span>
                        <span className="font-semibold text-foreground">{currSymbol} {convertPrice(d.ticketPrice)}</span>
                      </div>
                    )}
                    {d.commissionPercentage !== undefined && d.commissionPercentage > 0 && (
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">{t('Commission', 'العمولة')}:</span>
                        <span className="font-semibold text-primary">{d.commissionPercentage}%</span>
                      </div>
                    )}
                    {stats.totalReferrals > 0 && (
                      <>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">{t('Referrals', 'الإحالات')}:</span>
                          <span className="font-semibold text-foreground">{stats.totalReferrals}</span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">{t('Commission Earned', 'العمولة المكتسبة')}:</span>
                          <span className="font-semibold text-success">{currSymbol} {convertPrice(stats.commissionEarned)}</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => handleEdit(d)} className="p-1.5 rounded hover:bg-primary/10 text-primary"><Edit2 className="w-4 h-4" /></button>
                  <button onClick={() => { deleteDoctor(d.id); toast.success(t('Deleted', 'تم الحذف')); }} className="p-1.5 rounded hover:bg-destructive/10 text-destructive"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && <div className="col-span-full text-center text-muted-foreground py-8">{t('No doctors found', 'لا يوجد أطباء')}</div>}
      </div>
    </div>
  );
}