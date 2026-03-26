import React, { useState, useEffect } from 'react';
import { useData } from '@/contexts/DataContext';
import { useTheme } from '@/contexts/ThemeContext';
import { Analyzer, AnalyzerParameter, LabTest } from '@/types';
import { Plus, Edit2, Trash2, X, Save, Wifi, WifiOff, RefreshCw, Link2, Settings } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { analyzerService, MISSION_HA360_DEFAULT_PARAMS } from '@/services/analyzerService';

export default function AnalyzerSettings() {
  const { tests } = useData();
  const { t } = useTheme();
  
  const [analyzers, setAnalyzers] = useState<Analyzer[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Analyzer | null>(null);
  const [testing, setTesting] = useState<string | null>(null);
  
  const [form, setForm] = useState({
    name: '',
    model: '',
    ipAddress: '',
    port: '5000',
    protocol: 'HL7',
  });
  
  const [parameterMapping, setParameterMapping] = useState<Record<string, string>>({});
  
  // Get CBC tests for parameter mapping
  const cbcTests = tests.filter(t => 
    t.categoryId === 'cat-1' || 
    t.name.toLowerCase().includes('wbc') ||
    t.name.toLowerCase().includes('rbc') ||
    t.name.toLowerCase().includes('hgb') ||
    t.name.toLowerCase().includes('hct') ||
    t.name.toLowerCase().includes('plt')
  );
  
  const resetForm = () => {
    setForm({
      name: '',
      model: '',
      ipAddress: '',
      port: '5000',
      protocol: 'HL7',
    });
    setParameterMapping({});
    setEditing(null);
    setShowForm(false);
  };
  
  const handleSave = () => {
    if (!form.name || !form.ipAddress) {
      toast.error(t('Name and IP Address are required', 'الاسم وعنوان IP مطلوبان'));
      return;
    }
    
    const newAnalyzer: Analyzer = {
      id: editing?.id || crypto.randomUUID(),
      name: form.name,
      model: form.model,
      ipAddress: form.ipAddress,
      port: parseInt(form.port) || 5000,
      protocol: form.protocol,
      connectionStatus: 'disconnected',
      parameterMapping: Object.entries(parameterMapping).map(([analyzerCode, testId]) => ({
        id: crypto.randomUUID(),
        analyzerId: editing?.id || '',
        analyzerParamCode: analyzerCode,
        testId: testId,
        testName: tests.find(t => t.id === testId)?.name || '',
      })),
      isActive: true,
    };
    
    if (editing) {
      setAnalyzers(prev => prev.map(a => a.id === editing.id ? newAnalyzer : a));
      toast.success(t('Analyzer updated', 'تم تحديث المحلل'));
    } else {
      setAnalyzers(prev => [...prev, newAnalyzer]);
      toast.success(t('Analyzer added', 'تمت إضافة المحلل'));
    }
    
    // Save to localStorage
    localStorage.setItem('labharmony_analyzers', JSON.stringify([...analyzers.filter(a => a.id !== editing?.id), newAnalyzer]));
    
    resetForm();
  };
  
  const handleEdit = (analyzer: Analyzer) => {
    setForm({
      name: analyzer.name,
      model: analyzer.model,
      ipAddress: analyzer.ipAddress,
      port: String(analyzer.port),
      protocol: analyzer.protocol,
    });
    
    const mapping: Record<string, string> = {};
    analyzer.parameterMapping.forEach(p => {
      mapping[p.analyzerParamCode] = p.testId;
    });
    setParameterMapping(mapping);
    setEditing(analyzer);
    setShowForm(true);
  };
  
  const handleDelete = (id: string) => {
    setAnalyzers(prev => prev.filter(a => a.id !== id));
    localStorage.setItem('labharmony_analyzers', JSON.stringify(analyzers.filter(a => a.id !== id)));
    toast.success(t('Analyzer deleted', 'تم حذف المحلل'));
  };
  
  const testConnection = async (analyzer: Analyzer) => {
    setTesting(analyzer.id);
    try {
      // Simulate connection test
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // In a real implementation, this would attempt to connect via WebSocket or TCP
      const success = Math.random() > 0.3; // Simulated success/failure
      
      if (success) {
        setAnalyzers(prev => prev.map(a => 
          a.id === analyzer.id ? { ...a, connectionStatus: 'connected' } : a
        ));
        toast.success(t(`Connected to ${analyzer.name}`, `تم الاتصال بـ ${analyzer.name}`));
      } else {
        setAnalyzers(prev => prev.map(a => 
          a.id === analyzer.id ? { ...a, connectionStatus: 'error' } : a
        ));
        toast.error(t(`Failed to connect to ${analyzer.name}`, `فشل الاتصال بـ ${analyzer.name}`));
      }
    } finally {
      setTesting(null);
    }
  };
  
  const loadDefaultMapping = () => {
    setParameterMapping(MISSION_HA360_DEFAULT_PARAMS);
    toast.success(t('Default Mission HA360 parameters loaded', 'تم تحميل معاملات Mission HA360 الافتراضية'));
  };
  
  // Load analyzers from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('labharmony_analyzers');
    if (saved) {
      setAnalyzers(JSON.parse(saved));
    }
  }, []);
  
  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="page-header flex items-center gap-2">
        <Settings className="w-6 h-6 text-primary" />
        {t('Analyzer Settings', 'إعدادات المحللات')}
      </h1>
      
      <div className="bg-card rounded-xl border border-border p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading font-semibold">{t('Connected Analyzers', 'المحللات المتصلة')}</h2>
          <Button onClick={() => { resetForm(); setShowForm(true); }} className="gap-2">
            <Plus className="w-4 h-4" />
            {t('Add Analyzer', 'إضافة محلل')}
          </Button>
        </div>
        
        {analyzers.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <WifiOff className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>{t('No analyzers configured', 'لا توجد محللات مكونة')}</p>
            <p className="text-sm mt-1">{t('Add a CBC analyzer to receive results automatically', 'أضف محلل CBC لاستلام النتائج تلقائياً')}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {analyzers.map(analyzer => (
              <div key={analyzer.id} className="flex items-center justify-between p-4 rounded-lg border border-border bg-muted/30">
                <div className="flex items-center gap-4">
                  <div className={`w-3 h-3 rounded-full ${
                    analyzer.connectionStatus === 'connected' ? 'bg-green-500' :
                    analyzer.connectionStatus === 'error' ? 'bg-red-500' : 'bg-gray-400'
                  }`} />
                  <div>
                    <p className="font-medium">{analyzer.name}</p>
                    <p className="text-sm text-muted-foreground">{analyzer.model} • {analyzer.ipAddress}:{analyzer.port}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-1 rounded ${
                    analyzer.connectionStatus === 'connected' ? 'bg-green-100 text-green-700' :
                    analyzer.connectionStatus === 'error' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
                  }`}>
                    {analyzer.connectionStatus === 'connected' ? t('Connected', 'متصل') :
                     analyzer.connectionStatus === 'error' ? t('Error', 'خطأ') : t('Disconnected', 'غير متصل')}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => testConnection(analyzer)}
                    disabled={testing === analyzer.id}
                    className="gap-1"
                  >
                    {testing === analyzer.id ? (
                      <RefreshCw className="w-4 h-4 animate-spin" />
                    ) : (
                      <Wifi className="w-4 h-4" />
                    )}
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleEdit(analyzer)}>
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleDelete(analyzer.id)}>
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Add/Edit Form */}
      {showForm && (
        <div className="bg-card rounded-xl border border-border p-6 animate-fade-in">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading font-semibold">
              {editing ? t('Edit Analyzer', 'تعديل المحلل') : t('Add New Analyzer', 'إضافة محلل جديد')}
            </h2>
            <button onClick={resetForm}><X className="w-5 h-5 text-muted-foreground" /></button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium">{t('Analyzer Name', 'اسم المحلل')} *</label>
              <Input
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder={t('e.g. Mission HA360', 'مثال: Mission HA360')}
              />
            </div>
            <div>
              <label className="text-sm font-medium">{t('Model', 'الموديل')}</label>
              <Input
                value={form.model}
                onChange={e => setForm(f => ({ ...f, model: e.target.value }))}
                placeholder="HA360"
              />
            </div>
            <div>
              <label className="text-sm font-medium">{t('IP Address', 'عنوان IP')} *</label>
              <Input
                value={form.ipAddress}
                onChange={e => setForm(f => ({ ...f, ipAddress: e.target.value }))}
                placeholder="192.168.1.100"
              />
            </div>
            <div>
              <label className="text-sm font-medium">{t('Port', 'المنفذ')}</label>
              <Input
                value={form.port}
                onChange={e => setForm(f => ({ ...f, port: e.target.value }))}
                placeholder="5000"
              />
            </div>
            <div>
              <label className="text-sm font-medium">{t('Protocol', 'البروتوكول')}</label>
              <select
                value={form.protocol}
                onChange={e => setForm(f => ({ ...f, protocol: e.target.value }))}
                className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="HL7">HL7</option>
                <option value="ASTM">ASTM</option>
                <option value="ASCII">ASCII</option>
                <option value="proprietary">Proprietary</option>
              </select>
            </div>
          </div>
          
          {/* Parameter Mapping */}
          <div className="mt-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold flex items-center gap-2">
                <Link2 className="w-4 h-4 text-primary" />
                {t('Parameter Mapping', 'ربط المعاملات')}
              </h3>
              <Button variant="outline" size="sm" onClick={loadDefaultMapping}>
                {t('Load Mission HA360 Defaults', 'تحميل افتراضيات Mission HA360')}
              </Button>
            </div>
            <p className="text-sm text-muted-foreground mb-3">
              {t('Map analyzer parameter codes to your test codes', 'اربط أكواد معاملات المحلل مع أكواد فحوصاتك')}
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-60 overflow-auto p-2 bg-muted/20 rounded-lg">
              {Object.entries(MISSION_HA360_DEFAULT_PARAMS).map(([code, _defaultTestId]) => (
                <div key={code} className="flex items-center gap-2">
                  <div className="w-20 font-mono text-sm">{code}</div>
                  <select
                    value={parameterMapping[code] || ''}
                    onChange={e => setParameterMapping(prev => ({ ...prev, [code]: e.target.value }))}
                    className="flex-1 h-8 rounded-md border border-input bg-background px-2 text-xs"
                  >
                    <option value="">{t('Select test...', 'اختر فحص...')}</option>
                    {cbcTests.map(test => (
                      <option key={test.id} value={test.id}>
                        {test.code ? `${test.code} - ` : ''}{test.name}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>
          
          <div className="flex gap-3 mt-4">
            <Button onClick={handleSave} className="gap-2">
              <Save className="w-4 h-4" />
              {t('Save', 'حفظ')}
            </Button>
            <Button variant="outline" onClick={resetForm}>
              {t('Cancel', 'إلغاء')}
            </Button>
          </div>
        </div>
      )}
      
      {/* Help section */}
      <div className="bg-blue-50 dark:bg-blue-950/30 rounded-xl border border-blue-200 dark:border-blue-800 p-6">
        <h3 className="font-semibold text-blue-700 dark:text-blue-300 mb-2">
          {t('Setup Guide', 'دليل الإعداد')}
        </h3>
        <ol className="text-sm text-blue-600 dark:text-blue-400 space-y-1 list-decimal list-inside">
          <li>{t('Connect the CBC analyzer to your LAN network', 'قم بتوصيل محلل CBC بشبكة LAN الخاصة بك')}</li>
          <li>{t('Configure the analyzer IP address in its settings', 'قم بتكوين عنوان IP للمحلل في إعداداته')}</li>
          <li>{t('Add the analyzer above with its IP and port', 'أضف المحلل أعلاه مع عنوان IP والمنفذ')}</li>
          <li>{t('Map the analyzer parameters to your test codes', 'اربط معاملات المحلل بأكواد الفحوصات')}</li>
          <li>{t('Test the connection to verify setup', 'اختبر الاتصال للتحقق من الإعداد')}</li>
        </ol>
      </div>
    </div>
  );
}