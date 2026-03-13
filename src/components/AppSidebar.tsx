import React from 'react';
import {
  HeartPulse, Users, FlaskConical, ClipboardList, Stethoscope,
  Building2, Package, BarChart3, Wallet, Settings, UserCog,
  History, Timer, Moon, Sun, LogOut, Microscope, FileText,
  Activity, LucideIcon, ChevronDown, Receipt,
} from 'lucide-react';
import { NavLink } from '@/components/NavLink';
import { useAuth } from '@/contexts/AuthContext';
import { useData } from '@/contexts/DataContext';
import { useTheme } from '@/contexts/ThemeContext';
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarFooter, useSidebar,
} from '@/components/ui/sidebar';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

interface NavIcon3DProps { icon: LucideIcon; gradient: string; glow: string; size?: 'normal' | 'large'; }

function NavIcon3D({ icon: Icon, gradient, glow, size = 'normal' }: NavIcon3DProps) {
  const isLarge = size === 'large';
  return (
    <span className={`relative grid place-items-center ${isLarge ? 'w-10 h-10' : 'w-7 h-7'} rounded-lg ${gradient} shadow-md transform-gpu shrink-0`}>
      <span aria-hidden className={`absolute -inset-1 -z-10 rounded-xl ${glow} blur-sm opacity-50`} />
      <Icon className={`relative ${isLarge ? 'w-5.5 h-5.5' : 'w-3.5 h-3.5'} text-white drop-shadow-sm`} strokeWidth={2.25} />
    </span>
  );
}

interface NavItem { title: string; titleAr: string; url: string; icon: LucideIcon; gradient: string; glow: string; }
interface NavGroup { label: string; labelAr: string; items: NavItem[]; }

const navGroups: NavGroup[] = [
  {
    label: 'Main', labelAr: 'الرئيسية',
    items: [
      { title: 'Dashboard', titleAr: 'لوحة التحكم', url: '/', icon: HeartPulse, gradient: 'bg-gradient-to-br from-rose-600 to-pink-700', glow: 'bg-rose-600/40' },
      { title: 'Patients', titleAr: 'المرضى', url: '/patients', icon: Users, gradient: 'bg-gradient-to-br from-blue-600 to-indigo-700', glow: 'bg-blue-600/40' },
      { title: 'Visits', titleAr: 'الزيارات', url: '/visits', icon: ClipboardList, gradient: 'bg-gradient-to-br from-emerald-600 to-teal-700', glow: 'bg-emerald-600/40' },
    ],
  },
  {
    label: 'Laboratory', labelAr: 'المختبر',
    items: [
      { title: 'Test Request', titleAr: 'طلب فحص', url: '/test-request', icon: FlaskConical, gradient: 'bg-gradient-to-br from-violet-600 to-purple-700', glow: 'bg-violet-600/40' },
      { title: 'Test Management', titleAr: 'إدارة الفحوصات', url: '/test-management', icon: FlaskConical, gradient: 'bg-gradient-to-br from-cyan-600 to-sky-700', glow: 'bg-cyan-600/40' },
      { title: 'Results History', titleAr: 'سجل النتائج', url: '/results', icon: History, gradient: 'bg-gradient-to-br from-amber-600 to-orange-700', glow: 'bg-amber-600/40' },
      { title: 'Analyzers', titleAr: 'أجهزة التحليل', url: '/analyzers', icon: Activity, gradient: 'bg-gradient-to-br from-cyan-600 to-blue-700', glow: 'bg-cyan-600/40' },
    ],
  },
  {
    label: 'Management', labelAr: 'الإدارة',
    items: [
      { title: 'Doctors', titleAr: 'الأطباء', url: '/doctors', icon: Stethoscope, gradient: 'bg-gradient-to-br from-teal-600 to-green-700', glow: 'bg-teal-600/40' },
      { title: 'Laboratories', titleAr: 'المختبرات', url: '/laboratories', icon: Building2, gradient: 'bg-gradient-to-br from-slate-600 to-gray-700', glow: 'bg-slate-600/40' },
      { title: 'Inventory', titleAr: 'المخزون', url: '/inventory', icon: Package, gradient: 'bg-gradient-to-br from-lime-600 to-green-700', glow: 'bg-lime-600/40' },
      { title: 'Accounts', titleAr: 'الحسابات', url: '/accounts', icon: Wallet, gradient: 'bg-gradient-to-br from-emerald-700 to-green-800', glow: 'bg-emerald-700/40' },
      { title: 'Invoice', titleAr: 'الفاتورة', url: '/invoice', icon: Receipt, gradient: 'bg-gradient-to-br from-amber-600 to-yellow-700', glow: 'bg-amber-600/40' },
    ],
  },
  {
    label: 'System', labelAr: 'النظام',
    items: [
      { title: 'Reports', titleAr: 'التقارير', url: '/reports', icon: FileText, gradient: 'bg-gradient-to-br from-fuchsia-600 to-pink-700', glow: 'bg-fuchsia-600/40' },
      { title: 'Statistics', titleAr: 'الإحصائيات', url: '/statistics', icon: BarChart3, gradient: 'bg-gradient-to-br from-sky-600 to-blue-700', glow: 'bg-sky-600/40' },
      { title: 'Users', titleAr: 'المستخدمين', url: '/users', icon: UserCog, gradient: 'bg-gradient-to-br from-indigo-600 to-violet-700', glow: 'bg-indigo-600/40' },
      { title: 'Tools', titleAr: 'الأدوات', url: '/tools', icon: Timer, gradient: 'bg-gradient-to-br from-orange-600 to-red-700', glow: 'bg-orange-600/40' },
      { title: 'Settings', titleAr: 'الإعدادات', url: '/settings', icon: Settings, gradient: 'bg-gradient-to-br from-gray-600 to-zinc-700', glow: 'bg-gray-600/40' },
    ],
  },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === 'collapsed';
  const { logout } = useAuth();
  const { settings } = useData();
  const { isDark, toggle, t, language } = useTheme();

  return (
    <Sidebar collapsible="icon" side={language === 'ar' ? 'right' : 'left'} className="border-r-0">
      <SidebarContent className="bg-sidebar overflow-y-auto scrollbar-thin">
        {/* Logo */}
        <div className="p-3 flex items-center gap-3 border-b border-sidebar-border shrink-0">
          {settings.labLogo ? (
            <img src={settings.labLogo} alt="" className="w-9 h-9 rounded-lg object-cover shrink-0" />
          ) : (
            <div className="w-9 h-9 rounded-lg bg-sidebar-primary flex items-center justify-center shrink-0">
              <Microscope className="w-5 h-5 text-sidebar-primary-foreground" />
            </div>
          )}
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-xs font-heading font-bold text-sidebar-accent-foreground truncate">
                {settings.labName || t('Lab System', 'نظام المختبر')}
              </p>
              <p className="text-[10px] text-sidebar-foreground/60">LMS</p>
            </div>
          )}
        </div>

        {navGroups.map((group) => (
          <SidebarGroup key={group.label} className="py-1">
            {collapsed ? (
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.items.map((item) => (
                    <SidebarMenuItem key={item.url}>
                      <SidebarMenuButton asChild>
                        <NavLink
                          to={item.url}
                          end={item.url === '/'}
                          className="flex items-center justify-center p-2 rounded-lg text-sidebar-foreground hover:bg-sidebar-accent hover:scale-110 transition-all duration-200"
                          activeClassName="bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary shadow-lg"
                        >
                          <NavIcon3D icon={item.icon} gradient={item.gradient} glow={item.glow} size="large" />
                        </NavLink>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            ) : (
              <Collapsible defaultOpen className="group/collapsible">
                <CollapsibleTrigger className="flex items-center justify-between w-full px-3 py-1.5 text-[10px] uppercase tracking-wider font-semibold text-sidebar-foreground/50 hover:text-sidebar-foreground/70 transition-colors">
                  {t(group.label, group.labelAr)}
                  <ChevronDown className="w-3 h-3 transition-transform duration-200 group-data-[state=closed]/collapsible:rotate-[-90deg]" />
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <SidebarGroupContent>
                    <SidebarMenu>
                      {group.items.map((item) => (
                        <SidebarMenuItem key={item.url}>
                          <SidebarMenuButton asChild>
                            <NavLink
                              to={item.url}
                              end={item.url === '/'}
                              className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-sidebar-foreground hover:bg-sidebar-accent hover:translate-x-1 hover:shadow-md transition-all duration-200 text-[13px] group/navitem"
                              activeClassName="bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary hover:translate-x-0 shadow-lg"
                            >
                              <NavIcon3D icon={item.icon} gradient={item.gradient} glow={item.glow} />
                              <span className="group-hover/navitem:text-sidebar-accent-foreground transition-colors">{t(item.title, item.titleAr)}</span>
                            </NavLink>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      ))}
                    </SidebarMenu>
                  </SidebarGroupContent>
                </CollapsibleContent>
              </Collapsible>
            )}
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="bg-sidebar border-t border-sidebar-border p-2 space-y-1 shrink-0">
        <button
          onClick={toggle}
          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sidebar-foreground hover:bg-sidebar-accent hover:translate-x-0.5 hover:shadow-md transition-all duration-200 w-full text-xs"
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          {!collapsed && <span>{isDark ? t('Light Mode', 'الوضع الفاتح') : t('Night Mode', 'الوضع الداكن')}</span>}
        </button>
        <button
          onClick={logout}
          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-destructive hover:bg-destructive/10 hover:translate-x-0.5 hover:shadow-md transition-all duration-200 w-full text-xs"
        >
          <LogOut className="w-4 h-4" />
          {!collapsed && <span>{t('Logout', 'تسجيل الخروج')}</span>}
        </button>
      </SidebarFooter>
    </Sidebar>
  );
}
