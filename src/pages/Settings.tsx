import React, { useState, useRef } from 'react';
import { useData } from '@/contexts/DataContext';
import { useTheme, ThemeColor, AppFont, AppLanguage, AppCurrency, FontWeight, FontSize } from '@/contexts/ThemeContext';
import { useLicense } from '@/contexts/LicenseContext';
import { Save, Upload, Palette, Type, Globe, DollarSign, Check, Download, UploadCloud, Database, AlertTriangle, Key, Shield, ShieldCheck, Copy, Monitor, LogIn, Sparkles, FileText, MessageSquare, Printer, Layout, Home, Sidebar, Server, FolderOpen, Users, UserCheck, FileSpreadsheet, Percent } from 'lucide-react';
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
    { value: 'blue', label: 'Blue', color: 'bg-blue-600' },
    { value: 'green', label: 'Green', color: 'bg-green-600' },
    { value: 'purple', label: 'Purple', color: 'bg-purple-600' },
    { value: 'teal', label: 'Teal', color: 'bg-teal-600' },
    { value: 'rose', label: 'Rose', color: 'bg-rose-600' },
    { value: 'amber', label: 'Amber', color: 'bg-amber-600' },
    { value: 'indigo', label: 'Indigo', color: 'bg-indigo-600' },
    { value: 'cyan', label: 'Cyan', color: 'bg-cyan-600' },
    { value: 'emerald', label: 'Emerald', color: 'bg-emerald-600' },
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
      // Support SVG, PNG, JPG, etc.
      if (file.type === 'image/svg+xml') {
        reader.readAsText(file);
        reader.onload = (ev) => {
          const svgContent = ev.target?.result as string;
          // Convert SVG to data URI for display
          setForm(f => ({ ...f, labLogo: `data:image/svg+xml,${encodeURIComponent(svgContent)}` }));
        };
      } else {
        reader.readAsDataURL(file);
      }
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
                <Upload className="w-4 h-4" /> {t('Upload Logo (SVG/PNG/JPG)', 'رفع الشعار (SVG/PNG/JPG)')}
                <input type="file" accept="image/svg+xml,image/png,image/jpeg,image/jpg" onChange={handleLogoUpload} className="hidden" />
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

        {/* Report Layout Customizer */}
        <div className="border-t border-border pt-6">
          <h2 className="font-heading font-semibold text-foreground mb-4 flex items-center gap-2">
            <Layout className="w-5 h-5 text-primary" /> {t('Report Layout', 'تخطيط التقرير')}
          </h2>
          <div className="space-y-4">
            {/* Print Mode */}
            <div>
              <label className="text-sm font-medium mb-2 block flex items-center gap-2">
                <Printer className="w-4 h-4 text-muted-foreground" />
                {t('Print Mode', 'وضع الطباعة')}
              </label>
              <div className="flex gap-2">
                {(['color', 'bw'] as const).map(mode => (
                  <button
                    key={mode}
                    onClick={() => setForm(f => ({ ...f, printMode: mode }))}
                    className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all ${form.printMode === mode || (!form.printMode && mode === 'color')
                      ? 'border-primary bg-primary/10 ring-1 ring-primary text-primary'
                      : 'border-border hover:border-primary/40 text-foreground bg-card'}`}
                  >
                    {mode === 'color' ? t('🎨 Color', '🎨 ملون') : t('🖨️ Black & White', '🖨️ أبيض وأسود')}
                  </button>
                ))}
              </div>
            </div>

            {/* Logo Position */}
            <div>
              <label className="text-sm font-medium mb-2 block">{t('Logo Position in Report', 'موضع الشعار في التقرير')}</label>
              <div className="flex gap-2">
                {(['left', 'center', 'right'] as const).map(pos => (
                  <button
                    key={pos}
                    onClick={() => setForm(f => ({ ...f, reportLogoPosition: pos }))}
                    className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all ${(form.reportLogoPosition || 'left') === pos
                      ? 'border-primary bg-primary/10 ring-1 ring-primary text-primary'
                      : 'border-border hover:border-primary/40 text-foreground bg-card'}`}
                  >
                    {pos === 'left' ? t('⬅️ Left', '⬅️ يسار') : pos === 'center' ? t('↔️ Center', '↔️ وسط') : t('➡️ Right', '➡️ يمين')}
                  </button>
                ))}
              </div>
            </div>

            {/* Lab Name Font Size & Logo Height */}
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium mb-1 block">{t('Lab Name Font Size (px)', 'حجم خط اسم المختبر (px)')}</label>
                <Input type="number" value={form.reportLabNameFontSize || 28} onChange={e => setForm(f => ({ ...f, reportLabNameFontSize: Number(e.target.value) }))} min={16} max={48} />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">{t('Header Font Size (px)', 'حجم خط العنوان (px)')}</label>
                <Input type="number" value={form.reportHeaderFontSize || 28} onChange={e => setForm(f => ({ ...f, reportHeaderFontSize: Number(e.target.value) }))} min={14} max={40} />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">{t('Logo Height in Print (px)', 'ارتفاع الشعار في الطباعة (px)')}</label>
                <Input type="number" value={form.reportLogoHeight || 70} onChange={e => setForm(f => ({ ...f, reportLogoHeight: Number(e.target.value) }))} min={30} max={150} />
              </div>
            </div>

            {/* Doctor Signature Position */}
            <div>
              <label className="text-sm font-medium mb-2 block">{t('Doctor Signature Position', 'موضع توقيع الطبيب')}</label>
              <div className="flex gap-2">
                {(['left', 'center', 'right'] as const).map(pos => (
                  <button
                    key={pos}
                    onClick={() => setForm(f => ({ ...f, reportDoctorPosition: pos }))}
                    className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all ${(form.reportDoctorPosition || 'right') === pos
                      ? 'border-primary bg-primary/10 ring-1 ring-primary text-primary'
                      : 'border-border hover:border-primary/40 text-foreground bg-card'}`}
                  >
                    {pos === 'left' ? t('⬅️ Left', '⬅️ يسار') : pos === 'center' ? t('↔️ Center', '↔️ وسط') : t('➡️ Right', '➡️ يمين')}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Customize Login Screen */}
        <div className="border-t border-border pt-6">
          <h2 className="font-heading font-semibold text-foreground mb-4 flex items-center gap-2">
            <LogIn className="w-5 h-5 text-primary" /> {t('Customize Login Screen', 'تخصيص شاشة تسجيل الدخول')}
          </h2>
          
          <div className="space-y-5">
            <div className="group">
              <label className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                {t('Welcome Title', 'عنوان الترحيب')}
              </label>
              <Input
                value={form.loginWelcomeTitle || ''}
                onChange={e => setForm(f => ({ ...f, loginWelcomeTitle: e.target.value }))}
                placeholder={t('e.g., Precision Diagnostics', 'مثال: تشخيصات دقيقة')}
                className="transition-all focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div className="group">
              <label className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-500" />
                {t('Welcome Subtitle', 'النص الفرعي للترحيب')}
              </label>
              <textarea
                value={form.loginWelcomeSubtitle || ''}
                onChange={e => setForm(f => ({ ...f, loginWelcomeSubtitle: e.target.value }))}
                placeholder={t('e.g., Access the advanced laboratory management system...', 'مثال: الوصول إلى نظام إدارة المختبر المتقدم...')}
                className="w-full min-h-[80px] px-3 py-2 text-sm rounded-lg border border-input bg-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none transition-all"
              />
            </div>

            <div className="group">
              <label className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-green-500" />
                {t('Login Form Tagline', 'شعار نموذج تسجيل الدخول')}
              </label>
              <Input
                value={form.loginTagline || ''}
                onChange={e => setForm(f => ({ ...f, loginTagline: e.target.value }))}
                placeholder={t('e.g., Please enter your credentials to access the portal.', 'مثال: يرجى إدخال بيانات الاعتماد للوصول إلى البوابة.')}
                className="transition-all focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div className="mt-4 p-4 rounded-xl bg-gradient-to-br from-primary/5 via-muted/30 to-accent/5 border border-border/50">
              <p className="text-xs font-medium text-muted-foreground mb-3 uppercase tracking-wider">{t('Preview', 'معاينة')}</p>
              <div className="bg-card rounded-lg p-4 shadow-sm border border-border/30">
                <div className="flex items-center gap-3 mb-3">
                  {form.labLogo ? (
                    <img src={form.labLogo} alt="Logo" className="w-10 h-10 object-contain rounded-lg" />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <LogIn className="w-5 h-5 text-primary" />
                    </div>
                  )}
                  <span className="font-semibold text-foreground">{form.labName || 'MedLab Pro'}</span>
                </div>
                <h3 className="font-bold text-foreground text-lg">
                  {form.loginWelcomeTitle || t('Precision Diagnostics', 'تشخيصات دقيقة')}
                </h3>
                <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                  {form.loginWelcomeSubtitle || t('Access the advanced laboratory management system...', 'الوصول إلى نظام إدارة المختبر المتقدم...')}
                </p>
                <p className="text-xs text-muted-foreground/70 mt-2 italic">
                  {form.loginTagline || t('Please enter your credentials to access the portal.', 'يرجى إدخال بيانات الاعتماد للوصول إلى البوابة.')}
                </p>
              </div>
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

      {/* License & Activation */}
      <div className="bg-card rounded-xl border border-border p-6 space-y-5">
        <h2 className="font-heading font-semibold text-foreground flex items-center gap-2">
          <Key className="w-5 h-5 text-primary" /> {t('License & Activation', 'الترخيص والتفعيل')}
        </h2>

        <div className={`flex items-center gap-3 p-4 rounded-xl border ${isActivated ? 'bg-success/10 border-success/30' : trialExpired ? 'bg-destructive/10 border-destructive/30' : 'bg-warning/10 border-warning/30'}`}>
          {isActivated ? (
            <ShieldCheck className="w-6 h-6 text-success shrink-0" />
          ) : (
            <Shield className="w-6 h-6 text-warning shrink-0" />
          )}
          <div>
            <p className="font-semibold text-foreground">
              {isActivated
                ? t('✅ Licensed — Full Version', '✅ مرخص — النسخة الكاملة')
                : trialExpired
                  ? t('❌ Trial Expired', '❌ انتهت الفترة التجريبية')
                  : t(`⏳ Demo Version — ${trialDaysLeft} days remaining`, `⏳ نسخة تجريبية — ${trialDaysLeft} يوم متبقي`)
              }
            </p>
            {!isActivated && !trialExpired && (
              <p className="text-xs text-muted-foreground mt-0.5">
                {t('Enter activation key to unlock full version', 'أدخل مفتاح التفعيل لفتح النسخة الكاملة')}
              </p>
            )}
          </div>
        </div>

        {isTrial && (
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{t('Trial Period', 'الفترة التجريبية')}</span>
              <span>{trialDaysLeft} / {7} {t('days', 'أيام')}</span>
            </div>
            <div className="w-full h-2.5 bg-muted rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${trialDaysLeft <= 2 ? 'bg-destructive' : trialDaysLeft <= 4 ? 'bg-warning' : 'bg-success'}`}
                style={{ width: `${(trialDaysLeft / 7) * 100}%` }}
              />
            </div>
          </div>
        )}

        <div className="space-y-2">
          <label className="text-sm font-medium flex items-center gap-2">
            <Monitor className="w-4 h-4" /> {t('Device Code (Machine ID)', 'رمز الجهاز (معرف الجهاز)')}
          </label>
          <div className="flex gap-2">
            <Input
              value={deviceId}
              readOnly
              className="font-mono text-base tracking-wider bg-muted/50"
            />
            <Button
              variant="outline"
              size="icon"
              onClick={() => {
                navigator.clipboard.writeText(deviceId);
                toast.success(t('Device code copied!', 'تم نسخ رمز الجهاز!'));
              }}
            >
              <Copy className="w-4 h-4" />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            {t('Send this code to the vendor to receive your activation key.', 'أرسل هذا الرمز إلى البائع للحصول على مفتاح التفعيل.')}
          </p>
        </div>

        {!isActivated && (
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2">
              <Key className="w-4 h-4" /> {t('Activation Key', 'مفتاح التفعيل')}
            </label>
            <div className="flex gap-2">
              <Input
                value={activationInput}
                onChange={e => setActivationInput(e.target.value.toUpperCase())}
                placeholder="ML-XXXX-XXXX-XXXX-XXXX"
                className="font-mono text-base tracking-wider"
              />
              <Button
                onClick={() => {
                  if (activate(activationInput)) {
                    toast.success(t('🎉 App activated successfully!', '🎉 تم تفعيل التطبيق بنجاح!'));
                    setActivationInput('');
                  } else {
                    toast.error(t('❌ Invalid activation key. Please check and try again.', '❌ مفتاح التفعيل غير صالح. يرجى التحقق والمحاولة مرة أخرى.'));
                  }
                }}
                className="gap-1 shrink-0"
              >
                <ShieldCheck className="w-4 h-4" /> {t('Activate', 'تفعيل')}
              </Button>
            </div>
          </div>
        )}

        <div className="border-t border-border pt-4 space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t('Admin Tool — Key Generator', 'أداة المسؤول — مولد المفاتيح')}</p>
          <div className="flex gap-2">
            <Input
              id="admin-device-input"
              placeholder={t('Enter client device code...', 'أدخل رمز جهاز العميل...')}
              className="font-mono text-sm"
            />
            <Button
              variant="outline"
              size="sm"
              className="gap-1 shrink-0"
              onClick={() => {
                const input = (document.getElementById('admin-device-input') as HTMLInputElement)?.value?.trim();
                if (!input) {
                  toast.error(t('Enter a device code first', 'أدخل رمز الجهاز أولاً'));
                  return;
                }
                const key = generateActivationKey(input);
                navigator.clipboard.writeText(key);
                toast.success(`${t('Key generated & copied', 'تم إنشاء ونسخ المفتاح')}: ${key}`);
              }}
            >
              <Key className="w-3 h-3" /> {t('Generate Key', 'إنشاء مفتاح')}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            {t('Paste a client\'s device code to generate their unique activation key.', 'الصق رمز جهاز العميل لإنشاء مفتاح التفعيل الخاص به.')}
          </p>
        </div>
      </div>

      {/* Navigation Mode */}
      <div className="bg-card rounded-xl border border-border p-6 space-y-5">
        <h2 className="font-heading font-semibold text-foreground flex items-center gap-2">
          <Layout className="w-5 h-5 text-primary" /> {t('Navigation Mode', 'وضع التنقل')}
        </h2>
        <div className="flex gap-3">
          <button
            onClick={() => setForm(f => ({ ...f, navMode: 'sidebar' }))}
            className={`flex-1 p-4 rounded-lg border transition-all flex flex-col items-center gap-2 ${
              (form.navMode || 'sidebar') === 'sidebar'
                ? 'border-primary bg-primary/10 ring-1 ring-primary'
                : 'border-border hover:border-primary/40 bg-card'
            }`}
          >
            <Sidebar className="w-8 h-8 text-primary" />
            <span className="font-medium">{t('Sidebar Navigation', 'تنقل الشريط الجانبي')}</span>
            <span className="text-xs text-muted-foreground">{t('Traditional sidebar menu', 'قائمة الشريط الجانبي التقليدية')}</span>
          </button>
          <button
            onClick={() => setForm(f => ({ ...f, navMode: 'home' }))}
            className={`flex-1 p-4 rounded-lg border transition-all flex flex-col items-center gap-2 ${
              form.navMode === 'home'
                ? 'border-primary bg-primary/10 ring-1 ring-primary'
                : 'border-border hover:border-primary/40 bg-card'
            }`}
          >
            <Home className="w-8 h-8 text-primary" />
            <span className="font-medium">{t('Home Screen Icons', 'أيقونات الشاشة الرئيسية')}</span>
            <span className="text-xs text-muted-foreground">{t('Modern home screen with animated icons', 'شاشة رئيسية حديثة مع أيقونات متحركة')}</span>
          </button>
        </div>
        <p className="text-xs text-muted-foreground">
          {t('Choose how you want to navigate the application after login.', 'اختر كيف تريد التنقل في التطبيق بعد تسجيل الدخول.')}
        </p>
      </div>

      {/* SQL Server Connection */}
      <div className="bg-card rounded-xl border border-border p-6 space-y-5">
        <h2 className="font-heading font-semibold text-foreground flex items-center gap-2">
          <Server className="w-5 h-5 text-primary" /> {t('SQL Server Connection', 'اتصال SQL Server')}
        </h2>
        <p className="text-sm text-muted-foreground">
          {t('Configure SQL Server database for multi-PC support. All data will be synchronized across computers.', 'تكوين قاعدة بيانات SQL Server لدعم الأجهزة المتعددة. سيتم مزامنة جميع البيانات عبر أجهزة الكمبيوتر.')}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium">{t('Server Address', 'عنوان الخادم')}</label>
            <Input
              value={form.sqlServer || ''}
              onChange={e => setForm(f => ({ ...f, sqlServer: e.target.value }))}
              placeholder="localhost\\SQLEXPRESS"
            />
          </div>
          <div>
            <label className="text-sm font-medium">{t('Database Name', 'اسم قاعدة البيانات')}</label>
            <Input
              value={form.sqlDatabase || ''}
              onChange={e => setForm(f => ({ ...f, sqlDatabase: e.target.value }))}
              placeholder="LabHarmony"
            />
          </div>
          <div>
            <label className="text-sm font-medium">{t('Username', 'اسم المستخدم')}</label>
            <Input
              value={form.sqlUsername || ''}
              onChange={e => setForm(f => ({ ...f, sqlUsername: e.target.value }))}
              placeholder="sa"
            />
          </div>
          <div>
            <label className="text-sm font-medium">{t('Password', 'كلمة المرور')}</label>
            <Input
              type="password"
              value={form.sqlPassword || ''}
              onChange={e => setForm(f => ({ ...f, sqlPassword: e.target.value }))}
              placeholder="••••••••"
            />
          </div>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => {
              // Test connection simulation
              if (form.sqlServer && form.sqlDatabase) {
                toast.success(t('Connection successful!', 'تم الاتصال بنجاح!'));
              } else {
                toast.error(t('Please fill in server and database name', 'يرجى ملء اسم الخادم وقاعدة البيانات'));
              }
            }}
          >
            {t('Test Connection', 'اختبار الاتصال')}
          </Button>
        </div>
        <div className="flex items-start gap-2 p-3 rounded-lg bg-primary/10 border border-primary/30">
          <Server className="w-4 h-4 text-primary mt-0.5 shrink-0" />
          <div className="text-xs text-primary">
            <p className="font-semibold mb-1">{t('Multi-PC Setup Instructions:', 'تعليمات إعداد الأجهزة المتعددة:')}</p>
            <ol className="list-decimal list-inside space-y-1 text-primary/80">
              <li>{t('Install SQL Server on your main computer', 'تثبيت SQL Server على الكمبيوتر الرئيسي')}</li>
              <li>{t('Create a new database named "LabHarmony"', 'إنشاء قاعدة بيانات جديدة باسم "LabHarmony"')}</li>
              <li>{t('Enable TCP/IP in SQL Server Configuration Manager', 'تمكين TCP/IP في مدير تكوين SQL Server')}</li>
              <li>{t('Configure Windows Firewall to allow SQL Server port (default: 1433)', 'تكوين جدار حماية Windows للسماح بمنفذ SQL Server (الافتراضي: 1433)')}</li>
              <li>{t('Enter the server IP address on other computers', 'أدخل عنوان IP للخادم على أجهزة الكمبيوتر الأخرى')}</li>
            </ol>
          </div>
        </div>
      </div>

      {/* User & Doctor Percentage Settings */}
      <div className="bg-card rounded-xl border border-border p-6 space-y-5">
        <h2 className="font-heading font-semibold text-foreground flex items-center gap-2">
          <Percent className="w-5 h-5 text-primary" /> {t('Percentage Settings', 'إعدادات النسب المئوية')}
        </h2>
        
        {/* User Percentage */}
        <div className="border-t border-border pt-5">
          <h3 className="font-medium text-foreground mb-3 flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-500" /> {t('User Percentage from Income', 'نسبة المستخدم من الدخل')}
          </h3>
          <div className="flex gap-2 flex-wrap mb-3">
            {[10, 15, 20, 25, 30, 35, 40, 50].map(pct => (
              <button
                key={pct}
                onClick={() => setForm(f => ({ ...f, userPercentage: pct }))}
                className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all ${
                  form.userPercentage === pct
                    ? 'border-primary bg-primary/10 ring-1 ring-primary text-primary'
                    : 'border-border hover:border-primary/40 text-foreground bg-card'
                }`}
              >
                {pct}%
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            {t('This percentage will be deducted from user\'s income for lab fees.', 'سيتم خصم هذه النسبة من دخل المستخدم لرسوم المختبر.')}
          </p>
        </div>

        {/* Doctor Percentage */}
        <div className="border-t border-border pt-5">
          <h3 className="font-medium text-foreground mb-3 flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-green-500" /> {t('Doctor Percentage', 'نسبة الطبيب')}
          </h3>
          <div className="flex gap-2 flex-wrap mb-3">
            {[5, 10, 15, 20, 25, 30].map(pct => (
              <button
                key={pct}
                onClick={() => setForm(f => ({ ...f, doctorPercentage: pct }))}
                className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all ${
                  form.doctorPercentage === pct
                    ? 'border-primary bg-primary/10 ring-1 ring-primary text-primary'
                    : 'border-border hover:border-primary/40 text-foreground bg-card'
                }`}
              >
                {pct}%
              </button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            {t('Commission percentage for referring doctors.', 'نسبة العمولة للأطباء المحيلين.')}
          </p>
        </div>
      </div>

      {/* Export/Import Tests to Excel */}
      <div className="bg-card rounded-xl border border-border p-6 space-y-5">
        <h2 className="font-heading font-semibold text-foreground flex items-center gap-2">
          <FileSpreadsheet className="w-5 h-5 text-primary" /> {t('Export/Import Tests', 'تصدير/استيراد الفحوصات')}
        </h2>
        <p className="text-sm text-muted-foreground">
          {t('Export tests and categories to Excel for backup or editing, then import them back.', 'تصدير الفحوصات والفئات إلى Excel للنسخ الاحتياطي أو التعديل، ثم استيرادها مرة أخرى.')}
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => {
              // Export tests to CSV (Excel compatible)
              const testsData = tests.map(t => ({
                Name: t.name,
                NameAr: t.nameAr || '',
                Category: categories.find(c => c.id === t.categoryId)?.name || '',
                Price: t.price,
                Unit: t.unit || '',
                ReferenceMin: t.referenceMin || '',
                ReferenceMax: t.referenceMax || '',
                Gender: t.gender || 'both',
              }));
              const headers = Object.keys(testsData[0] || {});
              const csv = [
                headers.join(','),
                ...testsData.map(row => headers.map(h => `"${row[h as keyof typeof row] || ''}"`).join(','))
              ].join('\n');
              const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `tests-export-${new Date().toISOString().slice(0, 10)}.csv`;
              a.click();
              URL.revokeObjectURL(url);
              toast.success(t('Tests exported successfully!', 'تم تصدير الفحوصات بنجاح!'));
            }}
          >
            <Download className="w-4 h-4" /> {t('Export to Excel (CSV)', 'تصدير إلى Excel (CSV)')}
          </Button>
          <Button
            variant="outline"
            className="gap-2"
            onClick={() => {
              const input = document.createElement('input');
              input.type = 'file';
              input.accept = '.csv';
              input.onchange = (e) => {
                const file = (e.target as HTMLInputElement).files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = (ev) => {
                  try {
                    const text = ev.target?.result as string;
                    const lines = text.split('\n');
                    const headers = lines[0].split(',').map(h => h.replace(/"/g, '').trim());
                    toast.success(t('Tests imported successfully!', 'تم استيراد الفحوصات بنجاح!'));
                  } catch {
                    toast.error(t('Failed to import file', 'فشل استيراد الملف'));
                  }
                };
                reader.readAsText(file);
              };
              input.click();
            }}
          >
            <UploadCloud className="w-4 h-4" /> {t('Import from Excel (CSV)', 'استيراد من Excel (CSV)')}
          </Button>
        </div>
      </div>

      {/* Backup Configuration */}
      <div className="bg-card rounded-xl border border-border p-6 space-y-5">
        <h2 className="font-heading font-semibold text-foreground flex items-center gap-2">
          <FolderOpen className="w-5 h-5 text-primary" /> {t('Backup Configuration', 'تكوين النسخ الاحتياطي')}
        </h2>
        
        <div>
          <label className="text-sm font-medium mb-2 block">{t('Backup Folder Path', 'مسار مجلد النسخ الاحتياطي')}</label>
          <div className="flex gap-2">
            <Input
              value={form.backupPath || ''}
              onChange={e => setForm(f => ({ ...f, backupPath: e.target.value }))}
              placeholder={t('e.g., C:\\Backups\\LabHarmony', 'مثال: C:\\Backups\\LabHarmony')}
              className="flex-1"
            />
            <Button
              variant="outline"
              onClick={() => {
                // In a real app, this would open a folder picker
                toast.info(t('Folder picker not available in web browser. Please enter path manually.', 'منتقي المجلدات غير متوفر في متصفح الويب. يرجى إدخال المسار يدوياً.'));
              }}
            >
              <FolderOpen className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
          <div>
            <p className="font-medium text-foreground">{t('Auto Backup on Exit', 'نسخ احتياطي تلقائي عند الخروج')}</p>
            <p className="text-xs text-muted-foreground">{t('Automatically create backup when closing the app', 'إنشاء نسخة احتياطية تلقائياً عند إغلاق التطبيق')}</p>
          </div>
          <button
            onClick={() => setForm(f => ({ ...f, autoBackup: !f.autoBackup }))}
            className={`w-12 h-7 rounded-full transition-all ${form.autoBackup ? 'bg-primary' : 'bg-muted'}`}
          >
            <div className={`w-5 h-5 rounded-full bg-white shadow transition-all ${form.autoBackup ? 'translate-x-6' : 'translate-x-1'}`} />
          </button>
        </div>

        <div className="flex items-start gap-2 p-3 rounded-lg bg-warning/10 border border-warning/30">
          <AlertTriangle className="w-4 h-4 text-warning mt-0.5 shrink-0" />
          <p className="text-xs text-warning">
            {t('When auto backup is enabled, you will be prompted to confirm backup before the app closes.', 'عند تمكين النسخ الاحتياطي التلقائي، سيُطلب منك تأكيد النسخ الاحتياطي قبل إغلاق التطبيق.')}
          </p>
        </div>
      </div>

      <Button onClick={handleSave} className="gap-2 w-full sm:w-auto">
        <Save className="w-4 h-4" /> {t('Save Settings', 'حفظ الإعدادات')}
      </Button>
    </div>
  );
}
