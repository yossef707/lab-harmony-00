import React, { useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { useTheme } from '@/contexts/ThemeContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

export default function Statistics() {
  const { visits, patients, tests, categories } = useData();
  const { t, currency, currencyRate } = useTheme();
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('daily');

  const currSymbol = currency === 'USD' ? '$' : 'SDG';
  const convertPrice = (amount: number) => currency === 'USD' ? (amount / (currencyRate || 1)).toFixed(2) : amount;

  const dailyData = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (13 - i));
    const ds = d.toISOString().split('T')[0];
    const dv = visits.filter(v => v.visitDate.startsWith(ds));
    return { label: d.toLocaleDateString('en', { month: 'short', day: 'numeric' }), patients: new Set(dv.map(v => v.patientId)).size, tests: dv.reduce((s, v) => s + v.tests.length, 0), revenue: dv.reduce((s, v) => s + v.totalAmount, 0) };
  });

  const weeklyData = Array.from({ length: 8 }, (_, i) => {
    const start = new Date(); start.setDate(start.getDate() - (7 - i) * 7);
    const end = new Date(start); end.setDate(end.getDate() + 7);
    const wv = visits.filter(v => { const d = new Date(v.visitDate); return d >= start && d < end; });
    return { label: `${t('W', 'أ')}${8 - i}`, patients: new Set(wv.map(v => v.patientId)).size, tests: wv.reduce((s, v) => s + v.tests.length, 0), revenue: wv.reduce((s, v) => s + v.totalAmount, 0) };
  });

  const monthlyData = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(); d.setMonth(d.getMonth() - (5 - i));
    const ms = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const mv = visits.filter(v => v.visitDate.startsWith(ms));
    return { label: d.toLocaleDateString('en', { month: 'short' }), patients: new Set(mv.map(v => v.patientId)).size, tests: mv.reduce((s, v) => s + v.tests.length, 0), revenue: mv.reduce((s, v) => s + v.totalAmount, 0) };
  });

  const data = period === 'daily' ? dailyData : period === 'weekly' ? weeklyData : monthlyData;

  const now = new Date();
  const todayVisits = visits.filter(v => v.visitDate.startsWith(now.toISOString().split('T')[0]));
  const morningCount = todayVisits.filter(v => new Date(v.visitDate).getHours() < 12).length;
  const eveningCount = todayVisits.length - morningCount;

  const testCounts: Record<string, number> = {};
  visits.forEach(v => v.tests.forEach(tt => { testCounts[tt.testName] = (testCounts[tt.testName] || 0) + 1; }));
  const topTests = Object.entries(testCounts).sort((a, b) => b[1] - a[1]).slice(0, 10);

  const totalRevenue = visits.reduce((s, v) => s + v.totalAmount, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="page-header">{t('Statistics & Reports', 'الإحصائيات والتقارير')}</h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="stat-card text-center">
          <p className="text-3xl font-bold font-heading text-foreground">{patients.length}</p>
          <p className="text-sm text-muted-foreground">{t('Total Patients', 'إجمالي المرضى')}</p>
        </div>
        <div className="stat-card text-center">
          <p className="text-3xl font-bold font-heading text-foreground">{visits.length}</p>
          <p className="text-sm text-muted-foreground">{t('Total Visits', 'إجمالي الزيارات')}</p>
        </div>
        <div className="stat-card text-center">
          <p className="text-3xl font-bold font-heading text-foreground">{currSymbol} {convertPrice(totalRevenue)}</p>
          <p className="text-sm text-muted-foreground">{t('Total Revenue', 'إجمالي الإيرادات')}</p>
        </div>
      </div>

      <div className="bg-card rounded-xl border border-border p-4">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <h3 className="font-heading font-semibold text-foreground">{t('Activity Overview', 'نظرة عامة على النشاط')}</h3>
          <div className="flex gap-2">
            {([{ key: 'daily' as const, label: t('Daily', 'يومي') }, { key: 'weekly' as const, label: t('Weekly', 'أسبوعي') }, { key: 'monthly' as const, label: t('Monthly', 'شهري') }]).map(p => (
              <button key={p.key} onClick={() => setPeriod(p.key)} className={`px-3 py-1 rounded-lg text-sm font-medium ${period === p.key ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>{p.label}</button>
            ))}
          </div>
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
            <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
            <Tooltip />
            <Bar dataKey="patients" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name={t('Patients', 'المرضى')} />
            <Bar dataKey="tests" fill="hsl(var(--accent))" radius={[4, 4, 0, 0]} name={t('Tests', 'الفحوصات')} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card rounded-xl border border-border p-4">
          <h3 className="font-heading font-semibold text-foreground mb-4">{t('Shift Distribution (Today)', 'توزيع الورديات (اليوم)')}</h3>
          <div className="flex gap-4">
            <div className="flex-1 text-center p-4 rounded-lg bg-primary/5">
              <p className="text-2xl font-bold text-primary">{morningCount}</p>
              <p className="text-sm text-muted-foreground">{t('Morning', 'صباحي')}</p>
            </div>
            <div className="flex-1 text-center p-4 rounded-lg bg-accent/5">
              <p className="text-2xl font-bold text-accent">{eveningCount}</p>
              <p className="text-sm text-muted-foreground">{t('Evening', 'مسائي')}</p>
            </div>
          </div>
        </div>

        <div className="bg-card rounded-xl border border-border p-4">
          <h3 className="font-heading font-semibold text-foreground mb-4">{t('Top Requested Tests', 'أكثر الفحوصات طلباً')}</h3>
          <div className="space-y-2">
            {topTests.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">{t('No data', 'لا توجد بيانات')}</p>
            ) : topTests.map(([name, count], i) => (
              <div key={name} className="flex items-center justify-between">
                <span className="text-sm text-foreground">{i + 1}. {name}</span>
                <span className="text-sm font-medium text-primary">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-card rounded-xl border border-border p-4">
        <h3 className="font-heading font-semibold text-foreground mb-4">{t('Revenue Trend', 'اتجاه الإيرادات')}</h3>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
            <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
            <Tooltip />
            <Line type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} name={t('Revenue', 'الإيرادات')} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
