import React from 'react';
import {
  HeartPulse, Users, FlaskConical, ClipboardList, Stethoscope,
  Building2, Package, BarChart3, Wallet, Settings, UserCog,
  History, Timer, Moon, Sun, LogOut, FileText,
  Activity, LucideIcon, ChevronDown, Receipt,
  Trash2, Info, HelpCircle, Percent, Filter, Home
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

interface NavItem { title: string; titleAr: string; url: string; icon: LucideIcon; }
interface NavGroup { label: string; labelAr: string; items: NavItem[]; }

const navGroups: NavGroup[] = [
  {
    label: 'Main', labelAr: 'الرئيسية',
    items: [
      { title: 'Home', titleAr: 'الرئيسية', url: '/home', icon: Home },
      { title: 'Dashboard', titleAr: 'لوحة التحكم', url: '/dashboard', icon: HeartPulse },
      { title: 'Patients', titleAr: 'المرضى', url: '/patients', icon: Users },
      { title: 'Visits', titleAr: 'الزيارات', url: '/visits', icon: ClipboardList },
    ],
  },
  {
    label: 'Laboratory', labelAr: 'المختبر',
    items: [
      { title: 'Test Request', titleAr: 'طلب فحص', url: '/test-request', icon: FlaskConical },
      { title: 'Test Management', titleAr: 'إدارة الفحوصات', url: '/test-management', icon: FlaskConical },
      { title: 'Results History', titleAr: 'سجل النتائج', url: '/results', icon: History },
      { title: 'Analyzers', titleAr: 'أجهزة التحليل', url: '/analyzers', icon: Activity },
    ],
  },
  {
    label: 'Management', labelAr: 'الإدارة',
    items: [
      { title: 'Doctors', titleAr: 'الأطباء', url: '/doctors', icon: Stethoscope },
      { title: 'Laboratories', titleAr: 'المختبرات', url: '/laboratories', icon: Building2 },
      { title: 'Inventory', titleAr: 'المخزون', url: '/inventory', icon: Package },
      { title: 'Accounts', titleAr: 'الحسابات', url: '/accounts', icon: Wallet },
      { title: 'Invoice', titleAr: 'الفاتورة', url: '/invoice', icon: Receipt },
      { title: 'Commission Reports', titleAr: 'تقارير العمولات', url: '/percentage-reports', icon: Percent },
    ],
  },
  {
    label: 'System', labelAr: 'النظام',
    items: [
      { title: 'Reports', titleAr: 'التقارير', url: '/reports', icon: FileText },
      { title: 'Report Filter', titleAr: 'تصفية التقارير', url: '/report-filter', icon: Filter },
      { title: 'Statistics', titleAr: 'الإحصائيات', url: '/statistics', icon: BarChart3 },
      { title: 'Users', titleAr: 'المستخدمين', url: '/users', icon: UserCog },
      { title: 'Tools', titleAr: 'الأدوات', url: '/tools', icon: Timer },
      { title: 'Deleted Log', titleAr: 'سجل المحذوفات', url: '/log', icon: Trash2 },
      { title: 'Settings', titleAr: 'الإعدادات', url: '/settings', icon: Settings },
    ],
  },
  {
    label: 'Help', labelAr: 'المساعدة',
    items: [
      { title: 'About', titleAr: 'حول التطبيق', url: '/about', icon: Info },
      { title: 'Help', titleAr: 'المساعدة', url: '/help', icon: HelpCircle },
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
    <Sidebar collapsible="icon" side={language === 'ar' ? 'right' : 'left'} className="border-r-0 bg-white dark:bg-sidebar">
      <SidebarContent className="bg-white dark:bg-sidebar overflow-y-auto scrollbar-thin">
        {/* Logo */}
        <div className="p-3 flex items-center gap-3 border-b border-gray-200 dark:border-sidebar-border shrink-0">
          {settings.labLogo ? (
            <img src={settings.labLogo} alt="" className="w-9 h-9 rounded-lg object-contain shrink-0" />
          ) : (
            <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center shrink-0">
              <HeartPulse className="w-5 h-5 text-white" />
            </div>
          )}
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-xs font-heading font-bold text-gray-900 dark:text-sidebar-accent-foreground truncate">
                {settings.labName || t('Lab System', 'نظام المختبر')}
              </p>
              <p className="text-[10px] text-gray-500 dark:text-sidebar-foreground/60">LMS</p>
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
                          className="flex items-center justify-center p-2 rounded-lg text-gray-600 dark:text-sidebar-foreground hover:bg-gray-100 dark:hover:bg-sidebar-accent hover:scale-110 transition-all duration-200"
                          activeClassName="bg-primary text-white hover:bg-primary shadow-lg"
                        >
                          <item.icon className="w-5 h-5" strokeWidth={2} />
                        </NavLink>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            ) : (
              <Collapsible defaultOpen className="group/collapsible">
                <CollapsibleTrigger className="flex items-center justify-between w-full px-3 py-1.5 text-[10px] uppercase tracking-wider font-semibold text-gray-400 dark:text-sidebar-foreground/50 hover:text-gray-600 dark:hover:text-sidebar-foreground/70 transition-colors">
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
                              className="flex items-center gap-3 px-3 py-2 rounded-lg text-gray-700 dark:text-sidebar-foreground hover:bg-gray-100 dark:hover:bg-sidebar-accent hover:translate-x-1 hover:shadow-md transition-all duration-200 text-[13px] group/navitem"
                              activeClassName="bg-primary text-white hover:bg-primary hover:translate-x-0 shadow-lg"
                            >
                              <item.icon className="w-4 h-4" strokeWidth={2} />
                              <span className="group-hover/navitem:text-gray-900 dark:group-hover/navitem:text-sidebar-accent-foreground transition-colors">{t(item.title, item.titleAr)}</span>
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

      <SidebarFooter className="bg-white dark:bg-sidebar border-t border-gray-200 dark:border-sidebar-border p-2 space-y-1 shrink-0">
        <button
          onClick={toggle}
          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-gray-600 dark:text-sidebar-foreground hover:bg-gray-100 dark:hover:bg-sidebar-accent hover:translate-x-0.5 hover:shadow-md transition-all duration-200 w-full text-xs"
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