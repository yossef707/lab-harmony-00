import React, { useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { User } from '@/types';
import { Plus, Edit2, Trash2, X, Save, Shield, Pencil, Printer, BarChart3 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function Users() {
  const { users, addUser, updateUser, deleteUser } = useData();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [form, setForm] = useState({
    username: '', password: '', fullName: '', role: 'data_entry' as User['role'], photo: '',
    permissions: { dataEntry: true, printing: false, financialReports: false, fullAdmin: false },
  });

  const resetForm = () => {
    setForm({ username: '', password: '', fullName: '', role: 'data_entry', photo: '', permissions: { dataEntry: true, printing: false, financialReports: false, fullAdmin: false } });
    setEditing(null);
    setShowForm(false);
  };

  const handleSave = () => {
    if (!form.username || !form.fullName) { toast.error('Username and full name required'); return; }
    if (!editing && !form.password) { toast.error('Password required'); return; }
    if (editing) {
      updateUser({ ...editing, ...form, password: form.password || editing.password });
      toast.success('User updated');
    } else {
      addUser(form);
      toast.success('User added');
    }
    resetForm();
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setForm(f => ({ ...f, photo: ev.target?.result as string }));
      reader.readAsDataURL(file);
    }
  };

  const roleIcons = { admin: Shield, data_entry: Pencil, printer: Printer, financial: BarChart3 };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="page-header">User Management</h1>
        <Button onClick={() => { resetForm(); setShowForm(true); }} className="gap-2"><Plus className="w-4 h-4" /> Add User</Button>
      </div>

      {showForm && (
        <div className="bg-card rounded-xl border border-border p-6 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading font-semibold">{editing ? 'Edit User' : 'New User'}</h2>
            <button onClick={resetForm}><X className="w-5 h-5 text-muted-foreground" /></button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div><label className="text-sm font-medium">Full Name *</label><Input value={form.fullName} onChange={e => setForm(f => ({ ...f, fullName: e.target.value }))} /></div>
            <div><label className="text-sm font-medium">Username *</label><Input value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))} /></div>
            <div><label className="text-sm font-medium">Password {editing ? '(leave blank to keep)' : '*'}</label><Input type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} /></div>
            <div>
              <label className="text-sm font-medium">Role</label>
              <select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value as User['role'] }))} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm">
                <option value="admin">Admin</option>
                <option value="data_entry">Data Entry</option>
                <option value="printer">Printer</option>
                <option value="financial">Financial</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Profile Photo</label>
              <Input type="file" accept="image/*" onChange={handlePhotoUpload} />
            </div>
          </div>
          <div className="mt-4">
            <label className="text-sm font-medium mb-2 block">Permissions</label>
            <div className="flex flex-wrap gap-4">
              {Object.entries({ dataEntry: 'Data Entry', printing: 'Printing', financialReports: 'Financial Reports', fullAdmin: 'Full Admin' }).map(([key, label]) => (
                <label key={key} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form.permissions[key as keyof typeof form.permissions]} onChange={e => setForm(f => ({ ...f, permissions: { ...f.permissions, [key]: e.target.checked } }))} className="rounded" />
                  {label}
                </label>
              ))}
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <Button onClick={handleSave} className="gap-2"><Save className="w-4 h-4" /> Save</Button>
            <Button variant="outline" onClick={resetForm}>Cancel</Button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {users.map(u => {
          const RoleIcon = roleIcons[u.role] || Shield;
          return (
            <div key={u.id} className="bg-card rounded-xl border border-border p-4">
              <div className="flex items-start gap-3">
                {u.photo ? (
                  <img src={u.photo} alt="" className="w-12 h-12 rounded-full object-cover" />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">{u.fullName.charAt(0)}</div>
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-foreground">{u.fullName}</h3>
                  <p className="text-sm text-muted-foreground">@{u.username}</p>
                  <div className="flex items-center gap-1.5 mt-1">
                    <RoleIcon className="w-3.5 h-3.5 text-primary" />
                    <span className="text-xs text-primary font-medium capitalize">{u.role.replace('_', ' ')}</span>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => { setForm({ username: u.username, password: '', fullName: u.fullName, role: u.role, photo: u.photo || '', permissions: u.permissions }); setEditing(u); setShowForm(true); }} className="p-1.5 rounded hover:bg-primary/10 text-primary"><Edit2 className="w-4 h-4" /></button>
                  <button onClick={() => { deleteUser(u.id); toast.success('Deleted'); }} className="p-1.5 rounded hover:bg-destructive/10 text-destructive"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            </div>
          );
        })}
        {users.length === 0 && <div className="col-span-full text-center text-muted-foreground py-8">No additional users. Default admin: admin/admin123</div>}
      </div>
    </div>
  );
}
