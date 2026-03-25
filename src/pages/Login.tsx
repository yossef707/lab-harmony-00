import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useLicense } from '@/contexts/LicenseContext';
import { Microscope, Lock, User, AlertCircle, Eye, EyeOff, ArrowRight, ShieldCheck, BadgeCheck, Globe, AlertTriangle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';

export default function Login() {
  const { login } = useAuth();
  const { settings } = useData();
  const { t, language, setLanguage } = useTheme();
  const { trialExpired, isActivated, trialDaysLeft } = useLicense();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!username || !password) {
      setError(t('Please fill in all fields', 'يرجى ملء جميع الحقول'));
      return;
    }
    const success = login(username, password);
    if (!success) setError(t('Invalid username or password', 'اسم المستخدم أو كلمة المرور غير صحيحة'));
  };

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'ar' : 'en');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-muted/30">
      {/* Language Toggle - Top Right */}
      <button
        onClick={toggleLanguage}
        className="absolute top-4 right-4 z-20 flex items-center gap-2 px-3 py-2 rounded-xl bg-card/80 backdrop-blur-sm border border-border/50 text-sm font-medium text-foreground hover:bg-card transition-colors shadow-sm"
      >
        <Globe className="w-4 h-4 text-primary" />
        {language === 'en' ? 'العربية' : 'English'}
      </button>

      {/* Background pattern */}
      <div className="absolute inset-0 opacity-[0.03]" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
      }} />
      
      {/* Decorative blobs */}
      <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-primary/5 blur-3xl" />
      <div className="absolute bottom-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-accent/5 blur-3xl" />

      <div className="w-full max-w-[900px] animate-fade-in relative z-10">
        <div className="bg-card/70 backdrop-blur-xl rounded-3xl shadow-2xl border border-border/30 overflow-hidden grid grid-cols-1 md:grid-cols-2">
          
          {/* Left Panel - Branding */}
          <div className="relative flex flex-col items-center justify-center p-10 overflow-hidden">
            {/* Gradient background */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary/15 via-primary/5 to-accent/10" />
            <div className="absolute inset-0 backdrop-blur-sm" />
            
            {/* Decorative circles */}
            <div className="absolute top-8 left-8 w-20 h-20 rounded-full border border-primary/10" />
            <div className="absolute bottom-12 right-6 w-32 h-32 rounded-full border border-primary/10" />
            <div className="absolute top-1/3 right-10 w-3 h-3 rounded-full bg-primary/20" />
            <div className="absolute bottom-1/3 left-12 w-2 h-2 rounded-full bg-accent/30" />

            <div className="relative z-10 text-center space-y-6">
              {/* Logo */}
              <div className="w-28 h-28 mx-auto rounded-full bg-card shadow-lg border border-border/50 flex items-center justify-center">
                {settings.labLogo ? (
                  <img src={settings.labLogo} alt="Lab Logo" className="w-16 h-16 object-contain" />
                ) : (
                  <Microscope className="w-14 h-14 text-primary" />
                )}
              </div>

              <div>
                <h2 className="text-2xl font-heading font-extrabold text-foreground tracking-tight">
                  {settings.loginWelcomeTitle || t('Precision Diagnostics', 'تشخيصات دقيقة')}
                </h2>
                <p className="text-muted-foreground text-sm mt-3 max-w-[280px] mx-auto leading-relaxed">
                  {settings.loginWelcomeSubtitle || t(
                    `Access the advanced laboratory management system for ${settings.labName || 'MedLab Pro'}. Delivering accuracy in every sample.`,
                    `الوصول إلى نظام إدارة المختبر المتقدم لـ ${settings.labName || 'MedLab Pro'}. تقديم الدقة في كل عينة.`
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* Right Panel - Login Form */}
          <div className="p-8 md:p-10 flex flex-col justify-center">
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Microscope className="w-5 h-5 text-primary" />
              </div>
              <span className="font-heading font-bold text-lg text-foreground">
                {settings.labName || t('MedLab Pro', 'مدلاب برو')}
              </span>
            </div>

            <h1 className="text-2xl font-heading font-extrabold text-foreground mb-1">
              {t('Welcome Back', 'مرحباً بعودتك')}
            </h1>
            <p className="text-muted-foreground text-sm mb-7">
              {settings.loginTagline || t('Please enter your credentials to access the portal.', 'يرجى إدخال بيانات الاعتماد للوصول إلى البوابة.')}
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Trial Expiration Warning */}
              {trialExpired && !isActivated && (
                <div className="flex items-start gap-2 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">{t('Trial Period Expired', 'انتهت الفترة التجريبية')}</p>
                    <p className="text-xs mt-1">{t('Please contact the vendor to activate. Go to Settings after login.', 'يرجى التواصل مع البائع للتفعيل. انتقل للإعدادات بعد تسجيل الدخول.')}</p>
                  </div>
                </div>
              )}
              
              {/* Low Days Warning */}
              {!trialExpired && !isActivated && trialDaysLeft <= 3 && (
                <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 text-sm">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">{t(`Trial expires in ${trialDaysLeft} day${trialDaysLeft !== 1 ? 's' : ''}`, `تنتهي الفترة التجريبية خلال ${trialDaysLeft} يوم${trialDaysLeft !== 1 ? '' : ''}`)}</p>
                    <p className="text-xs mt-1">{t('Please activate your license to continue using the app.', 'يرجى تفعيل الترخيص للاستمرار في استخدام التطبيق.')}</p>
                  </div>
                </div>
              )}

              {error && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {error}
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-foreground">{t('Username', 'اسم المستخدم')}</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    placeholder={t('Enter your username', 'أدخل اسم المستخدم')}
                    className="pl-11 h-12 rounded-xl bg-muted/40 border-border/60 focus:bg-card transition-colors"
                    autoFocus
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-semibold text-foreground">{t('Password', 'كلمة المرور')}</label>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder={t('Enter your password', 'أدخل كلمة المرور')}
                    className="pl-11 pr-11 h-12 rounded-xl bg-muted/40 border-border/60 focus:bg-card transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Checkbox
                  id="remember"
                  checked={remember}
                  onCheckedChange={(v) => setRemember(v === true)}
                  className="rounded"
                />
                <label htmlFor="remember" className="text-sm text-muted-foreground cursor-pointer">
                  {t('Remember this device', 'تذكر هذا الجهاز')}
                </label>
              </div>

              <Button type="submit" className="w-full h-12 text-base font-bold rounded-xl gap-2 shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all">
                {t('Log in to Dashboard', 'تسجيل الدخول')}
                <ArrowRight className="w-4 h-4" />
              </Button>
            </form>

            {/* Footer badge */}
            <div className="mt-8 pt-5 border-t border-border/30 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4 text-primary" />
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {t('ISO 15189 Certified Diagnostic Laboratory System', 'نظام مختبر تشخيصي معتمد ISO 15189')}
              </p>
              <div className="flex gap-1.5 ml-auto shrink-0">
                <BadgeCheck className="w-4 h-4 text-muted-foreground/50" />
                <ShieldCheck className="w-4 h-4 text-muted-foreground/50" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
