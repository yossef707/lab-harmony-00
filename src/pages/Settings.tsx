import React, { useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { useTheme, ThemeColor } from '@/contexts/ThemeContext';
import { Save, Upload, Palette } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function SettingsPage() {
  const { settings, updateSettings } = useData();
  const { themeColor, setThemeColor } = useTheme();
  const [form, setForm] = useState({ ...settings });

  const themeColors: { value: ThemeColor; label: string; color: string }[] = [
    { value: 'blue', label: 'Blue', color: 'bg-blue-500' },
    { value: 'green', label: 'Green', color: 'bg-green-500' },
    { value: 'purple', label: 'Purple', color: 'bg-purple-500' },
    { value: 'teal', label: 'Teal', color: 'bg-teal-500' },
    { value: 'rose', label: 'Rose', color: 'bg-rose-500' },
    { value: 'amber', label: 'Amber', color: 'bg-amber-500' },
  ];

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setForm(f => ({ ...f, labLogo: ev.target?.result as string }));
      reader.readAsDataURL(file);
    }
  };

  const handleSignatureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setForm(f => ({ ...f, doctorSignature: ev.target?.result as string }));
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    updateSettings(form);
    toast.success('Settings saved');
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl mx-auto">
      <h1 className="page-header">Settings</h1>

      <div className="bg-card rounded-xl border border-border p-6 space-y-6">
        <div>
          <h2 className="font-heading font-semibold text-foreground mb-4">Laboratory Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="text-sm font-medium">Laboratory Name</label>
              <Input value={form.labName} onChange={e => setForm(f => ({ ...f, labName: e.target.value }))} />
            </div>
            <div className="sm:col-span-2">
              <label className="text-sm font-medium">Address</label>
              <Input value={form.labAddress} onChange={e => setForm(f => ({ ...f, labAddress: e.target.value }))} />
            </div>
            <div>
              <label className="text-sm font-medium">Phone</label>
              <Input value={form.labPhone || ''} onChange={e => setForm(f => ({ ...f, labPhone: e.target.value }))} />
            </div>
            <div>
              <label className="text-sm font-medium">Doctor Name (for reports)</label>
              <Input value={form.doctorName || ''} onChange={e => setForm(f => ({ ...f, doctorName: e.target.value }))} />
            </div>
          </div>
        </div>

        <div className="border-t border-border pt-6">
          <h2 className="font-heading font-semibold text-foreground mb-4">Branding</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="text-sm font-medium mb-2 block">Laboratory Logo</label>
              {form.labLogo && (
                <img src={form.labLogo} alt="Logo" className="w-24 h-24 object-contain rounded-lg border border-border mb-2" />
              )}
              <div className="flex items-center gap-2">
                <label className="btn-medical bg-muted text-foreground cursor-pointer hover:bg-muted/80">
                  <Upload className="w-4 h-4" /> Upload Logo
                  <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                </label>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">Doctor Signature</label>
              {form.doctorSignature && (
                <img src={form.doctorSignature} alt="Signature" className="h-16 object-contain border border-border rounded-lg mb-2" />
              )}
              <div className="flex items-center gap-2">
                <label className="btn-medical bg-muted text-foreground cursor-pointer hover:bg-muted/80">
                  <Upload className="w-4 h-4" /> Upload Signature
                  <input type="file" accept="image/*" onChange={handleSignatureUpload} className="hidden" />
                </label>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-border pt-6">
          <h2 className="font-heading font-semibold text-foreground mb-4 flex items-center gap-2"><Palette className="w-5 h-5" /> Theme Color</h2>
          <div className="flex gap-3 flex-wrap">
            {themeColors.map(tc => (
              <button
                key={tc.value}
                onClick={() => setThemeColor(tc.value)}
                className={`w-10 h-10 rounded-full ${tc.color} transition-all ${themeColor === tc.value ? 'ring-2 ring-offset-2 ring-foreground scale-110' : 'opacity-70 hover:opacity-100'}`}
                title={tc.label}
              />
            ))}
          </div>
        </div>

        <Button onClick={handleSave} className="gap-2"><Save className="w-4 h-4" /> Save Settings</Button>
      </div>
    </div>
  );
}
