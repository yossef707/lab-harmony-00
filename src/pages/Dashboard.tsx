import React from 'react';
import { useData } from '@/contexts/DataContext';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { Users, FlaskConical, CheckCircle, TrendingUp, ClipboardList, Stethoscope, Package, Settings, Activity, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import { LucideIcon } from 'lucide-react';

interface StatIcon3DProps {
  icon: LucideIcon;
  gradient: string;
  glow: string;
}

function StatIcon3D({ icon: Icon, gradient, glow }: StatIcon3DProps) {
  return (
    <div className={`relative w-14 h-14 rounded-2xl ${gradient} flex items-center justify-center shadow-lg transform-gpu`}>
      <span aria-hidden className={`absolute -inset-1.5 -z-10 rounded-[20px] ${glow} blur-md opacity-60`} />
      <span aria-hidden className="absolute inset-[1px] rounded-[calc(1rem-1px)] bg-white/10 backdrop-blur-sm" />
      <Icon className="relative w-7 h-7 text-white drop-shadow" strokeWidth={2} />
    </div>
  );
}

export default function Dashboard() {
  const { patients, visits, tests, categories, inventory, currentShift } = useData();
  const { user } = useAuth();
  const { t, currency, currencyRate } = useTheme();
  const navigate = useNavigate();
  const today = new Date().toISOString().split('T')[0];

  const todayVisits = visits.filter(v => v.visitDate.startsWith(today));
  const todayPatients = new Set(todayVisits.map(v => v.patientId)).size;
  const todayTests = todayVisits.reduce((sum, v) => sum + v.tests.length, 0);
  const completedToday = todayVisits.filter(v => v.status === 'completed').length;
  const totalRevenue = todayVisits.reduce((sum, v) => sum + v.totalAmount, 0);
  const displayRevenue = currency === 'USD' ? (totalRevenue / (currencyRate || 1)).toFixed(2) : totalRevenue;
  const currSymbol = currency === 'USD' ? '$' : 'SDG';

  const lowStock = inventory.filter(i => i.quantity <= i.minQuantity);

  const weekLocale = t('en', 'ar');
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toISOString().split('T')[0];
    const dayVisits = visits.filter(v => v.visitDate.startsWith(dateStr));
    return {
      day: d.toLocaleDateString(weekLocale === 'ar' ? 'ar-SA' : 'en', { weekday: 'short' }),
      patients: new Set(dayVisits.map(v => v.patientId)).size,
      tests: dayVisits.reduce((s, v) => s + v.tests.length, 0),
      revenue: dayVisits.reduce((s, v) => s + v.totalAmount, 0),
    };
  });

  const catData = categories.map(c => ({
    name: c.name,
    value: visits.reduce((sum, v) => sum + v.tests.filter(tt => {
      const test = tests.find(ttt => ttt.id === tt.testId);
      return test?.categoryId === c.id;
    }).length, 0),
    color: c.color,
  })).filter(c => c.value > 0);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#ec4899', '#06b6d4'];

  const stats = [
    { label: t('Patients Today', 'مرضى اليوم'), value: todayPatients, icon: Users, gradient: 'bg-gradient-to-br from-blue-500 to-indigo-600', glow: 'bg-blue-500/40', change: '+12%' },
    { label: t('Tests Requested', 'فحوصات مطلوبة'), value: todayTests, icon: FlaskConical, gradient: 'bg-gradient-to-br from-emerald-500 to-teal-600', glow: 'bg-emerald-500/40', change: '+8%' },
    { label: t('Completed', 'مكتملة'), value: completedToday, icon: CheckCircle, gradient: 'bg-gradient-to-br from-violet-500 to-purple-600', glow: 'bg-violet-500/40', change: '+5%' },
    { label: t('Revenue Today', 'إيرادات اليوم'), value: `${currSymbol} ${displayRevenue}`, icon: TrendingUp, gradient: 'bg-gradient-to-br from-amber-500 to-orange-600', glow: 'bg-amber-500/40', change: '+15%' },
  ];

  const quickActions = [
    { label: t('Register Patient', 'تسجيل مريض'), icon: Users, path: '/patients', gradient: 'bg-gradient-to-br from-blue-500 to-indigo-600', glow: 'bg-blue-500/30' },
    { label: t('New Visit', 'زيارة جديدة'), icon: ClipboardList, path: '/visits', gradient: 'bg-gradient-to-br from-emerald-500 to-teal-600', glow: 'bg-emerald-500/30' },
    { label: t('Test Request', 'طلب فحص'), icon: FlaskConical, path: '/test-request', gradient: 'bg-gradient-to-br from-violet-500 to-purple-600', glow: 'bg-violet-500/30' },
    { label: t('Doctors', 'الأطباء'), icon: Stethoscope, path: '/doctors', gradient: 'bg-gradient-to-br from-teal-500 to-green-600', glow: 'bg-teal-500/30' },
    { label: t('Inventory', 'المخزون'), icon: Package, path: '/inventory', gradient: 'bg-gradient-to-br from-orange-500 to-red-600', glow: 'bg-orange-500/30' },
    { label: t('Settings', 'الإعدادات'), icon: Settings, path: '/settings', gradient: 'bg-gradient-to-br from-gray-500 to-zinc-600', glow: 'bg-gray-500/30' },
  ];

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t('Good Morning', 'صباح الخير');
    if (hour < 17) return t('Good Afternoon', 'مساء الخير');
    return t('Good Evening', 'مساء الخير');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {user?.photo ? (
            <img src={user.photo} alt="" className="w-14 h-14 rounded-2xl object-cover border-2 border-primary/20 shadow-lg" />
          ) : (
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-heading font-bold text-xl shadow-lg">
              {user?.fullName?.charAt(0) || 'A'}
            </div>
          )}
          <div>
            <h1 className="page-header">{getGreeting()}, {user?.fullName} 👋</h1>
            <p className="text-muted-foreground text-sm mt-0.5">{t('Dashboard', 'لوحة التحكم')} — {new Date().toLocaleDateString(t('en', 'ar') === 'ar' ? 'ar-SA' : 'en', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
        </div>
        {currentShift && (
          <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-success/10 border border-success/30">
            <Activity className="w-4 h-4 text-success animate-pulse" />
            <span className="text-sm font-semibold text-success">
              {currentShift.type === 'morning' ? '☀️' : '🌙'} {t('Shift Active', 'الوردية نشطة')} — #{currentShift.patientCount}
            </span>
          </div>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => (
          <div key={s.label} className="relative bg-card rounded-2xl border border-border/50 shadow-sm p-5 overflow-hidden hover:shadow-lg transition-all duration-300 group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-primary/5 to-transparent rounded-bl-full" />
            <div className="flex items-start justify-between relative">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground font-medium">{s.label}</p>
                <p className="text-3xl font-bold font-heading text-foreground">{s.value}</p>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-success bg-success/10 px-2 py-0.5 rounded-full">
                  <TrendingUp className="w-3 h-3" /> {s.change}
                </span>
              </div>
              <StatIcon3D icon={s.icon} gradient={s.gradient} glow={s.glow} />
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Activity - Area Chart */}
        <div className="lg:col-span-2 bg-card rounded-2xl border border-border/50 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-heading font-semibold text-foreground text-lg">{t('Weekly Activity', 'النشاط الأسبوعي')}</h3>
              <p className="text-sm text-muted-foreground mt-0.5">{t('Patients & tests over 7 days', 'المرضى والفحوصات خلال 7 أيام')}</p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-primary" /> {t('Patients', 'المرضى')}</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-accent" /> {t('Tests', 'الفحوصات')}</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={last7Days}>
              <defs>
                <linearGradient id="gradPatients" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="gradTests" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(var(--accent))" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="hsl(var(--accent))" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid hsl(var(--border))', boxShadow: '0 8px 32px -4px rgba(0,0,0,0.1)' }} />
              <Area type="monotone" dataKey="patients" stroke="hsl(var(--primary))" strokeWidth={2.5} fill="url(#gradPatients)" name={t('Patients', 'المرضى')} />
              <Area type="monotone" dataKey="tests" stroke="hsl(var(--accent))" strokeWidth={2.5} fill="url(#gradTests)" name={t('Tests', 'الفحوصات')} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="bg-card rounded-2xl border border-border/50 p-6 shadow-sm">
          <h3 className="font-heading font-semibold text-foreground text-lg mb-1">{t('Tests by Category', 'الفحوصات حسب الفئة')}</h3>
          <p className="text-sm text-muted-foreground mb-4">{t('Distribution overview', 'نظرة عامة على التوزيع')}</p>
          {catData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={catData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} cornerRadius={4}>
                    {catData.map((entry, i) => (
                      <Cell key={i} fill={entry.color || COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2 mt-2">
                {catData.slice(0, 4).map((c, i) => (
                  <div key={i} className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c.color || COLORS[i % COLORS.length] }} />
                      <span className="text-muted-foreground truncate">{c.name}</span>
                    </span>
                    <span className="font-semibold text-foreground">{c.value}</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-muted-foreground text-sm">{t('No test data yet', 'لا توجد بيانات فحوصات بعد')}</div>
          )}
        </div>
      </div>

      {/* Revenue Mini Bar Chart */}
      <div className="bg-card rounded-2xl border border-border/50 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-heading font-semibold text-foreground text-lg">{t('Revenue Trend', 'اتجاه الإيرادات')}</h3>
            <p className="text-sm text-muted-foreground">{t('Last 7 days', 'آخر 7 أيام')}</p>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={last7Days}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
            <XAxis dataKey="day" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid hsl(var(--border))' }} />
            <Bar dataKey="revenue" fill="hsl(var(--warning))" radius={[6, 6, 0, 0]} name={t('Revenue', 'الإيرادات')} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Quick Actions */}
      <div>
        <h3 className="font-heading font-semibold text-foreground text-lg mb-3">{t('Quick Actions', 'إجراءات سريعة')}</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {quickActions.map(a => (
            <button
              key={a.path}
              onClick={() => navigate(a.path)}
              className="relative bg-card rounded-2xl border border-border/50 flex flex-col items-center gap-3 py-5 cursor-pointer hover:shadow-lg hover:border-primary/30 transition-all duration-300 group overflow-hidden"
            >
              <div className="absolute top-0 left-0 right-0 h-1 opacity-0 group-hover:opacity-100 transition-opacity" style={{ background: 'linear-gradient(90deg, hsl(var(--primary)), hsl(var(--accent)))' }} />
              <div className={`relative w-11 h-11 rounded-xl ${a.gradient} flex items-center justify-center shadow-md`}>
                <span aria-hidden className={`absolute -inset-1 -z-10 rounded-2xl ${a.glow} blur-sm opacity-50`} />
                <a.icon className="w-5 h-5 text-white drop-shadow" />
              </div>
              <span className="text-sm font-medium text-foreground">{a.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Low Stock Alert */}
      {lowStock.length > 0 && (
        <div className="bg-gradient-to-r from-warning/10 via-warning/5 to-transparent border border-warning/30 rounded-2xl p-5">
          <h3 className="font-heading font-semibold text-warning mb-3 flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-md">
              <Package className="w-4 h-4 text-white" />
            </span>
            {t('Low Stock Alert', 'تنبيه نقص المخزون')}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {lowStock.map(item => (
              <div key={item.id} className="text-sm text-foreground bg-card/50 rounded-lg p-2.5 border border-warning/20">
                <span className="font-medium">{item.name}</span>: {item.quantity} {item.unit} {t('remaining', 'متبقي')} ({t('min', 'الحد الأدنى')}: {item.minQuantity})
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
