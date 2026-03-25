import React, { useState, useMemo } from 'react';
import { useData } from '@/contexts/DataContext';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { Users, UserCheck, DollarSign, Download, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function PercentageReports() {
  const { visits, users, doctors, settings } = useData();
  const { t, currency, currencyRate } = useTheme();
  const { user: currentUser } = useAuth();
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [selectedUser, setSelectedUser] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState('');

  const currSymbol = currency === 'USD' ? '$' : 'SDG';
  const convertPrice = (amount: number) => currency === 'USD' ? (amount / (currencyRate || 1)).toFixed(2) : amount;

  const userPercentage = settings.userPercentage || 20;
  const doctorPercentage = settings.doctorPercentage || 10;

  // Calculate user commissions
  const userReports = useMemo(() => {
    const reports: Record<string, { user: any; totalVisits: number; totalAmount: number; commission: number; paid: number; remaining: number }> = {};
    
    visits.forEach(v => {
      if (dateFrom && new Date(v.visitDate) < new Date(dateFrom)) return;
      if (dateTo && new Date(v.visitDate) > new Date(dateTo)) return;
      
      const userId = v.createdBy || 'unknown';
      if (selectedUser && userId !== selectedUser) return;
      
      if (!reports[userId]) {
        const user = users.find(u => u.id === userId);
        reports[userId] = {
          user: user || { id: userId, fullName: 'Unknown' },
          totalVisits: 0,
          totalAmount: 0,
          commission: 0,
          paid: 0,
          remaining: 0
        };
      }
      
      const amount = (v.totalAmount || 0) - (v.discount || 0);
      reports[userId].totalVisits++;
      reports[userId].totalAmount += amount;
      reports[userId].commission += amount * (userPercentage / 100);
    });

    return Object.values(reports);
  }, [visits, users, dateFrom, dateTo, selectedUser, userPercentage]);

  // Calculate doctor commissions
  const doctorReports = useMemo(() => {
    const reports: Record<string, { doctor: any; totalReferrals: number; totalAmount: number; commission: number; paid: number; remaining: number }> = {};
    
    visits.forEach(v => {
      if (!v.referringDoctor) return;
      if (dateFrom && new Date(v.visitDate) < new Date(dateFrom)) return;
      if (dateTo && new Date(v.visitDate) > new Date(dateTo)) return;
      
      if (selectedDoctor && v.referringDoctor !== selectedDoctor) return;
      
      const doctorId = v.referringDoctor;
      if (!reports[doctorId]) {
        const doctor = doctors.find(d => d.name === doctorId);
        reports[doctorId] = {
          doctor: doctor || { id: doctorId, name: doctorId },
          totalReferrals: 0,
          totalAmount: 0,
          commission: 0,
          paid: 0,
          remaining: 0
        };
      }
      
      const amount = (v.totalAmount || 0) - (v.discount || 0);
      reports[doctorId].totalReferrals++;
      reports[doctorId].totalAmount += amount;
      reports[doctorId].commission += amount * (doctorPercentage / 100);
    });

    return Object.values(reports);
  }, [visits, doctors, dateFrom, dateTo, selectedDoctor, doctorPercentage]);

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="page-header">{t('Percentage Reports', 'تقارير النسب المئوية')}</h1>

      {/* Filters */}
      <div className="bg-card rounded-xl border border-border p-6 space-y-4">
        <h2 className="font-heading font-semibold text-foreground flex items-center gap-2">
          <Calendar className="w-5 h-5 text-primary" /> {t('Filters', 'الفلاتر')}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div>
            <label className="text-sm font-medium mb-1 block">{t('From Date', 'من تاريخ')}</label>
            <Input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">{t('To Date', 'إلى تاريخ')}</label>
            <Input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">{t('User', 'المستخدم')}</label>
            <select 
              value={selectedUser} 
              onChange={e => setSelectedUser(e.target.value)} 
              className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="">{t('All Users', 'كل المستخدمين')}</option>
              {users.map(u => <option key={u.id} value={u.id}>{u.fullName}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">{t('Doctor', 'الطبيب')}</label>
            <select 
              value={selectedDoctor} 
              onChange={e => setSelectedDoctor(e.target.value)} 
              className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="">{t('All Doctors', 'كل الأطباء')}</option>
              {doctors.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* User Commission Reports */}
      <div className="bg-card rounded-xl border border-border p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-heading font-semibold text-foreground flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-500" /> {t('User Commission Report', 'تقرير عمولة المستخدمين')}
          </h2>
          <span className="text-sm text-muted-foreground">
            {t('Commission Rate', 'نسبة العمولة')}: {userPercentage}%
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="text-start p-3 font-medium text-muted-foreground">{t('User', 'المستخدم')}</th>
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Total Visits', 'عدد الزيارات')}</th>
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Total Amount', 'المبلغ الإجمالي')}</th>
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Commission', 'العمولة')}</th>
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Paid', 'مدفوع')}</th>
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Remaining', 'المتبقي')}</th>
              </tr>
            </thead>
            <tbody>
              {userReports.length === 0 ? (
                <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">{t('No data found', 'لا توجد بيانات')}</td></tr>
              ) : userReports.map(r => (
                <tr key={r.user.id} className="border-b border-border/50 hover:bg-muted/30">
                  <td className="p-3 font-medium">{r.user.fullName}</td>
                  <td className="p-3">{r.totalVisits}</td>
                  <td className="p-3">{currSymbol} {convertPrice(r.totalAmount)}</td>
                  <td className="p-3 text-success font-medium">{currSymbol} {convertPrice(r.commission)}</td>
                  <td className="p-3">{currSymbol} {convertPrice(r.paid)}</td>
                  <td className="p-3 text-warning font-medium">{currSymbol} {convertPrice(r.commission - r.paid)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Doctor Commission Reports */}
      <div className="bg-card rounded-xl border border-border p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-heading font-semibold text-foreground flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-green-500" /> {t('Doctor Commission Report', 'تقرير عمولة الأطباء')}
          </h2>
          <span className="text-sm text-muted-foreground">
            {t('Commission Rate', 'نسبة العمولة')}: {doctorPercentage}%
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Doctor', 'الطبيب')}</th>
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Total Referrals', 'عدد الإحالات')}</th>
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Total Amount', 'المبلغ الإجمالي')}</th>
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Commission', 'العمولة')}</th>
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Paid', 'مدفوع')}</th>
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Remaining', 'المتبقي')}</th>
              </tr>
            </thead>
            <tbody>
              {doctorReports.length === 0 ? (
                <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">{t('No data found', 'لا توجد بيانات')}</td></tr>
              ) : doctorReports.map(r => (
                <tr key={r.doctor.id} className="border-b border-border/50 hover:bg-muted/30">
                  <td className="p-3 font-medium">{r.doctor.name}</td>
                  <td className="p-3">{r.totalReferrals}</td>
                  <td className="p-3">{currSymbol} {convertPrice(r.totalAmount)}</td>
                  <td className="p-3 text-success font-medium">{currSymbol} {convertPrice(r.commission)}</td>
                  <td className="p-3">{currSymbol} {convertPrice(r.paid)}</td>
                  <td className="p-3 text-warning font-medium">{currSymbol} {convertPrice(r.commission - r.paid)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}