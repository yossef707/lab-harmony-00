import React from 'react';
import {
  LayoutDashboard,
  HeartPulse,
  Users,
  FlaskConical,
  ClipboardList,
  Stethoscope,
  Building2,
  Package,
  BarChart3,
  Settings,
  UserCog,
  History,
  Timer,
  Moon,
  Sun,
  LogOut,
  Microscope,
  FileText,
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

function DashboardNavIcon3D() {
  return (
    <span className="relative grid place-items-center w-8 h-8 rounded-xl bg-gradient-to-br from-primary via-accent to-warning shadow-md ring-1 ring-sidebar-border/60 transform-gpu rotate-[-6deg]">
      <span
        aria-hidden
        className="absolute -inset-2 -z-10 rounded-2xl bg-gradient-to-br from-primary/25 via-accent/20 to-warning/25 blur-md"
      />
      <span
        aria-hidden
        className="absolute inset-[1px] rounded-[calc(var(--radius)-2px)] bg-sidebar-accent/35 backdrop-blur-sm"
      />
      <HeartPulse className="relative w-4 h-4 text-primary-foreground drop-shadow-sm" strokeWidth={2.25} />
    </span>
  );
}

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';
  const { logout } = useAuth();
  const { settings } = useData();
  const { isDark, toggle, t, language } = useTheme();

  const navItems = [
    { title: t('Dashboard', 'لوحة التحكم'), url: '/', icon: LayoutDashboard },
    { title: t('Patients', 'المرضى'), url: '/patients', icon: Users },
    { title: t('Visits', 'الزيارات'), url: '/visits', icon: ClipboardList },
    { title: t('Test Request', 'طلب فحص'), url: '/test-request', icon: FlaskConical },
    { title: t('Test Management', 'إدارة الفحوصات'), url: '/test-management', icon: FlaskConical },
    { title: t('Results History', 'سجل النتائج'), url: '/results', icon: History },
    { title: t('Doctors', 'الأطباء'), url: '/doctors', icon: Stethoscope },
    { title: t('Laboratories', 'المختبرات'), url: '/laboratories', icon: Building2 },
    { title: t('Inventory', 'المخزون'), url: '/inventory', icon: Package },
    { title: t('Reports', 'التقارير'), url: '/reports', icon: FileText },
    { title: t('Statistics', 'الإحصائيات'), url: '/statistics', icon: BarChart3 },
    { title: t('Users', 'المستخدمين'), url: '/users', icon: UserCog },
    { title: t('Tools', 'الأدوات'), url: '/tools', icon: Timer },
    { title: t('Settings', 'الإعدادات'), url: '/settings', icon: Settings },
  ];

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
                      {item.url === '/' ? <DashboardNavIcon3D /> : <item.icon className="w-4 h-4 shrink-0" />}
                      {!collapsed && <span className="text-sm">{item.title}</span>}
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
