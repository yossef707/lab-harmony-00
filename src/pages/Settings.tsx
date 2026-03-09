import React, { useState, useRef } from 'react';
import { useData } from '@/contexts/DataContext';
import { useTheme, ThemeColor, AppFont, AppLanguage, AppCurrency } from '@/contexts/ThemeContext';
import { Save, Upload, Palette, Type, Globe, DollarSign, Check, Download, UploadCloud, Database, AlertTriangle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function SettingsPage() {
  const { settings, updateSettings, exportAllData, importAllData, patients, visits, tests, categories, doctors, labs, inventory, users } = useData();
  const restoreInputRef = useRef<HTMLInputElement>(null);
  const { themeColor, setThemeColor, font, setFont, language, setLanguage, currency, setCurrency, currencyRate, setCurrencyRate, t } = useTheme();
  const [form, setForm] = useState({ ...settings });
  const [localRate, setLocalRate] = useState(String(currencyRate));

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
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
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
    </div>
  );
}
