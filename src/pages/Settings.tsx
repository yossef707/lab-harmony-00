import React, { useState, useRef } from 'react';
import { useData } from '@/contexts/DataContext';
import { useTheme, ThemeColor, AppFont, AppLanguage, AppCurrency, FontWeight, FontSize } from '@/contexts/ThemeContext';
import { useLicense } from '@/contexts/LicenseContext';
import { Save, Upload, Palette, Type, Globe, DollarSign, Check, Download, UploadCloud, Database, AlertTriangle, Key, Shield, ShieldCheck, Copy, Monitor } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function SettingsPage() {
  const { settings, updateSettings, exportAllData, importAllData, patients, visits, tests, categories, doctors, labs, inventory, users } = useData();
  const restoreInputRef = useRef<HTMLInputElement>(null);
  const { themeColor, setThemeColor, font, setFont, fontWeight, setFontWeight, fontSize, setFontSize, language, setLanguage, currency, setCurrency, currencyRate, setCurrencyRate, t } = useTheme();
  const { deviceId, isActivated, isTrial, trialDaysLeft, trialExpired, activate, generateActivationKey } = useLicense();
  const [form, setForm] = useState({ ...settings });
  const [localRate, setLocalRate] = useState(String(currencyRate));
  const [activationInput, setActivationInput] = useState('');

  const themeColors: { value: ThemeColor; label: string; color: string }[] = [
    { value: 'blue', label: 'Blue', color: 'bg-blue-500' },
    { value: 'green', label: 'Green', color: 'bg-green-500' },
    { value: 'purple', label: 'Purple', color: 'bg-purple-500' },
    { value: 'teal', label: 'Teal', color: 'bg-teal-500' },
    { value: 'rose', label: 'Rose', color: 'bg-rose-500' },
    { value: 'amber', label: 'Amber', color: 'bg-amber-500' },
  ];

  const fonts: { value: AppFont; label: string; sample: string }[] = [
    { value: 'inter', label: 'Inter', sample: 'Clean & Modern' },
    { value: 'cairo', label: 'Cairo', sample: 'عربي وإنجليزي' },
    { value: 'noto-sans', label: 'Noto Sans', sample: 'Universal & Clear' },
    { value: 'roboto', label: 'Roboto', sample: 'Professional' },
    { value: 'poppins', label: 'Poppins', sample: 'Geometric & Friendly' },
    { value: 'tajawal', label: 'Tajawal', sample: 'خط عربي جميل' },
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
    const rate = parseFloat(localRate);
    if (!isNaN(rate) && rate > 0) setCurrencyRate(rate);
    toast.success(t('Settings saved successfully!', 'تم حفظ الإعدادات بنجاح!'));
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl mx-auto">
      <h1 className="page-header">{t('Settings', 'الإعدادات')}</h1>

      <div className="bg-card rounded-xl border border-border p-6 space-y-6">
        {/* Lab Info */}
        <div>
          <h2 className="font-heading font-semibold text-foreground mb-4">{t('Laboratory Information', 'معلومات المختبر')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="text-sm font-medium">{t('Laboratory Name', 'اسم المختبر')}</label>
              <Input value={form.labName} onChange={e => setForm(f => ({ ...f, labName: e.target.value }))} />
            </div>
            <div className="sm:col-span-2">
              <label className="text-sm font-medium">{t('Address', 'العنوان')}</label>
              <Input value={form.labAddress} onChange={e => setForm(f => ({ ...f, labAddress: e.target.value }))} />
            </div>
            <div>
              <label className="text-sm font-medium">{t('Phone', 'الهاتف')}</label>
              <Input value={form.labPhone || ''} onChange={e => setForm(f => ({ ...f, labPhone: e.target.value }))} />
            </div>
            <div>
              <label className="text-sm font-medium">{t('Doctor Name (for reports)', 'اسم الطبيب (للتقارير)')}</label>
              <Input value={form.doctorName || ''} onChange={e => setForm(f => ({ ...f, doctorName: e.target.value }))} />
            </div>
          </div>
        </div>

        {/* Branding */}
        <div className="border-t border-border pt-6">
          <h2 className="font-heading font-semibold text-foreground mb-4">{t('Branding', 'العلامة التجارية')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="text-sm font-medium mb-2 block">{t('Laboratory Logo', 'شعار المختبر')}</label>
              {form.labLogo && (
                <img src={form.labLogo} alt="Logo" className="w-24 h-24 object-contain rounded-lg border border-border mb-2" />
              )}
              <label className="btn-medical bg-muted text-foreground cursor-pointer hover:bg-muted/80">
                <Upload className="w-4 h-4" /> {t('Upload Logo', 'رفع الشعار')}
                <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
              </label>
            </div>
            <div>
              <label className="text-sm font-medium mb-2 block">{t('Doctor Signature', 'توقيع الطبيب')}</label>
              {form.doctorSignature && (
                <img src={form.doctorSignature} alt="Signature" className="h-16 object-contain border border-border rounded-lg mb-2" />
              )}
              <label className="btn-medical bg-muted text-foreground cursor-pointer hover:bg-muted/80">
                <Upload className="w-4 h-4" /> {t('Upload Signature', 'رفع التوقيع')}
                <input type="file" accept="image/*" onChange={handleSignatureUpload} className="hidden" />
              </label>
            </div>
          </div>
        </div>

        {/* Theme Color */}
        <div className="border-t border-border pt-6">
          <h2 className="font-heading font-semibold text-foreground mb-4 flex items-center gap-2">
            <Palette className="w-5 h-5" /> {t('Theme Color', 'لون السمة')}
          </h2>
          <div className="flex gap-3 flex-wrap">
            {themeColors.map(tc => (
              <button
                key={tc.value}
                onClick={() => setThemeColor(tc.value)}
                className={`w-10 h-10 rounded-full ${tc.color} transition-all flex items-center justify-center ${themeColor === tc.value ? 'ring-2 ring-offset-2 ring-foreground scale-110' : 'opacity-70 hover:opacity-100'}`}
                title={tc.label}
              >
                {themeColor === tc.value && <Check className="w-5 h-5 text-white" />}
              </button>
            ))}
          </div>
        </div>

        {/* Font Selection */}
        <div className="border-t border-border pt-6">
          <h2 className="font-heading font-semibold text-foreground mb-4 flex items-center gap-2">
            <Type className="w-5 h-5" /> {t('App Font', 'خط التطبيق')}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
            {fonts.map(f => (
              <button
                key={f.value}
                onClick={() => setFont(f.value)}
                className={`p-3 rounded-lg border text-start transition-all ${font === f.value
                  ? 'border-primary bg-primary/10 ring-1 ring-primary'
                  : 'border-border hover:border-primary/40 bg-card'}`}
              >
                <span className="text-sm font-semibold text-foreground block">{f.label}</span>
                <span className="text-xs text-muted-foreground">{f.sample}</span>
              </button>
            ))}
          </div>

          {/* Font Weight */}
          <div className="mb-4">
            <label className="text-sm font-medium text-muted-foreground mb-2 block">{t('Font Weight', 'وزن الخط')}</label>
            <div className="flex gap-2 flex-wrap">
              {([
                { value: 'light' as FontWeight, label: t('Light', 'خفيف') },
                { value: 'normal' as FontWeight, label: t('Normal', 'عادي') },
                { value: 'medium' as FontWeight, label: t('Medium', 'متوسط') },
                { value: 'semibold' as FontWeight, label: t('Semi Bold', 'شبه عريض') },
                { value: 'bold' as FontWeight, label: t('Bold', 'عريض') },
              ]).map(w => (
                <button
                  key={w.value}
                  onClick={() => setFontWeight(w.value)}
                  className={`px-4 py-2 rounded-lg border text-sm transition-all ${fontWeight === w.value
                    ? 'border-primary bg-primary/10 ring-1 ring-primary text-primary'
                    : 'border-border hover:border-primary/40 text-foreground bg-card'}`}
                  style={{ fontWeight: w.value === 'light' ? 300 : w.value === 'normal' ? 400 : w.value === 'medium' ? 500 : w.value === 'semibold' ? 600 : 700 }}
                >
                  {w.label}
                </button>
              ))}
            </div>
          </div>

          {/* Font Size */}
          <div>
            <label className="text-sm font-medium text-muted-foreground mb-2 block">{t('Font Size', 'حجم الخط')}</label>
            <div className="flex gap-2 flex-wrap">
              {([
                { value: 'sm' as FontSize, label: t('Small', 'صغير'), preview: 'A' },
                { value: 'base' as FontSize, label: t('Medium', 'متوسط'), preview: 'A' },
                { value: 'lg' as FontSize, label: t('Large', 'كبير'), preview: 'A' },
                { value: 'xl' as FontSize, label: t('Extra Large', 'كبير جداً'), preview: 'A' },
              ]).map(s => (
                <button
                  key={s.value}
                  onClick={() => setFontSize(s.value)}
                  className={`px-4 py-2 rounded-lg border transition-all flex items-center gap-2 ${fontSize === s.value
                    ? 'border-primary bg-primary/10 ring-1 ring-primary text-primary'
                    : 'border-border hover:border-primary/40 text-foreground bg-card'}`}
                >
                  <span style={{ fontSize: s.value === 'sm' ? 12 : s.value === 'base' ? 14 : s.value === 'lg' ? 17 : 20 }}>{s.preview}</span>
                  <span className="text-sm">{s.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Language */}
        <div className="border-t border-border pt-6">
          <h2 className="font-heading font-semibold text-foreground mb-4 flex items-center gap-2">
            <Globe className="w-5 h-5" /> {t('Language', 'اللغة')}
          </h2>
          <div className="flex gap-3">
            {([
              { value: 'en' as AppLanguage, label: 'English', flag: '🇬🇧' },
              { value: 'ar' as AppLanguage, label: 'العربية', flag: '🇸🇩' },
            ]).map(l => (
              <button
                key={l.value}
                onClick={() => setLanguage(l.value)}
                className={`px-5 py-3 rounded-lg border text-sm font-medium transition-all flex items-center gap-2 ${language === l.value
                  ? 'border-primary bg-primary/10 ring-1 ring-primary text-primary'
                  : 'border-border hover:border-primary/40 text-foreground bg-card'}`}
              >
                <span className="text-lg">{l.flag}</span> {l.label}
              </button>
            ))}
          </div>
        </div>

        {/* Currency */}
        <div className="border-t border-border pt-6">
          <h2 className="font-heading font-semibold text-foreground mb-4 flex items-center gap-2">
            <DollarSign className="w-5 h-5" /> {t('Currency', 'العملة')}
          </h2>
          <div className="flex gap-3 mb-4">
            {([
              { value: 'SDG' as AppCurrency, label: t('Sudanese Pound (SDG)', 'جنيه سوداني (SDG)'), symbol: 'SDG' },
              { value: 'USD' as AppCurrency, label: t('US Dollar (USD)', 'دولار أمريكي (USD)'), symbol: '$' },
            ]).map(c => (
              <button
                key={c.value}
                onClick={() => setCurrency(c.value)}
                className={`px-5 py-3 rounded-lg border text-sm font-medium transition-all ${currency === c.value
                  ? 'border-primary bg-primary/10 ring-1 ring-primary text-primary'
                  : 'border-border hover:border-primary/40 text-foreground bg-card'}`}
              >
                {c.label}
              </button>
            ))}
          </div>
          {currency === 'USD' && (
            <div className="max-w-xs">
              <label className="text-sm font-medium mb-1 block">{t('Exchange Rate (1 USD = ? SDG)', 'سعر الصرف (1 USD = ? SDG)')}</label>
              <Input
                type="number"
                value={localRate}
                onChange={e => setLocalRate(e.target.value)}
                placeholder="e.g. 600"
              />
              <p className="text-xs text-muted-foreground mt-1">{t('Used to convert SDG prices to USD', 'يستخدم لتحويل أسعار الجنيه إلى الدولار')}</p>
            </div>
          )}
        </div>

        <Button onClick={handleSave} className="gap-2 w-full sm:w-auto">
          <Save className="w-4 h-4" /> {t('Save Settings', 'حفظ الإعدادات')}
        </Button>
      </div>

      {/* Backup & Restore */}
      <div className="bg-card rounded-xl border border-border p-6 space-y-6">
        <h2 className="font-heading font-semibold text-foreground flex items-center gap-2">
          <Database className="w-5 h-5" /> {t('Backup & Restore', 'النسخ الاحتياطي والاستعادة')}
        </h2>

        {/* Data Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: t('Patients', 'المرضى'), count: patients.length },
            { label: t('Visits', 'الزيارات'), count: visits.length },
            { label: t('Tests', 'الفحوصات'), count: tests.length },
            { label: t('Categories', 'الأقسام'), count: categories.length },
            { label: t('Doctors', 'الأطباء'), count: doctors.length },
            { label: t('Labs', 'المختبرات'), count: labs.length },
            { label: t('Inventory', 'المخزون'), count: inventory.length },
            { label: t('Users', 'المستخدمين'), count: users.length },
          ].map(item => (
            <div key={item.label} className="bg-muted/50 rounded-lg p-3 text-center">
              <p className="text-lg font-bold text-foreground">{item.count}</p>
              <p className="text-xs text-muted-foreground">{item.label}</p>
            </div>
          ))}
        </div>

        {/* Backup */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            onClick={() => {
              const json = exportAllData();
              const blob = new Blob([json], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `lab-backup-${new Date().toISOString().slice(0, 10)}.json`;
              a.click();
              URL.revokeObjectURL(url);
              toast.success(t('Backup downloaded successfully!', 'تم تنزيل النسخة الاحتياطية بنجاح!'));
            }}
            className="gap-2"
            variant="outline"
          >
            <Download className="w-4 h-4" /> {t('Download Backup', 'تنزيل نسخة احتياطية')}
          </Button>

          <Button
            onClick={() => restoreInputRef.current?.click()}
            className="gap-2"
            variant="outline"
          >
            <UploadCloud className="w-4 h-4" /> {t('Restore from Backup', 'استعادة من نسخة احتياطية')}
          </Button>
          <input
            ref={restoreInputRef}
            type="file"
            accept=".json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = (ev) => {
                const json = ev.target?.result as string;
                const ok = importAllData(json);
                if (ok) {
                  toast.success(t('Data restored successfully! Page will reload.', 'تمت استعادة البيانات بنجاح! سيتم إعادة تحميل الصفحة.'));
                  setTimeout(() => window.location.reload(), 1000);
                } else {
                  toast.error(t('Invalid backup file. Please select a valid backup.', 'ملف النسخة الاحتياطية غير صالح. يرجى اختيار ملف صالح.'));
                }
              };
              reader.readAsText(file);
              e.target.value = '';
            }}
          />
        </div>

        <div className="flex items-start gap-2 p-3 rounded-lg bg-warning/10 border border-warning/30">
          <AlertTriangle className="w-4 h-4 text-warning mt-0.5 shrink-0" />
          <p className="text-xs text-warning">
            {t('Restoring a backup will replace ALL current data. Make sure to download a backup first.', 'استعادة نسخة احتياطية ستستبدل جميع البيانات الحالية. تأكد من تنزيل نسخة احتياطية أولاً.')}
          </p>
        </div>
      </div>
    </div>
  );
}
