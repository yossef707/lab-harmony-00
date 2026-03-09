import React from 'react';
import { useData } from '@/contexts/DataContext';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { Users, FlaskConical, CheckCircle, TrendingUp, ClipboardList, Stethoscope, Package, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function Dashboard() {
  const { patients, visits, tests, categories, inventory } = useData();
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
    { label: t('Patients Today', 'مرضى اليوم'), value: todayPatients, icon: Users, color: 'text-primary', bg: 'bg-primary/10' },
    { label: t('Tests Requested', 'فحوصات مطلوبة'), value: todayTests, icon: FlaskConical, color: 'text-accent', bg: 'bg-accent/10' },
    { label: t('Completed', 'مكتملة'), value: completedToday, icon: CheckCircle, color: 'text-success', bg: 'bg-success/10' },
    { label: t('Revenue Today', 'إيرادات اليوم'), value: `${currSymbol} ${displayRevenue}`, icon: TrendingUp, color: 'text-warning', bg: 'bg-warning/10' },
  ];

  const quickActions = [
    { label: t('Register Patient', 'تسجيل مريض'), icon: Users, path: '/patients' },
    { label: t('New Visit', 'زيارة جديدة'), icon: ClipboardList, path: '/visits' },
    { label: t('Test Request', 'طلب فحص'), icon: FlaskConical, path: '/test-request' },
    { label: t('Doctors', 'الأطباء'), icon: Stethoscope, path: '/doctors' },
    { label: t('Inventory', 'المخزون'), icon: Package, path: '/inventory' },
    { label: t('Settings', 'الإعدادات'), icon: Settings, path: '/settings' },
  ];

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t('Good Morning', 'صباح الخير');
    if (hour < 17) return t('Good Afternoon', 'مساء الخير');
    return t('Good Evening', 'مساء الخير');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {user?.photo ? (
            <img src={user.photo} alt="" className="w-14 h-14 rounded-full object-cover border-2 border-primary/30 shadow-sm" />
          ) : (
            <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center text-primary font-heading font-bold text-xl shadow-sm">
              {user?.fullName?.charAt(0) || 'A'}
            </div>
          )}
          <div>
            <h1 className="page-header">{getGreeting()}, {user?.fullName} 👋</h1>
            <p className="text-muted-foreground text-sm mt-0.5">{t('Dashboard', 'لوحة التحكم')} — {new Date().toLocaleDateString(t('en', 'ar') === 'ar' ? 'ar-SA' : 'en', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => (
          <div key={s.label} className="stat-card flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl ${s.bg} flex items-center justify-center`}>
              <s.icon className={`w-6 h-6 ${s.color}`} />
            </div>
            <div>
              <p className="text-2xl font-bold font-heading text-foreground">{s.value}</p>
              <p className="text-sm text-muted-foreground">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card rounded-xl border border-border/50 p-5">
          <h3 className="font-heading font-semibold text-foreground mb-4">{t('Weekly Activity', 'النشاط الأسبوعي')}</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={last7Days}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
              <YAxis tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
              <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid hsl(var(--border))' }} />
              <Bar dataKey="patients" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name={t('Patients', 'المرضى')} />
              <Bar dataKey="tests" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} name={t('Tests', 'الفحوصات')} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-card rounded-xl border border-border/50 p-5">
          <h3 className="font-heading font-semibold text-foreground mb-4">{t('Tests by Category', 'الفحوصات حسب الفئة')}</h3>
          {catData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={catData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, value }) => `${name}: ${value}`}>
                  {catData.map((entry, i) => (
                    <Cell key={i} fill={entry.color || COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-muted-foreground text-sm">{t('No test data yet', 'لا توجد بيانات فحوصات بعد')}</div>
          )}
        </div>
      </div>

      <div>
        <h3 className="font-heading font-semibold text-foreground mb-3">{t('Quick Actions', 'إجراءات سريعة')}</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {quickActions.map(a => (
            <button
              key={a.path}
              onClick={() => navigate(a.path)}
              className="stat-card flex flex-col items-center gap-2 py-4 cursor-pointer hover:border-primary/30"
            >
              <a.icon className="w-6 h-6 text-primary" />
              <span className="text-sm font-medium text-foreground">{a.label}</span>
            </button>
          ))}
        </div>
      </div>

      {lowStock.length > 0 && (
        <div className="bg-warning/10 border border-warning/30 rounded-xl p-4">
          <h3 className="font-heading font-semibold text-warning mb-2">⚠️ {t('Low Stock Alert', 'تنبيه نقص المخزون')}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {lowStock.map(item => (
              <div key={item.id} className="text-sm text-foreground">
                <span className="font-medium">{item.name}</span>: {item.quantity} {item.unit} {t('remaining', 'متبقي')} ({t('min', 'الحد الأدنى')}: {item.minQuantity})
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
