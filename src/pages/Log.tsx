import React, { useState } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { useData } from '@/contexts/DataContext';
import { useAuth } from '@/contexts/AuthContext';
import { Search, Trash2, User, Calendar, AlertTriangle, Filter, FileX, UserX, ClipboardX, DollarSign, Printer } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { LogEntry } from '@/types';

export default function Log() {
  const { t, language, currency, currencyRate } = useTheme();
  const { users } = useData();
  const { user: currentUser } = useAuth();
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<string>('all');

  const currSymbol = currency === 'USD' ? '$' : 'SDG';
  const convertPrice = (amount: number) => currency === 'USD' ? (amount / (currencyRate || 1)).toFixed(2) : amount;

  // Mock log data - in production this would come from DataContext
  const logs: LogEntry[] = JSON.parse(localStorage.getItem('labHarmonyLogs') || '[]');

  // Calculate total affected income
  const totalAffectedIncome = logs
    .filter(log => log.affectedIncome && log.amount)
    .reduce((sum, log) => sum + (log.amount || 0), 0);

  const filteredLogs = logs
    .filter(log => {
      const matchesSearch = log.itemName.toLowerCase().includes(search.toLowerCase()) ||
        log.userName.toLowerCase().includes(search.toLowerCase());
      const matchesType = filterType === 'all' || log.type === filterType;
      return matchesSearch && matchesType;
    })
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'patient': return UserX;
      case 'visit': return ClipboardX;
      case 'service': return FileX;
      case 'user': return UserX;
      default: return Trash2;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'patient': return 'bg-red-500/10 text-red-600 border-red-200';
      case 'visit': return 'bg-orange-500/10 text-orange-600 border-orange-200';
      case 'service': return 'bg-yellow-500/10 text-yellow-600 border-yellow-200';
      case 'user': return 'bg-purple-500/10 text-purple-600 border-purple-200';
      default: return 'bg-gray-500/10 text-gray-600 border-gray-200';
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'patient': return t('Patient', 'مريض');
      case 'visit': return t('Visit', 'زيارة');
      case 'service': return t('Service', 'خدمة');
      case 'user': return t('User', 'مستخدم');
      default: return type;
    }
  };

  const printLogReport = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    
    const tableRows = filteredLogs.map(log => `
      <tr>
        <td style="padding:8px;border:1px solid #e5e7eb;">${new Date(log.timestamp).toLocaleDateString()} ${new Date(log.timestamp).toLocaleTimeString()}</td>
        <td style="padding:8px;border:1px solid #e5e7eb;">${getTypeLabel(log.type)}</td>
        <td style="padding:8px;border:1px solid #e5e7eb;">${log.itemName}</td>
        <td style="padding:8px;border:1px solid #e5e7eb;">${log.userName}</td>
        <td style="padding:8px;border:1px solid #e5e7eb;">${log.reason || log.details || '-'}</td>
        <td style="padding:8px;border:1px solid #e5e7eb;text-align:right;">${log.amount ? `${currSymbol} ${convertPrice(log.amount)}` : '-'}</td>
      </tr>
    `).join('');

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>${t('Deletion Log Report', 'تقرير سجل الحذف')}</title>
        <style>
          body { font-family: 'Segoe UI', Arial, sans-serif; padding: 20px; direction: ${language === 'ar' ? 'rtl' : 'ltr'}; }
          h1 { color: #1e40af; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th { background: #1e40af; color: white; padding: 10px; border: 1px solid #1e40af; }
          .total { margin-top: 20px; padding: 15px; background: #fef3c7; border-radius: 8px; }
        </style>
      </head>
      <body>
        <h1>${t('Deletion Log Report', 'تقرير سجل الحذف')}</h1>
        <p>${t('Generated on', 'تم الإنشاء في')}: ${new Date().toLocaleString()}</p>
        <table>
          <thead>
            <tr>
              <th>${t('Date/Time', 'التاريخ/الوقت')}</th>
              <th>${t('Type', 'النوع')}</th>
              <th>${t('Deleted Item', 'العنصر المحذوف')}</th>
              <th>${t('Deleted By', 'حذف بواسطة')}</th>
              <th>${t('Reason/Details', 'السبب/التفاصيل')}</th>
              <th>${t('Amount', 'المبلغ')}</th>
            </tr>
          </thead>
          <tbody>${tableRows}</tbody>
        </table>
        <div class="total">
          <strong>${t('Total Affected Income', 'إجمالي الدخل المتأثر')}:</strong> ${currSymbol} ${convertPrice(totalAffectedIncome)}
        </div>
      </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  // Admin only access
  if (currentUser?.role !== 'admin' && currentUser?.role !== 'vendor') {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <AlertTriangle className="w-16 h-16 text-warning mx-auto mb-4" />
          <h2 className="text-xl font-bold text-foreground mb-2">
            {t('Access Denied', 'الوصول مرفوض')}
          </h2>
          <p className="text-muted-foreground">
            {t('Only administrators can view the activity log.', 'فقط المسؤولين يمكنهم عرض سجل النشاط.')}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center">
            <FileX className="w-5 h-5 text-destructive" />
          </div>
          <h1 className="page-header">{t('Activity Log', 'سجل النشاط')}</h1>
        </div>
        
        <div className="flex items-center gap-3">
          {totalAffectedIncome > 0 && (
            <div className="bg-warning/10 border border-warning/30 rounded-lg px-4 py-2 flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-warning" />
              <span className="text-sm font-medium text-warning">
                {t('Affected Income', 'الدخل المتأثر')}: {currSymbol} {convertPrice(totalAffectedIncome)}
              </span>
            </div>
          )}
          {logs.length > 0 && (
            <Button onClick={printLogReport} variant="outline" size="sm" className="gap-2">
              <Printer className="w-4 h-4" /> {t('Print Report', 'طباعة التقرير')}
            </Button>
          )}
        </div>
      </div>

      <div className="bg-warning/10 border border-warning/30 rounded-lg p-4 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-warning mt-0.5 shrink-0" />
        <div>
          <p className="font-medium text-warning">{t('Audit Trail', 'مسار التدقيق')}</p>
          <p className="text-sm text-muted-foreground">
            {t(
              'This log tracks all deletion actions for accountability. Deletions can affect financial reports and income tracking.',
              'هذا السجل يتابع جميع إجراءات الحذف للمساءلة. الحذوفات يمكن أن تؤثر على التقارير المالية وتتبع الدخل.'
            )}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-4">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={t('Search logs...', 'بحث في السجلات...')}
            className="pl-10"
          />
        </div>
        
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <select
            value={filterType}
            onChange={e => setFilterType(e.target.value)}
            className="h-10 rounded-md border border-input bg-background px-3 text-sm"
          >
            <option value="all">{t('All Types', 'كل الأنواع')}</option>
            <option value="patient">{t('Patients', 'المرضى')}</option>
            <option value="visit">{t('Visits', 'الزيارات')}</option>
            <option value="service">{t('Services', 'الخدمات')}</option>
            <option value="user">{t('Users', 'المستخدمين')}</option>
          </select>
        </div>
      </div>

      {/* Log List */}
      {filteredLogs.length === 0 ? (
        <div className="bg-card rounded-xl border border-border p-12 text-center">
          <Trash2 className="w-16 h-16 text-muted-foreground/50 mx-auto mb-4" />
          <p className="text-muted-foreground">
            {logs.length === 0 
              ? t('No deletion records found. All actions are clean.', 'لا توجد سجلات حذف. جميع الإجراءات نظيفة.')
              : t('No logs match your search.', 'لا توجد سجلات تطابق بحثك.')
            }
          </p>
        </div>
      ) : (
        <div className="bg-card rounded-xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="text-start p-3 font-medium text-muted-foreground">
                    {t('Date/Time', 'التاريخ/الوقت')}
                  </th>
                  <th className="text-start p-3 font-medium text-muted-foreground">
                    {t('Type', 'النوع')}
                  </th>
                  <th className="text-start p-3 font-medium text-muted-foreground">
                    {t('Deleted Item', 'العنصر المحذوف')}
                  </th>
                  <th className="text-start p-3 font-medium text-muted-foreground">
                    {t('Deleted By', 'حذف بواسطة')}
                  </th>
                  <th className="text-start p-3 font-medium text-muted-foreground">
                    {t('Reason/Details', 'السبب/التفاصيل')}
                  </th>
                  <th className="text-start p-3 font-medium text-muted-foreground">
                    {t('Amount', 'المبلغ')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map(log => {
                  const Icon = getTypeIcon(log.type);
                  return (
                    <tr key={log.id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          <div>
                            <p className="font-medium text-foreground">
                              {new Date(log.timestamp).toLocaleDateString(language === 'ar' ? 'ar-SA' : 'en-US')}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(log.timestamp).toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="p-3">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${getTypeColor(log.type)}`}>
                          <Icon className="w-3.5 h-3.5" />
                          {getTypeLabel(log.type)}
                        </span>
                      </td>
                      <td className="p-3">
                        <div>
                          <p className="font-medium text-foreground">{log.itemName}</p>
                          <p className="text-xs text-muted-foreground font-mono">{log.itemId}</p>
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center">
                            <User className="w-3.5 h-3.5 text-primary" />
                          </div>
                          <span className="text-foreground">{log.userName}</span>
                        </div>
                      </td>
                      <td className="p-3">
                        {log.reason ? (
                          <p className="text-muted-foreground text-sm">{log.reason}</p>
                        ) : log.details ? (
                          <p className="text-muted-foreground text-sm">{log.details}</p>
                        ) : (
                          <span className="text-muted-foreground/50">-</span>
                        )}
                      </td>
                      <td className="p-3">
                        {log.amount ? (
                          <span className="font-semibold text-warning">{currSymbol} {convertPrice(log.amount)}</span>
                        ) : (
                          <span className="text-muted-foreground/50">-</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// Helper function to add log entries (to be called from DataContext when deleting)
export function addLogEntry(entry: Omit<LogEntry, 'id' | 'timestamp'>) {
  const logs: LogEntry[] = JSON.parse(localStorage.getItem('labHarmonyLogs') || '[]');
  const newEntry: LogEntry = {
    ...entry,
    id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date().toISOString(),
  };
  logs.push(newEntry);
  localStorage.setItem('labHarmonyLogs', JSON.stringify(logs));
}