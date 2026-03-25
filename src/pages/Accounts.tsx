import React, { useState, useMemo } from 'react';
import { useData } from '@/contexts/DataContext';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { 
  DollarSign, Printer, FileDown, Calendar, Users, FlaskConical, 
  Clock, Sun, Moon, TrendingUp, Filter, BarChart3, Stethoscope, CreditCard, Banknote
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

type ViewMode = 'shift' | 'test' | 'user' | 'doctor' | 'payment' | 'overview';
type DateFilter = 'today' | 'month' | 'custom';

export default function Accounts() {
  const { visits, patients, tests, users, doctors, settings } = useData();
  const { user: currentUser } = useAuth();
  const { t, currency, currencyRate } = useTheme();

  const [viewMode, setViewMode] = useState<ViewMode>('overview');
  const [dateFilter, setDateFilter] = useState<DateFilter>('today');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [selectedTest, setSelectedTest] = useState('');
  const [selectedUser, setSelectedUser] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState('');

  const currSymbol = currency === 'USD' ? '$' : 'SDG';
  const convertPrice = (amount: number) => currency === 'USD' ? Number((amount / (currencyRate || 1)).toFixed(2)) : amount;

  const today = new Date().toISOString().split('T')[0];
  const currentMonth = today.substring(0, 7);

  const filteredVisits = useMemo(() => {
    let result = [...visits];
    if (dateFilter === 'today') {
      result = result.filter(v => v.visitDate.startsWith(today));
    } else if (dateFilter === 'month') {
      result = result.filter(v => v.visitDate.startsWith(currentMonth));
    } else if (dateFilter === 'custom') {
      if (customFrom) result = result.filter(v => v.visitDate >= customFrom);
      if (customTo) result = result.filter(v => v.visitDate <= customTo + 'T23:59:59');
    }
    return result;
  }, [visits, dateFilter, today, currentMonth, customFrom, customTo]);

  const totalIncome = filteredVisits.reduce((s, v) => s + (v.totalAmount - (v.discount || 0)), 0);
  const totalPatients = new Set(filteredVisits.map(v => v.patientId)).size;
  const totalTests = filteredVisits.reduce((s, v) => s + v.tests.length, 0);
  const cashIncome = filteredVisits.filter(v => v.paymentMethod !== 'bank').reduce((s, v) => s + (v.totalAmount - (v.discount || 0)), 0);
  const bankIncome = filteredVisits.filter(v => v.paymentMethod === 'bank').reduce((s, v) => s + (v.totalAmount - (v.discount || 0)), 0);

  const shiftData = useMemo(() => {
    const morning = filteredVisits.filter(v => v.shiftType === 'morning' || (!v.shiftType && new Date(v.visitDate).getHours() < 14));
    const evening = filteredVisits.filter(v => v.shiftType === 'evening' || (!v.shiftType && new Date(v.visitDate).getHours() >= 14));
    return [
      { name: t('Morning Shift', 'الوردية الصباحية'), income: morning.reduce((s, v) => s + (v.totalAmount - (v.discount || 0)), 0), patients: new Set(morning.map(v => v.patientId)).size, tests: morning.reduce((s, v) => s + v.tests.length, 0), visits: morning.length, cash: morning.filter(v => v.paymentMethod !== 'bank').reduce((s, v) => s + (v.totalAmount - (v.discount || 0)), 0), bank: morning.filter(v => v.paymentMethod === 'bank').reduce((s, v) => s + (v.totalAmount - (v.discount || 0)), 0) },
      { name: t('Evening Shift', 'الوردية المسائية'), income: evening.reduce((s, v) => s + (v.totalAmount - (v.discount || 0)), 0), patients: new Set(evening.map(v => v.patientId)).size, tests: evening.reduce((s, v) => s + v.tests.length, 0), visits: evening.length, cash: evening.filter(v => v.paymentMethod !== 'bank').reduce((s, v) => s + (v.totalAmount - (v.discount || 0)), 0), bank: evening.filter(v => v.paymentMethod === 'bank').reduce((s, v) => s + (v.totalAmount - (v.discount || 0)), 0) },
    ];
  }, [filteredVisits, t]);

  const testIncomeData = useMemo(() => {
    const testMap: Record<string, { name: string; income: number; count: number }> = {};
    filteredVisits.forEach(v => {
      v.tests.forEach(tt => {
        if (!testMap[tt.testId]) testMap[tt.testId] = { name: tt.testName, income: 0, count: 0 };
        testMap[tt.testId].income += tt.price;
        testMap[tt.testId].count += 1;
      });
    });
    return Object.values(testMap).sort((a, b) => b.income - a.income);
  }, [filteredVisits]);

  const userIncomeData = useMemo(() => {
    const userMap: Record<string, { name: string; income: number; visits: number; tests: number; cash: number; bank: number }> = {};
    filteredVisits.forEach(v => {
      const userName = v.createdByName || t('Unknown User', 'مستخدم غير معروف');
      const userId = v.createdBy || 'unknown';
      if (!userMap[userId]) userMap[userId] = { name: userName, income: 0, visits: 0, tests: 0, cash: 0, bank: 0 };
      const net = v.totalAmount - (v.discount || 0);
      userMap[userId].income += net;
      userMap[userId].visits += 1;
      userMap[userId].tests += v.tests.length;
      if (v.paymentMethod === 'bank') userMap[userId].bank += net;
      else userMap[userId].cash += net;
    });
    return Object.values(userMap).sort((a, b) => b.income - a.income);
  }, [filteredVisits, t]);

  const doctorIncomeData = useMemo(() => {
    const docMap: Record<string, { name: string; income: number; visits: number; tests: number }> = {};
    filteredVisits.forEach(v => {
      const docName = v.referringDoctor || t('No Doctor', 'بدون طبيب');
      if (!docMap[docName]) docMap[docName] = { name: docName, income: 0, visits: 0, tests: 0 };
      docMap[docName].income += v.totalAmount - (v.discount || 0);
      docMap[docName].visits += 1;
      docMap[docName].tests += v.tests.length;
    });
    return Object.values(docMap).sort((a, b) => b.income - a.income);
  }, [filteredVisits, t]);

  const selectedTestData = selectedTest ? testIncomeData.find(td => td.name === selectedTest) : null;
  const selectedUserData = selectedUser ? userIncomeData.find(ud => ud.name === selectedUser) : null;
  const selectedDoctorData = selectedDoctor ? doctorIncomeData.find(dd => dd.name === selectedDoctor) : null;

  const COLORS = ['#1d4ed8', '#059669', '#d97706', '#7c3aed', '#dc2626', '#db2777', '#0891b2', '#ea580c'];

  const getDateTitle = () => {
    if (dateFilter === 'today') return new Date().toLocaleDateString(t('en', 'ar') === 'ar' ? 'ar-SA' : 'en', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    if (dateFilter === 'month') return new Date().toLocaleDateString(t('en', 'ar') === 'ar' ? 'ar-SA' : 'en', { year: 'numeric', month: 'long' });
    if (customFrom && customTo) return `${customFrom} → ${customTo}`;
    if (customFrom) return `${t('From', 'من')} ${customFrom}`;
    if (customTo) return `${t('To', 'إلى')} ${customTo}`;
    return t('All Time', 'كل الوقت');
  };

  const handlePrint = () => {
    const w = window.open('', '_blank', 'width=900,height=700');
    if (!w) return;

    // Build sections based on current view
    let sections = '';
    
    const shiftRows = shiftData.map(s => `<tr><td>${s.name}</td><td>${s.visits}</td><td>${s.patients}</td><td>${s.tests}</td><td><span class="cash">${currSymbol} ${convertPrice(s.cash)}</span></td><td><span class="bank">${currSymbol} ${convertPrice(s.bank)}</span></td><td class="bold">${currSymbol} ${convertPrice(s.income)}</td></tr>`).join('');
    const testRows = testIncomeData.slice(0, 20).map((td, i) => `<tr><td>${i + 1}</td><td>${td.name}</td><td>${td.count}</td><td class="bold">${currSymbol} ${convertPrice(td.income)}</td></tr>`).join('');
    const userRows = userIncomeData.map((ud, i) => `<tr><td>${i + 1}</td><td>${ud.name}</td><td>${ud.visits}</td><td>${ud.tests}</td><td><span class="cash">${currSymbol} ${convertPrice(ud.cash)}</span></td><td><span class="bank">${currSymbol} ${convertPrice(ud.bank)}</span></td><td class="bold">${currSymbol} ${convertPrice(ud.income)}</td></tr>`).join('');
    const doctorRows = doctorIncomeData.map((dd, i) => `<tr><td>${i + 1}</td><td>${dd.name}</td><td>${dd.visits}</td><td>${dd.tests}</td><td class="bold">${currSymbol} ${convertPrice(dd.income)}</td></tr>`).join('');

    if (viewMode === 'overview' || viewMode === 'shift') {
      sections += `<div class="section"><h2>☀️🌙 ${t('Income by Shift', 'الدخل حسب الوردية')}</h2><table><tr><th>${t('Shift', 'الوردية')}</th><th>${t('Visits', 'الزيارات')}</th><th>${t('Patients', 'المرضى')}</th><th>${t('Tests', 'الفحوصات')}</th><th>${t('Cash', 'نقدي')}</th><th>${t('Bank', 'بنكي')}</th><th>${t('Total', 'المجموع')}</th></tr>${shiftRows}</table></div>`;
    }
    if (viewMode === 'overview' || viewMode === 'test') {
      sections += `<div class="section"><h2>🧪 ${t('Income by Test', 'الدخل حسب الفحص')}</h2><table><tr><th>#</th><th>${t('Test', 'الفحص')}</th><th>${t('Count', 'العدد')}</th><th>${t('Income', 'الدخل')}</th></tr>${testRows}</table></div>`;
    }
    if (viewMode === 'overview' || viewMode === 'user') {
      sections += `<div class="section"><h2>👤 ${t('Income by User', 'الدخل حسب المستخدم')}</h2><table><tr><th>#</th><th>${t('User', 'المستخدم')}</th><th>${t('Visits', 'الزيارات')}</th><th>${t('Tests', 'الفحوصات')}</th><th>${t('Cash', 'نقدي')}</th><th>${t('Bank', 'بنكي')}</th><th>${t('Total', 'المجموع')}</th></tr>${userRows}</table></div>`;
    }
    if (viewMode === 'overview' || viewMode === 'doctor') {
      sections += `<div class="section"><h2>🩺 ${t('Income by Doctor', 'الدخل حسب الطبيب')}</h2><table><tr><th>#</th><th>${t('Doctor', 'الطبيب')}</th><th>${t('Visits', 'الزيارات')}</th><th>${t('Tests', 'الفحوصات')}</th><th>${t('Income', 'الدخل')}</th></tr>${doctorRows}</table></div>`;
    }

    w.document.write(`<html><head><title>${t('Financial Report', 'التقرير المالي')}</title>
    <style>
      body{font-family:Arial,sans-serif;max-width:850px;margin:0 auto;padding:20px;direction:${t('ltr', 'rtl')}}
      .header{text-align:center;border-bottom:3px solid #1d4ed8;padding-bottom:15px;margin-bottom:20px}
      .header h1{color:#1d4ed8;font-size:22px;margin:5px 0}
      .header .subtitle{color:#64748b;font-size:14px}
      .header .date{color:#334155;font-size:16px;font-weight:600;margin-top:8px}
      .header .user{color:#64748b;font-size:13px;margin-top:4px}
      .summary{display:flex;gap:12px;margin-bottom:25px;flex-wrap:wrap}
      .summary-card{flex:1;min-width:120px;padding:12px;background:#eff6ff;border-radius:10px;text-align:center;border:1px solid #bfdbfe}
      .summary-card .value{font-size:20px;font-weight:800;color:#1d4ed8}
      .summary-card .label{font-size:11px;color:#64748b;margin-top:4px}
      .summary-card.cash{background:#f0fdf4;border-color:#bbf7d0} .summary-card.cash .value{color:#059669}
      .summary-card.bank{background:#faf5ff;border-color:#e9d5ff} .summary-card.bank .value{color:#7c3aed}
      .section{margin-bottom:25px}
      .section h2{font-size:16px;color:#1d4ed8;border-bottom:2px solid #e5e7eb;padding-bottom:8px;margin-bottom:12px}
      table{width:100%;border-collapse:collapse;font-size:13px;margin-bottom:15px}
      th{background:#1d4ed8;color:white;padding:10px 8px;text-align:${t('left', 'right')}}
      td{padding:8px;border-bottom:1px solid #e5e7eb}
      .bold{font-weight:700}
      .cash{color:#059669;font-weight:600} .bank{color:#7c3aed;font-weight:600}
      .footer{text-align:center;margin-top:30px;font-size:11px;color:#94a3b8;border-top:1px solid #e5e7eb;padding-top:12px}
      @media print{body{margin:0;padding:10px}}
    </style></head><body>
    <div class="header">
      ${settings.labLogo ? `<img src="${settings.labLogo}" style="height:50px;margin-bottom:8px" />` : ''}
      <h1>${settings.labName}</h1>
      <div class="subtitle">${t('Financial Report', 'التقرير المالي')}</div>
      <div class="date">${getDateTitle()}</div>
      <div class="user">${t('Printed by', 'طُبع بواسطة')}: ${currentUser?.fullName || 'Admin'} — ${new Date().toLocaleString()}</div>
    </div>
    <div class="summary">
      <div class="summary-card"><div class="value">${currSymbol} ${convertPrice(totalIncome)}</div><div class="label">${t('Total Income', 'إجمالي الدخل')}</div></div>
      <div class="summary-card cash"><div class="value">${currSymbol} ${convertPrice(cashIncome)}</div><div class="label">${t('Cash', 'نقدي')}</div></div>
      <div class="summary-card bank"><div class="value">${currSymbol} ${convertPrice(bankIncome)}</div><div class="label">${t('Bank', 'بنكي')}</div></div>
      <div class="summary-card"><div class="value">${totalPatients}</div><div class="label">${t('Patients', 'المرضى')}</div></div>
      <div class="summary-card"><div class="value">${totalTests}</div><div class="label">${t('Tests', 'الفحوصات')}</div></div>
    </div>
    ${sections}
    <div class="footer">${settings.labName} — ${t('Financial Report', 'التقرير المالي')} — ${new Date().toLocaleString()}</div>
    <script>setTimeout(()=>window.print(),300)</script></body></html>`);
    w.document.close();
  };

  const viewModes = [
    { key: 'overview' as const, label: t('Overview', 'نظرة عامة'), icon: BarChart3 },
    { key: 'shift' as const, label: t('By Shift', 'حسب الوردية'), icon: Clock },
    { key: 'test' as const, label: t('By Test', 'حسب الفحص'), icon: FlaskConical },
    { key: 'user' as const, label: t('By User', 'حسب المستخدم'), icon: Users },
    { key: 'doctor' as const, label: t('By Doctor', 'حسب الطبيب'), icon: Stethoscope },
    { key: 'payment' as const, label: t('Cash/Bank', 'نقدي/بنكي'), icon: CreditCard },
  ];

  const dateFilters = [
    { key: 'today' as const, label: t('Today', 'اليوم') },
    { key: 'month' as const, label: t('This Month', 'هذا الشهر') },
    { key: 'custom' as const, label: t('Custom Date', 'تاريخ مخصص') },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="page-header">{t('Financial Accounts', 'الحسابات المالية')}</h1>
          <p className="text-sm text-muted-foreground mt-1">{getDateTitle()}</p>
        </div>
        <Button onClick={handlePrint} className="gap-2">
          <Printer className="w-4 h-4" /> {t('Print / Export PDF', 'طباعة / تصدير PDF')}
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="relative bg-card rounded-2xl border border-border/50 shadow-sm p-4 overflow-hidden">
          <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-bl from-blue-500/10 to-transparent rounded-bl-full" />
          <p className="text-xs text-muted-foreground">{t('Total Income', 'إجمالي الدخل')}</p>
          <p className="text-2xl font-bold font-heading text-foreground mt-1">{currSymbol} {convertPrice(totalIncome)}</p>
        </div>
        <div className="relative bg-card rounded-2xl border border-success/20 shadow-sm p-4 overflow-hidden">
          <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-bl from-success/10 to-transparent rounded-bl-full" />
          <div className="flex items-center gap-1.5">
            <Banknote className="w-4 h-4 text-success" />
            <p className="text-xs text-muted-foreground">{t('Cash', 'نقدي')}</p>
          </div>
          <p className="text-xl font-bold text-success mt-1">{currSymbol} {convertPrice(cashIncome)}</p>
        </div>
        <div className="relative bg-card rounded-2xl border border-violet-500/20 shadow-sm p-4 overflow-hidden">
          <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-bl from-violet-500/10 to-transparent rounded-bl-full" />
          <div className="flex items-center gap-1.5">
            <CreditCard className="w-4 h-4 text-violet-600" />
            <p className="text-xs text-muted-foreground">{t('Bank', 'بنكي')}</p>
          </div>
          <p className="text-xl font-bold text-violet-600 mt-1">{currSymbol} {convertPrice(bankIncome)}</p>
        </div>
        <div className="relative bg-card rounded-2xl border border-border/50 shadow-sm p-4 overflow-hidden">
          <p className="text-xs text-muted-foreground">{t('Patients', 'المرضى')}</p>
          <p className="text-2xl font-bold font-heading text-foreground mt-1">{totalPatients}</p>
        </div>
        <div className="relative bg-card rounded-2xl border border-border/50 shadow-sm p-4 overflow-hidden">
          <p className="text-xs text-muted-foreground">{t('Tests', 'الفحوصات')}</p>
          <p className="text-2xl font-bold font-heading text-foreground mt-1">{totalTests}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-card rounded-2xl border border-border/50 p-5 space-y-4">
        <div className="flex items-center gap-2 text-foreground font-heading font-semibold">
          <Filter className="w-5 h-5 text-primary" /> {t('Filters', 'التصفية')}
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="text-sm text-muted-foreground self-center mr-2">{t('Period:', 'الفترة:')}</span>
          {dateFilters.map(df => (
            <button key={df.key} onClick={() => setDateFilter(df.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${dateFilter === df.key ? 'bg-primary text-primary-foreground shadow-md' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}>
              {df.label}
            </button>
          ))}
        </div>
        {dateFilter === 'custom' && (
          <div className="flex gap-3 flex-wrap">
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input type="date" value={customFrom} onChange={e => setCustomFrom(e.target.value)} className="pl-10 w-48" />
            </div>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input type="date" value={customTo} onChange={e => setCustomTo(e.target.value)} className="pl-10 w-48" />
            </div>
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          <span className="text-sm text-muted-foreground self-center mr-2">{t('View:', 'العرض:')}</span>
          {viewModes.map(vm => (
            <button key={vm.key} onClick={() => setViewMode(vm.key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${viewMode === vm.key ? 'bg-primary text-primary-foreground shadow-md' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}>
              <vm.icon className="w-4 h-4" /> {vm.label}
            </button>
          ))}
        </div>
      </div>

      {/* Overview */}
      {viewMode === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-card rounded-2xl border border-border/50 p-6 shadow-sm">
            <h3 className="font-heading font-semibold text-foreground text-lg mb-4">{t('Income by Shift', 'الدخل حسب الوردية')}</h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={shiftData.filter(s => s.income > 0)} dataKey="income" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} cornerRadius={4}>
                  <Cell fill="#d97706" />
                  <Cell fill="#4f46e5" />
                </Pie>
                <Tooltip formatter={(val: number) => `${currSymbol} ${convertPrice(val)}`} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-6 mt-2">
              <span className="flex items-center gap-2 text-sm"><Sun className="w-4 h-4 text-amber-600" /> {t('Morning', 'صباحية')}: {currSymbol} {convertPrice(shiftData[0].income)}</span>
              <span className="flex items-center gap-2 text-sm"><Moon className="w-4 h-4 text-indigo-600" /> {t('Evening', 'مسائية')}: {currSymbol} {convertPrice(shiftData[1].income)}</span>
            </div>
          </div>
          <div className="bg-card rounded-2xl border border-border/50 p-6 shadow-sm">
            <h3 className="font-heading font-semibold text-foreground text-lg mb-4">{t('Top Tests by Income', 'أعلى الفحوصات دخلاً')}</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={testIncomeData.slice(0, 8)} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={120} stroke="hsl(var(--muted-foreground))" />
                <Tooltip formatter={(val: number) => `${currSymbol} ${convertPrice(val)}`} />
                <Bar dataKey="income" fill="hsl(var(--primary))" radius={[0, 6, 6, 0]} name={t('Income', 'الدخل')} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Shift View */}
      {viewMode === 'shift' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {shiftData.map((s, i) => (
            <div key={i} className="bg-card rounded-2xl border border-border/50 p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg ${i === 0 ? 'bg-gradient-to-br from-amber-500 to-orange-600' : 'bg-gradient-to-br from-indigo-600 to-violet-700'}`}>
                  {i === 0 ? <Sun className="w-6 h-6 text-white" /> : <Moon className="w-6 h-6 text-white" />}
                </div>
                <div>
                  <h3 className="font-heading font-semibold text-foreground text-lg">{s.name}</h3>
                  <p className="text-sm text-muted-foreground">{s.visits} {t('visits', 'زيارات')}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-muted/50 rounded-xl p-3 text-center">
                  <p className="text-xl font-bold text-foreground">{s.patients}</p>
                  <p className="text-xs text-muted-foreground">{t('Patients', 'المرضى')}</p>
                </div>
                <div className="bg-muted/50 rounded-xl p-3 text-center">
                  <p className="text-xl font-bold text-foreground">{s.tests}</p>
                  <p className="text-xs text-muted-foreground">{t('Tests', 'الفحوصات')}</p>
                </div>
                <div className="bg-success/10 rounded-xl p-3 text-center">
                  <p className="text-lg font-bold text-success">{currSymbol} {convertPrice(s.cash)}</p>
                  <p className="text-xs text-muted-foreground">{t('Cash', 'نقدي')}</p>
                </div>
                <div className="bg-violet-500/10 rounded-xl p-3 text-center">
                  <p className="text-lg font-bold text-violet-600">{currSymbol} {convertPrice(s.bank)}</p>
                  <p className="text-xs text-muted-foreground">{t('Bank', 'بنكي')}</p>
                </div>
              </div>
              <div className="mt-3 bg-primary/10 rounded-xl p-3 text-center">
                <p className="text-xl font-bold text-primary">{currSymbol} {convertPrice(s.income)}</p>
                <p className="text-xs text-muted-foreground">{t('Total', 'المجموع')}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Test View */}
      {viewMode === 'test' && (
        <div className="space-y-4">
          <div className="bg-card rounded-2xl border border-border/50 p-5">
            <label className="text-sm font-medium text-foreground mb-2 block">{t('Select specific test:', 'اختر فحص محدد:')}</label>
            <select value={selectedTest} onChange={e => setSelectedTest(e.target.value)} className="w-full max-w-md h-10 rounded-md border border-input bg-background px-3 text-sm">
              <option value="">{t('All tests', 'كل الفحوصات')}</option>
              {testIncomeData.map(td => <option key={td.name} value={td.name}>{td.name} — {currSymbol} {convertPrice(td.income)}</option>)}
            </select>
          </div>
          <div className="bg-card rounded-2xl border border-border/50 overflow-hidden">
            <table className="w-full text-sm">
              <thead><tr className="bg-muted/50 border-b border-border"><th className="text-start p-3 font-semibold text-foreground">#</th><th className="text-start p-3 font-semibold text-foreground">{t('Test', 'الفحص')}</th><th className="text-start p-3 font-semibold text-foreground">{t('Count', 'العدد')}</th><th className="text-start p-3 font-semibold text-foreground">{t('Income', 'الدخل')}</th></tr></thead>
              <tbody>
                {testIncomeData.map((td, i) => (
                  <tr key={td.name} className={`border-b border-border/50 hover:bg-muted/30 ${selectedTest && td.name !== selectedTest ? 'hidden' : ''}`}>
                    <td className="p-3 text-muted-foreground">{i + 1}</td><td className="p-3 font-medium text-foreground">{td.name}</td><td className="p-3">{td.count}</td><td className="p-3 font-bold text-primary">{currSymbol} {convertPrice(td.income)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot><tr className="bg-primary/5 border-t-2 border-primary/20"><td colSpan={2} className="p-3 font-bold">{t('Total', 'المجموع')}</td><td className="p-3 font-bold">{testIncomeData.reduce((s, td) => s + td.count, 0)}</td><td className="p-3 font-bold text-primary text-lg">{currSymbol} {convertPrice(testIncomeData.reduce((s, td) => s + td.income, 0))}</td></tr></tfoot>
            </table>
          </div>
        </div>
      )}

      {/* User View */}
      {viewMode === 'user' && (
        <div className="space-y-4">
          <div className="bg-card rounded-2xl border border-border/50 p-5">
            <select value={selectedUser} onChange={e => setSelectedUser(e.target.value)} className="w-full max-w-md h-10 rounded-md border border-input bg-background px-3 text-sm">
              <option value="">{t('All users', 'كل المستخدمين')}</option>
              {userIncomeData.map(ud => <option key={ud.name} value={ud.name}>{ud.name} — {currSymbol} {convertPrice(ud.income)}</option>)}
            </select>
          </div>
          <div className="bg-card rounded-2xl border border-border/50 overflow-hidden">
            <table className="w-full text-sm">
              <thead><tr className="bg-muted/50 border-b border-border"><th className="text-start p-3 font-semibold">#</th><th className="text-start p-3 font-semibold">{t('User', 'المستخدم')}</th><th className="text-start p-3 font-semibold">{t('Visits', 'الزيارات')}</th><th className="text-start p-3 font-semibold">{t('Tests', 'الفحوصات')}</th><th className="text-start p-3 font-semibold">{t('Cash', 'نقدي')}</th><th className="text-start p-3 font-semibold">{t('Bank', 'بنكي')}</th><th className="text-start p-3 font-semibold">{t('Total', 'المجموع')}</th></tr></thead>
              <tbody>
                {userIncomeData.map((ud, i) => (
                  <tr key={ud.name} className={`border-b border-border/50 hover:bg-muted/30 ${selectedUser && ud.name !== selectedUser ? 'hidden' : ''}`}>
                    <td className="p-3">{i + 1}</td><td className="p-3 font-medium">{ud.name}</td><td className="p-3">{ud.visits}</td><td className="p-3">{ud.tests}</td><td className="p-3 text-success font-semibold">{currSymbol} {convertPrice(ud.cash)}</td><td className="p-3 text-violet-600 font-semibold">{currSymbol} {convertPrice(ud.bank)}</td><td className="p-3 font-bold text-primary">{currSymbol} {convertPrice(ud.income)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Doctor View */}
      {viewMode === 'doctor' && (
        <div className="space-y-4">
          <div className="bg-card rounded-2xl border border-border/50 p-5">
            <select value={selectedDoctor} onChange={e => setSelectedDoctor(e.target.value)} className="w-full max-w-md h-10 rounded-md border border-input bg-background px-3 text-sm">
              <option value="">{t('All doctors', 'كل الأطباء')}</option>
              {doctorIncomeData.map(dd => <option key={dd.name} value={dd.name}>{dd.name} — {currSymbol} {convertPrice(dd.income)}</option>)}
            </select>
          </div>
          <div className="bg-card rounded-2xl border border-border/50 overflow-hidden">
            <table className="w-full text-sm">
              <thead><tr className="bg-muted/50 border-b border-border"><th className="text-start p-3 font-semibold">#</th><th className="text-start p-3 font-semibold">{t('Doctor', 'الطبيب')}</th><th className="text-start p-3 font-semibold">{t('Visits', 'الزيارات')}</th><th className="text-start p-3 font-semibold">{t('Tests', 'الفحوصات')}</th><th className="text-start p-3 font-semibold">{t('Income', 'الدخل')}</th></tr></thead>
              <tbody>
                {doctorIncomeData.map((dd, i) => (
                  <tr key={dd.name} className={`border-b border-border/50 hover:bg-muted/30 ${selectedDoctor && dd.name !== selectedDoctor ? 'hidden' : ''}`}>
                    <td className="p-3">{i + 1}</td><td className="p-3 font-medium">{dd.name}</td><td className="p-3">{dd.visits}</td><td className="p-3">{dd.tests}</td><td className="p-3 font-bold text-primary">{currSymbol} {convertPrice(dd.income)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Payment View */}
      {viewMode === 'payment' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-card rounded-2xl border border-success/20 p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center shadow-lg"><Banknote className="w-6 h-6 text-white" /></div>
              <div><h3 className="font-heading font-semibold text-foreground text-lg">{t('Cash Payments', 'المدفوعات النقدية')}</h3><p className="text-sm text-muted-foreground">{filteredVisits.filter(v => v.paymentMethod !== 'bank').length} {t('visits', 'زيارات')}</p></div>
            </div>
            <p className="text-3xl font-bold text-success">{currSymbol} {convertPrice(cashIncome)}</p>
          </div>
          <div className="bg-card rounded-2xl border border-violet-500/20 p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg"><CreditCard className="w-6 h-6 text-white" /></div>
              <div><h3 className="font-heading font-semibold text-foreground text-lg">{t('Bank Payments', 'المدفوعات البنكية')}</h3><p className="text-sm text-muted-foreground">{filteredVisits.filter(v => v.paymentMethod === 'bank').length} {t('visits', 'زيارات')}</p></div>
            </div>
            <p className="text-3xl font-bold text-violet-600">{currSymbol} {convertPrice(bankIncome)}</p>
          </div>
        </div>
      )}
    </div>
  );
}
