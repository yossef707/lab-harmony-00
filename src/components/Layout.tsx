import React from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useLicense } from '@/contexts/LicenseContext';
import { Shield, Clock } from 'lucide-react';

export default function Layout() {
  const { user } = useAuth();
  const { t } = useTheme();
  const { isTrial, trialDaysLeft, isActivated } = useLicense();
  const navigate = useNavigate();

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          {/* Trial Banner */}
          {isTrial && !isActivated && user?.role !== 'admin' && user?.role !== 'vendor' && (
            <div
              className={`flex items-center justify-center gap-2 px-4 py-1.5 text-xs font-semibold no-print cursor-pointer ${trialDaysLeft <= 2 ? 'bg-destructive/15 text-destructive' : 'bg-warning/15 text-warning'}`}
              onClick={() => navigate('/settings')}
            >
              <Clock className="w-3.5 h-3.5" />
              {t(`Demo Version — ${trialDaysLeft} days remaining. Click to activate.`, `نسخة تجريبية — ${trialDaysLeft} يوم متبقي. انقر للتفعيل.`)}
              <Shield className="w-3.5 h-3.5" />
            </div>
          )}
          <header className="h-14 flex items-center justify-between border-b border-border bg-white px-4 no-print">
            <div className="flex items-center gap-3">
              <SidebarTrigger />
            </div>
            <div className="flex items-center gap-3 bg-muted/50 rounded-full pl-3 pr-4 py-1.5">
              {user?.photo ? (
                <img src={user.photo} alt="" className="w-8 h-8 rounded-full object-cover border-2 border-primary/30 shadow-sm" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-primary/15 flex items-center justify-center text-primary font-bold text-sm shadow-sm">
                  {user?.fullName?.charAt(0) || 'A'}
                </div>
              )}
              <div className="hidden sm:block">
                <p className="text-sm font-semibold text-foreground leading-tight">{user?.fullName}</p>
                <p className="text-xs text-muted-foreground leading-tight">{user?.role || t('User', 'مستخدم')}</p>
              </div>
            </div>
          </header>
          <main className="flex-1 p-4 md:p-6 overflow-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
