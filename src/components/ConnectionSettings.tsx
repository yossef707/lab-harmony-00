/**
 * Connection Settings Component
 * Provides UI for configuring SQL Server connection
 * With real-time status monitoring and local storage fallback
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Server, RefreshCw, Check, X, AlertTriangle, Database, Wifi, WifiOff, HardDrive, Cloud } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import apiService from '@/services/api';

interface ConnectionSettingsProps {
  settings: {
    sqlServer?: string;
    sqlDatabase?: string;
    sqlUsername?: string;
    sqlPassword?: string;
    useLocalStorage?: boolean;
  };
  onUpdate: (settings: Partial<ConnectionSettingsProps['settings']>) => void;
  t: (en: string, ar: string) => string;
  language: 'en' | 'ar';
}

interface ConnectionStatus {
  success: boolean;
  status: 'connected' | 'disconnected' | 'error';
  serverTime?: string;
  databaseName?: string;
  error?: string;
}

export default function ConnectionSettings({ settings, onUpdate, t, language }: ConnectionSettingsProps) {
  const [form, setForm] = useState({
    sqlServer: settings.sqlServer || '',
    sqlDatabase: settings.sqlDatabase || '',
    sqlUsername: settings.sqlUsername || '',
    sqlPassword: settings.sqlPassword || '',
    useLocalStorage: settings.useLocalStorage !== undefined ? settings.useLocalStorage : true
  });
  
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus | null>(null);
  const [isTesting, setIsTesting] = useState(false);
  const [availableDatabases, setAvailableDatabases] = useState<string[]>([]);
  const [isLoadingDatabases, setIsLoadingDatabases] = useState(false);

  // Update form when settings change
  useEffect(() => {
    setForm({
      sqlServer: settings.sqlServer || '',
      sqlDatabase: settings.sqlDatabase || '',
      sqlUsername: settings.sqlUsername || '',
      sqlPassword: settings.sqlPassword || '',
      useLocalStorage: settings.useLocalStorage !== undefined ? settings.useLocalStorage : true
    });
  }, [settings]);

  // Check connection on mount and when settings change
  useEffect(() => {
    checkConnection();
    
    // Set up connection monitoring
    apiService.onConnectionStatusChange((status) => {
      setConnectionStatus(status);
    });
    
    return () => {
      apiService.stopConnectionCheck();
    };
  }, []);

  const checkConnection = async () => {
    const status = await apiService.checkConnection();
    setConnectionStatus(status);
  };

  const handleTestConnection = async () => {
    setIsTesting(true);
    try {
      const status = await apiService.checkConnection();
      setConnectionStatus(status);
      
      if (status.success) {
        toast.success(t('Connection successful!', 'تم الاتصال بنجاح!'));
      } else {
        toast.error(t('Connection failed', 'فشل الاتصال') + ': ' + (status.error || 'Unknown error'));
      }
    } catch (error) {
      toast.error(t('Connection test failed', 'فشل اختبار الاتصال'));
    } finally {
      setIsTesting(false);
    }
  };

  const handleFetchDatabases = async () => {
    if (!form.sqlServer) {
      toast.error(t('Please enter server address first', 'يرجى إدخال عنوان الخادم أولاً'));
      return;
    }
    
    setIsLoadingDatabases(true);
    try {
      // Update API service URL temporarily
      const newBaseUrl = `http://${form.sqlServer.split('\\')[0]}:3001/api`;
      apiService.setBaseUrl(newBaseUrl);
      
      const databases = await apiService.getDatabases(form.sqlServer, form.sqlUsername, form.sqlPassword);
      
      if (Array.isArray(databases)) {
        setAvailableDatabases(databases);
        toast.success(t(`Found ${databases.length} databases`, `تم العثور على ${databases.length} قاعدة بيانات`));
      }
    } catch (error) {
      toast.error(t('Failed to fetch databases', 'فشل في جلب قواعد البيانات'));
    } finally {
      setIsLoadingDatabases(false);
    }
  };

  const handleSave = () => {
    onUpdate(form);
    toast.success(t('Connection settings saved', 'تم حفظ إعدادات الاتصال'));
  };

  const handleToggleStorageMode = () => {
    const newMode = !form.useLocalStorage;
    setForm(f => ({ ...f, useLocalStorage: newMode }));
    onUpdate({ useLocalStorage: newMode });
    apiService.setUseLocalStorage(newMode);
    
    if (newMode) {
      toast.info(t('Using local storage', 'استخدام التخزين المحلي'));
    } else {
      toast.info(t('Using SQL Server', 'استخدام SQL Server'));
    }
  };

  const getStatusColor = () => {
    if (!connectionStatus) return 'text-muted-foreground';
    if (connectionStatus.success) return 'text-green-500';
    return 'text-red-500';
  };

  const getStatusIcon = () => {
    if (!connectionStatus) return <RefreshCw className="w-4 h-4 animate-spin" />;
    if (connectionStatus.success) return <Check className="w-4 h-4" />;
    return <X className="w-4 h-4" />;
  };

  return (
    <div className="space-y-6">
      {/* Storage Mode Toggle */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-primary/5 to-muted/30 border border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {form.useLocalStorage ? (
              <HardDrive className="w-6 h-6 text-blue-500" />
            ) : (
              <Cloud className="w-6 h-6 text-primary" />
            )}
            <div>
              <p className="font-semibold text-foreground">
                {form.useLocalStorage 
                  ? t('Local Storage Mode', 'وضع التخزين المحلي')
                  : t('SQL Server Mode', 'وضع SQL Server')
                }
              </p>
              <p className="text-xs text-muted-foreground">
                {form.useLocalStorage
                  ? t('Data stored locally on this device', 'البيانات مخزنة محلياً على هذا الجهاز')
                  : t('Data synchronized via SQL Server', 'البيانات متزامنة عبر SQL Server')
                }
              </p>
            </div>
          </div>
          <button
            onClick={handleToggleStorageMode}
            className={`w-14 h-7 rounded-full transition-all ${form.useLocalStorage ? 'bg-blue-500' : 'bg-primary'}`}
          >
            <div className={`w-5 h-5 rounded-full bg-white shadow transition-all ${form.useLocalStorage ? 'translate-x-1' : 'translate-x-8'}`} />
          </button>
        </div>
      </div>

      {/* Connection Status Card */}
      <div className={`p-4 rounded-xl border ${connectionStatus?.success ? 'bg-green-500/10 border-green-500/30' : 'bg-red-500/10 border-red-500/30'}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {connectionStatus?.success ? (
              <Wifi className="w-5 h-5 text-green-500" />
            ) : (
              <WifiOff className="w-5 h-5 text-red-500" />
            )}
            <div>
              <p className={`font-semibold ${connectionStatus?.success ? 'text-green-600' : 'text-red-600'}`}>
                {connectionStatus?.success
                  ? t('Connected to SQL Server', 'متصل بـ SQL Server')
                  : t('Not Connected', 'غير متصل')
                }
              </p>
              {connectionStatus?.databaseName && (
                <p className="text-xs text-muted-foreground">
                  {t('Database', 'قاعدة البيانات')}: {connectionStatus.databaseName}
                </p>
              )}
              {connectionStatus?.serverTime && (
                <p className="text-xs text-muted-foreground">
                  {t('Server Time', 'وقت الخادم')}: {new Date(connectionStatus.serverTime).toLocaleString()}
                </p>
              )}
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={checkConnection}
            className="gap-1"
          >
            <RefreshCw className="w-4 h-4" />
            {t('Refresh', 'تحديث')}
          </Button>
        </div>
        {connectionStatus?.error && (
          <div className="mt-3 p-2 rounded bg-red-500/10 text-red-600 text-xs">
            {connectionStatus.error}
          </div>
        )}
      </div>

      {/* SQL Server Configuration */}
      {!form.useLocalStorage && (
        <div className="space-y-4">
          <h3 className="font-semibold text-foreground flex items-center gap-2">
            <Server className="w-5 h-5 text-primary" />
            {t('SQL Server Configuration', 'تكوين SQL Server')}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium mb-1 block">
                {t('Server Address', 'عنوان الخادم')}
              </label>
              <Input
                value={form.sqlServer}
                onChange={(e) => setForm(f => ({ ...f, sqlServer: e.target.value }))}
                placeholder="localhost\SQLEXPRESS or 192.168.1.100,1433"
              />
              <p className="text-xs text-muted-foreground mt-1">
                {t('e.g., localhost\\SQLEXPRESS or server IP with port', 'مثال: localhost\\SQLEXPRESS أو IP الخادم مع المنفذ')}
              </p>
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block">
                {t('Database Name', 'اسم قاعدة البيانات')}
              </label>
              <div className="flex gap-2">
                <Input
                  value={form.sqlDatabase}
                  onChange={(e) => setForm(f => ({ ...f, sqlDatabase: e.target.value }))}
                  placeholder="LabHarmony"
                  list="databases-list"
                />
                <Button
                  variant="outline"
                  onClick={handleFetchDatabases}
                  disabled={isLoadingDatabases}
                  title={t('Fetch available databases', 'جلب قواعد البيانات المتاحة')}
                >
                  {isLoadingDatabases ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Database className="w-4 h-4" />
                  )}
                </Button>
              </div>
              <datalist id="databases-list">
                {availableDatabases.map(db => (
                  <option key={db} value={db} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block">
                {t('Username', 'اسم المستخدم')}
              </label>
              <Input
                value={form.sqlUsername}
                onChange={(e) => setForm(f => ({ ...f, sqlUsername: e.target.value }))}
                placeholder="sa"
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block">
                {t('Password', 'كلمة المرور')}
              </label>
              <Input
                type="password"
                value={form.sqlPassword}
                onChange={(e) => setForm(f => ({ ...f, sqlPassword: e.target.value }))}
                placeholder="••••••••"
              />
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={handleTestConnection}
              disabled={isTesting}
              className="gap-2"
            >
              {isTesting ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Wifi className="w-4 h-4" />
              )}
              {t('Test Connection', 'اختبار الاتصال')}
            </Button>
            <Button onClick={handleSave} className="gap-2">
              <Server className="w-4 h-4" />
              {t('Save Settings', 'حفظ الإعدادات')}
            </Button>
          </div>
        </div>
      )}

      {/* Setup Instructions */}
      <div className="p-4 rounded-xl bg-primary/5 border border-primary/20">
        <h4 className="font-semibold text-sm text-primary mb-2">
          {t('Setup Instructions', 'تعليمات الإعداد')}
        </h4>
        <ol className={`text-xs text-muted-foreground space-y-1 ${language === 'ar' ? 'list-arabic' : 'list-decimal'}`}>
          <li>{t('Install SQL Server on your main computer or server', 'تثبيت SQL Server على الكمبيوتر الرئيسي أو الخادم')}</li>
          <li>{t('Run the sql-server-schema.sql script to create the database', 'تشغيل ملف sql-server-schema.sql لإنشاء قاعدة البيانات')}</li>
          <li>{t('Enable TCP/IP in SQL Server Configuration Manager', 'تمكين TCP/IP في مدير تكوين SQL Server')}</li>
          <li>{t('Configure Windows Firewall to allow port 1433', 'تكوين جدار حماية Windows للسماح بالمنفذ 1433')}</li>
          <li>{t('Start the Node.js backend: cd backend && npm install && npm start', 'بدء تشغيل الواجهة الخلفية: cd backend && npm install && npm start')}</li>
          <li>{t('Enter the server address and test the connection', 'أدخل عنوان الخادم واختبر الاتصال')}</li>
        </ol>
      </div>

      {/* Fallback Notice */}
      {form.useLocalStorage && (
        <div className="flex items-start gap-2 p-3 rounded-lg bg-blue-500/10 border border-blue-500/30">
          <HardDrive className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
          <p className="text-xs text-blue-600">
            {t('Data is stored locally in your browser. Enable SQL Server mode to synchronize data across multiple computers.', 
               'البيانات مخزنة محلياً في متصفحك. قم بتمكين وضع SQL Server لمزامنة البيانات عبر أجهزة كمبيوتر متعددة.')}
          </p>
        </div>
      )}
    </div>
  );
}