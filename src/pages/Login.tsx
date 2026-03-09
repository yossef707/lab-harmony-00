import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import { useTheme } from '@/contexts/ThemeContext';
import { Microscope, Lock, User, AlertCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function Login() {
  const { login } = useAuth();
  const { settings } = useData();
  const { t } = useTheme();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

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

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-accent/5 p-4">
      <div className="w-full max-w-md animate-fade-in">
        <div className="bg-card rounded-2xl shadow-xl border border-border/50 overflow-hidden">
          <div className="bg-gradient-to-r from-primary to-primary/80 p-8 text-center">
            {settings.labLogo ? (
              <img src={settings.labLogo} alt="Lab Logo" className="w-20 h-20 mx-auto mb-3 rounded-full bg-primary-foreground/20 object-cover" />
            ) : (
              <div className="w-20 h-20 mx-auto mb-3 rounded-full bg-primary-foreground/20 flex items-center justify-center">
                <Microscope className="w-10 h-10 text-primary-foreground" />
              </div>
            )}
            <h1 className="text-xl font-heading font-bold text-primary-foreground">
              {settings.labName || t('Medical Laboratory', 'المختبر الطبي')}
            </h1>
            <p className="text-primary-foreground/70 text-sm mt-1">{t('Management System', 'نظام الإدارة')}</p>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-5">
            {error && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {error}
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">{t('Username', 'اسم المستخدم')}</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder={t('Enter username', 'أدخل اسم المستخدم')}
                  className="pl-10"
                  autoFocus
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">{t('Password', 'كلمة المرور')}</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder={t('Enter password', 'أدخل كلمة المرور')}
                  className="pl-10"
                />
              </div>
            </div>

            <Button type="submit" className="w-full h-11 text-base font-semibold">
              {t('Sign In', 'تسجيل الدخول')}
            </Button>

            <p className="text-center text-xs text-muted-foreground mt-4">
              {t('Default: admin / admin123', 'افتراضي: admin / admin123')}
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
