import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import { useTheme } from '@/contexts/ThemeContext';
import { 
  LayoutDashboard, Users, Calendar, FlaskConical, FileText, 
  DollarSign, Package, Settings, HelpCircle, BarChart3, 
  ClipboardList, Microscope, UserCog, Stethoscope, Building2,
  LogOut, ChevronLeft, Percent, Trash2, Info
} from 'lucide-react';

const navItems = [
  { path: '/dashboard', icon: LayoutDashboard, labelEn: 'Dashboard', labelAr: 'لوحة التحكم', color: 'bg-blue-500' },
  { path: '/patients', icon: Users, labelEn: 'Patients', labelAr: 'المرضى', color: 'bg-green-500' },
  { path: '/visits', icon: Calendar, labelEn: 'Visits', labelAr: 'الزيارات', color: 'bg-purple-500' },
  { path: '/test-request', icon: ClipboardList, labelEn: 'Test Request', labelAr: 'طلب فحص', color: 'bg-orange-500' },
  { path: '/test-management', icon: FlaskConical, labelEn: 'Test Management', labelAr: 'إدارة الفحوصات', color: 'bg-pink-500' },
  { path: '/results', icon: FileText, labelEn: 'Results', labelAr: 'النتائج', color: 'bg-cyan-500' },
  { path: '/reports', icon: BarChart3, labelEn: 'Reports', labelAr: 'التقارير', color: 'bg-indigo-500' },
  { path: '/percentage-reports', icon: Percent, labelEn: 'Commission Reports', labelAr: 'تقارير العمولات', color: 'bg-lime-500' },
  { path: '/doctors', icon: Stethoscope, labelEn: 'Doctors', labelAr: 'الأطباء', color: 'bg-teal-500' },
  { path: '/laboratories', icon: Building2, labelEn: 'Laboratories', labelAr: 'المختبرات', color: 'bg-amber-500' },
  { path: '/inventory', icon: Package, labelEn: 'Inventory', labelAr: 'المخزون', color: 'bg-rose-500' },
  { path: '/accounts', icon: DollarSign, labelEn: 'Accounts', labelAr: 'الحسابات', color: 'bg-emerald-500' },
  { path: '/analyzers', icon: Microscope, labelEn: 'Analyzers', labelAr: 'المحللات', color: 'bg-violet-500' },
  { path: '/users', icon: UserCog, labelEn: 'Users', labelAr: 'المستخدمين', color: 'bg-slate-500' },
  { path: '/settings', icon: Settings, labelEn: 'Settings', labelAr: 'الإعدادات', color: 'bg-gray-500' },
  { path: '/log', icon: Trash2, labelEn: 'Deleted Log', labelAr: 'سجل المحذوفات', color: 'bg-red-500' },
  { path: '/about', icon: Info, labelEn: 'About', labelAr: 'حول التطبيق', color: 'bg-indigo-500' },
  { path: '/help', icon: HelpCircle, labelEn: 'Help', labelAr: 'المساعدة', color: 'bg-sky-500' },
];

export default function Home() {
  const { user, logout } = useAuth();
  const { settings } = useData();
  const { t, language } = useTheme();
  const navigate = useNavigate();

  const today = new Date();
  const dateStr = today.toLocaleDateString(language === 'ar' ? 'ar-SA' : 'en-US', { 
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-accent/5 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }} />
      </div>

      {/* Decorative Circles */}
      <div className="absolute -top-20 -right-20 w-80 h-80 bg-primary/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute -bottom-20 -left-20 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />

      <div className="relative z-10 p-6 md:p-10">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-12">
          {/* Lab Logo */}
          <div className="flex items-center gap-4">
            {settings.labLogo ? (
              <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-card border-4 border-primary/20 shadow-xl overflow-hidden flex items-center justify-center">
                <img src={settings.labLogo} alt="Lab Logo" className="w-full h-full object-contain p-2" />
              </div>
            ) : (
              <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-xl">
                <FlaskConical className="w-12 h-12 md:w-16 md:h-16 text-white" />
              </div>
            )}
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-foreground">{settings.labName || 'Lab Harmony'}</h1>
              <p className="text-muted-foreground text-sm">{settings.labAddress || ''}</p>
            </div>
          </div>

          {/* User Profile & Date */}
          <div className="flex items-center gap-4">
            <div className="text-end">
              <p className="text-sm text-muted-foreground">{dateStr}</p>
              <p className="text-lg font-semibold text-foreground">
                {t('Welcome', 'مرحبا')}, {user?.fullName || 'User'}!
              </p>
            </div>
            <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg border-4 border-card">
              {user?.photo ? (
                <img src={user.photo} alt={user.fullName} className="w-full h-full rounded-full object-cover" />
              ) : (
                <span className="text-2xl md:text-3xl font-bold text-white">
                  {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Navigation Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6 max-w-6xl mx-auto">
          {navItems.map((item, idx) => (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className="group relative"
              style={{ animationDelay: `${idx * 50}ms` }}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20 rounded-2xl blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 scale-110" />
              <div className="relative flex flex-col items-center p-4 md:p-6 bg-card/80 backdrop-blur-sm rounded-2xl border border-border/50 shadow-lg hover:shadow-xl hover:scale-105 hover:border-primary/30 transition-all duration-300">
                <div className={`w-14 h-14 md:w-16 md:h-16 rounded-full ${item.color} flex items-center justify-center mb-3 shadow-lg group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300`}>
                  <item.icon className="w-7 h-7 md:w-8 md:h-8 text-white" />
                </div>
                <span className="text-sm md:text-base font-medium text-foreground text-center">
                  {language === 'ar' ? item.labelAr : item.labelEn}
                </span>
              </div>
            </button>
          ))}
        </div>

        {/* Footer Actions */}
        <div className="flex justify-center mt-12 gap-4">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 px-6 py-3 bg-card/80 backdrop-blur-sm rounded-full border border-border/50 shadow-lg hover:shadow-xl hover:border-primary/30 transition-all"
          >
            <ChevronLeft className="w-5 h-5" />
            {t('Back', 'رجوع')}
          </button>
          <button
            onClick={logout}
            className="flex items-center gap-2 px-6 py-3 bg-destructive/10 backdrop-blur-sm rounded-full border border-destructive/30 text-destructive hover:bg-destructive/20 transition-all"
          >
            <LogOut className="w-5 h-5" />
            {t('Logout', 'تسجيل الخروج')}
          </button>
        </div>
      </div>
    </div>
  );
}