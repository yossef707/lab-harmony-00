import React, { useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { useTheme } from '@/contexts/ThemeContext';
import { User } from '@/types';
import { Plus, Edit2, Trash2, X, Save, Shield, Pencil, Printer, BarChart3 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function Users() {
  const { users, addUser, updateUser, deleteUser } = useData();
  const { t } = useTheme();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [form, setForm] = useState({
    username: '', password: '', fullName: '', role: 'data_entry' as User['role'], photo: '',
    permissions: { dataEntry: true, printing: false, financialReports: false, fullAdmin: false },
  });

  const resetForm = () => {
    setForm({ username: '', password: '', fullName: '', role: 'data_entry', photo: '', permissions: { dataEntry: true, printing: false, financialReports: false, fullAdmin: false } });
    setEditing(null); setShowForm(false);
  };

  const handleSave = () => {
    if (!form.username || !form.fullName) { toast.error(t('Username and full name required', 'اسم المستخدم والاسم الكامل مطلوبان')); return; }
    if (!editing && !form.password) { toast.error(t('Password required', 'كلمة المرور مطلوبة')); return; }
    if (editing) { updateUser({ ...editing, ...form, password: form.password || editing.password }); toast.success(t('User updated', 'تم تحديث المستخدم')); }
    else { addUser(form); toast.success(t('User added', 'تمت إضافة المستخدم')); }
    resetForm();
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) { const reader = new FileReader(); reader.onload = (ev) => setForm(f => ({ ...f, photo: ev.target?.result as string })); reader.readAsDataURL(file); }
  };

  const roleIcons = { admin: Shield, data_entry: Pencil, printer: Printer, financial: BarChart3 };
  const roleLabels: Record<string, string> = { admin: t('Admin', 'مدير'), data_entry: t('Data Entry', 'إدخال بيانات'), printer: t('Printer', 'طابعة'), financial: t('Financial', 'مالي') };
  const permLabels: Record<string, string> = { dataEntry: t('Data Entry', 'إدخال بيانات'), printing: t('Printing', 'الطباعة'), financialReports: t('Financial Reports', 'التقارير المالية'), fullAdmin: t('Full Admin', 'مدير كامل') };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="page-header">{t('User Management', 'إدارة المستخدمين')}</h1>
        <Button onClick={() => { resetForm(); setShowForm(true); }} className="gap-2"><Plus className="w-4 h-4" /> {t('Add User', 'إضافة مستخدم')}</Button>
      </div>

      {showForm && (
        <div className="bg-card rounded-xl border border-border p-6 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading font-semibold">{editing ? t('Edit User', 'تعديل المستخدم') : t('New User', 'مستخدم جديد')}</h2>
            <button onClick={resetForm}><X className="w-5 h-5 text-muted-foreground" /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div><label className="text-sm font-medium">{t('Full Name', 'الاسم الكامل')} *</label><Input value={form.fullName} onChange={e => setForm(f => ({ ...f, fullName: e.target.value }))} /></div>
            <div><label className="text-sm font-medium">{t('Username', 'اسم المستخدم')} *</label><Input value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))} /></div>
            <div><label className="text-sm font-medium">{t('Password', 'كلمة المرور')} {editing ? t('(leave blank to keep)', '(اتركها فارغة للإبقاء)') : '*'}</label><Input type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} /></div>
            <div>
              <label className="text-sm font-medium">{t('Role', 'الدور')}</label>
              <select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value as User['role'] }))} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm">
                <option value="admin">{t('Admin', 'مدير')}</option>
                <option value="data_entry">{t('Data Entry', 'إدخال بيانات')}</option>
                <option value="printer">{t('Printer', 'طابعة')}</option>
                <option value="financial">{t('Financial', 'مالي')}</option>
              </select>
            </div>
            <div><label className="text-sm font-medium">{t('Profile Photo', 'صورة الملف الشخصي')}</label><Input type="file" accept="image/*" onChange={handlePhotoUpload} /></div>
          </div>
          <div className="mt-4">
            <label className="text-sm font-medium mb-2 block">{t('Permissions', 'الصلاحيات')}</label>
            <div className="flex flex-wrap gap-4">
              {Object.entries(permLabels).map(([key, label]) => (
                <label key={key} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form.permissions[key as keyof typeof form.permissions]} onChange={e => setForm(f => ({ ...f, permissions: { ...f.permissions, [key]: e.target.checked } }))} className="rounded" />
                  {label}
                </label>
              ))}
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <Button onClick={handleSave} className="gap-2"><Save className="w-4 h-4" /> {t('Save', 'حفظ')}</Button>
            <Button variant="outline" onClick={resetForm}>{t('Cancel', 'إلغاء')}</Button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {users.map(u => {
          const RoleIcon = roleIcons[u.role] || Shield;
          return (
            <div key={u.id} className="bg-card rounded-xl border border-border p-4">
              <div className="flex items-start gap-3">
                {u.photo ? <img src={u.photo} alt="" className="w-12 h-12 rounded-full object-cover" /> : <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">{u.fullName.charAt(0)}</div>}
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-foreground">{u.fullName}</h3>
                  <p className="text-sm text-muted-foreground">@{u.username}</p>
                  <div className="flex items-center gap-1.5 mt-1">
                    <RoleIcon className="w-3.5 h-3.5 text-primary" />
                    <span className="text-xs text-primary font-medium">{roleLabels[u.role] || u.role}</span>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => { setForm({ username: u.username, password: '', fullName: u.fullName, role: u.role, photo: u.photo || '', permissions: u.permissions }); setEditing(u); setShowForm(true); }} className="p-1.5 rounded hover:bg-primary/10 text-primary"><Edit2 className="w-4 h-4" /></button>
                  <button onClick={() => { deleteUser(u.id); toast.success(t('Deleted', 'تم الحذف')); }} className="p-1.5 rounded hover:bg-destructive/10 text-destructive"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            </div>
          );
        })}
        {users.length === 0 && <div className="col-span-full text-center text-muted-foreground py-8">{t('No additional users. Default admin: admin/admin123', 'لا يوجد مستخدمين إضافيين. المدير الافتراضي: admin/admin123')}</div>}
      </div>
    </div>
  );
}
