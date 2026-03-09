import React from 'react';
import {
  HeartPulse,
  Users,
  FlaskConical,
  ClipboardList,
  Stethoscope,
  Building2,
  Package,
  BarChart3,
  Wallet,
  Settings,
  UserCog,
  History,
  Timer,
  Moon,
  Sun,
  LogOut,
  Microscope,
  FileText,
  Activity,
  LucideIcon,
} from 'lucide-react';
import { NavLink } from '@/components/NavLink';
import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import { useTheme } from '@/contexts/ThemeContext';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  useSidebar,
} from '@/components/ui/sidebar';

interface NavIcon3DProps {
  icon: LucideIcon;
  gradient: string;
  glow: string;
}

function NavIcon3D({ icon: Icon, gradient, glow }: NavIcon3DProps) {
  return (
    <span className={`relative grid place-items-center w-7 h-7 rounded-lg ${gradient} shadow-md transform-gpu shrink-0`}>
      <span
        aria-hidden
        className={`absolute -inset-1 -z-10 rounded-xl ${glow} blur-sm opacity-50`}
      />
      <Icon className="relative w-3.5 h-3.5 text-white drop-shadow-sm" strokeWidth={2.25} />
    </span>
  );
}

const navItems = [
  { title: 'Dashboard', titleAr: 'لوحة التحكم', url: '/', icon: HeartPulse, gradient: 'bg-gradient-to-br from-rose-500 to-pink-600', glow: 'bg-rose-500/40' },
  { title: 'Patients', titleAr: 'المرضى', url: '/patients', icon: Users, gradient: 'bg-gradient-to-br from-blue-500 to-indigo-600', glow: 'bg-blue-500/40' },
  { title: 'Visits', titleAr: 'الزيارات', url: '/visits', icon: ClipboardList, gradient: 'bg-gradient-to-br from-emerald-500 to-teal-600', glow: 'bg-emerald-500/40' },
  { title: 'Test Request', titleAr: 'طلب فحص', url: '/test-request', icon: FlaskConical, gradient: 'bg-gradient-to-br from-violet-500 to-purple-600', glow: 'bg-violet-500/40' },
  { title: 'Test Management', titleAr: 'إدارة الفحوصات', url: '/test-management', icon: FlaskConical, gradient: 'bg-gradient-to-br from-cyan-500 to-sky-600', glow: 'bg-cyan-500/40' },
  { title: 'Results History', titleAr: 'سجل النتائج', url: '/results', icon: History, gradient: 'bg-gradient-to-br from-amber-500 to-orange-600', glow: 'bg-amber-500/40' },
  { title: 'Doctors', titleAr: 'الأطباء', url: '/doctors', icon: Stethoscope, gradient: 'bg-gradient-to-br from-teal-500 to-green-600', glow: 'bg-teal-500/40' },
  { title: 'Laboratories', titleAr: 'المختبرات', url: '/laboratories', icon: Building2, gradient: 'bg-gradient-to-br from-slate-500 to-gray-600', glow: 'bg-slate-500/40' },
  { title: 'Inventory', titleAr: 'المخزون', url: '/inventory', icon: Package, gradient: 'bg-gradient-to-br from-lime-500 to-green-600', glow: 'bg-lime-500/40' },
  { title: 'Reports', titleAr: 'التقارير', url: '/reports', icon: FileText, gradient: 'bg-gradient-to-br from-fuchsia-500 to-pink-600', glow: 'bg-fuchsia-500/40' },
  { title: 'Accounts', titleAr: 'الحسابات', url: '/accounts', icon: Wallet, gradient: 'bg-gradient-to-br from-emerald-600 to-green-700', glow: 'bg-emerald-600/40' },
  { title: 'Analyzers', titleAr: 'أجهزة التحليل', url: '/analyzers', icon: Activity, gradient: 'bg-gradient-to-br from-cyan-500 to-blue-600', glow: 'bg-cyan-500/40' },
  { title: 'Statistics', titleAr: 'الإحصائيات', url: '/statistics', icon: BarChart3, gradient: 'bg-gradient-to-br from-sky-500 to-blue-600', glow: 'bg-sky-500/40' },
  { title: 'Users', titleAr: 'المستخدمين', url: '/users', icon: UserCog, gradient: 'bg-gradient-to-br from-indigo-500 to-violet-600', glow: 'bg-indigo-500/40' },
  { title: 'Tools', titleAr: 'الأدوات', url: '/tools', icon: Timer, gradient: 'bg-gradient-to-br from-orange-500 to-red-600', glow: 'bg-orange-500/40' },
  { title: 'Settings', titleAr: 'الإعدادات', url: '/settings', icon: Settings, gradient: 'bg-gradient-to-br from-gray-500 to-zinc-600', glow: 'bg-gray-500/40' },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';
  const { logout } = useAuth();
  const { settings } = useData();
  const { isDark, toggle, t, language } = useTheme();

  return (
    <Sidebar collapsible="icon" side={language === 'ar' ? 'right' : 'left'} className="border-r-0">
      <SidebarContent className="bg-sidebar">
        {/* Logo */}
        <div className="p-4 flex items-center gap-3 border-b border-sidebar-border">
          {settings.labLogo ? (
            <img src={settings.labLogo} alt="" className="w-9 h-9 rounded-lg object-cover shrink-0" />
          ) : (
            <div className="w-9 h-9 rounded-lg bg-sidebar-primary flex items-center justify-center shrink-0">
              <Microscope className="w-5 h-5 text-sidebar-primary-foreground" />
            </div>
          )}
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-sm font-heading font-bold text-sidebar-accent-foreground truncate">
                {settings.labName || t('Lab System', 'نظام المختبر')}
              </p>
              <p className="text-xs text-sidebar-foreground/60">LMS</p>
            </div>
          )}
        </div>

        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-foreground/50 text-xs uppercase tracking-wider">
            {t('Navigation', 'القائمة')}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end={item.url === '/'}
                      className="flex items-center gap-3 px-3 py-2 rounded-lg text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
                      activeClassName="bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary"
                    >
                      <NavIcon3D icon={item.icon} gradient={item.gradient} glow={item.glow} />
                      {!collapsed && <span className="text-sm">{t(item.title, item.titleAr)}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="bg-sidebar border-t border-sidebar-border p-3 space-y-2">
        <button
          onClick={toggle}
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sidebar-foreground hover:bg-sidebar-accent transition-colors w-full text-sm"
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          {!collapsed && <span>{isDark ? t('Light Mode', 'الوضع الفاتح') : t('Night Mode', 'الوضع الداكن')}</span>}
        </button>
        <button
          onClick={logout}
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-destructive hover:bg-destructive/10 transition-colors w-full text-sm"
        >
          <LogOut className="w-4 h-4" />
          {!collapsed && <span>{t('Logout', 'تسجيل الخروج')}</span>}
        </button>
      </SidebarFooter>
    </Sidebar>
  );
}
