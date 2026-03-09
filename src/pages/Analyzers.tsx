import React, { useState, useRef, useMemo } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { useData } from '@/contexts/DataContext';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Plus, Save, Trash2, Edit2, Upload, FileText, Activity, Server, Wifi, CheckCircle2, AlertTriangle, X, ChevronDown, ChevronRight } from 'lucide-react';
import { autoDetectAndParse, CBCResult } from '@/lib/hl7Parser';

interface AnalyzerDevice {
  id: string;
  name: string;
  model: string;
  manufacturer: string;
  ipAddress: string;
  port: string;
  protocol: 'HL7' | 'ASTM' | 'CSV';
  isActive: boolean;
}

const MANUFACTURERS = ['Mindray', 'Sysmex', 'Zybio', 'Beckman Coulter', 'Abbott', 'Horiba', 'Nihon Kohden', 'Other'];
const PROTOCOLS = [
  { value: 'HL7', label: 'HL7 v2.x', desc: 'Most common standard' },
  { value: 'ASTM', label: 'ASTM E1394', desc: 'Used by Mindray, some Sysmex' },
  { value: 'CSV', label: 'CSV Export', desc: 'Generic file export' },
];

function extractQueueNumber(sampleId: string): number | undefined {
  const m = (sampleId || '').trim().match(/\d+/);
  if (!m) return undefined;
  const n = parseInt(m[0], 10);
  return Number.isFinite(n) ? n : undefined;
}

export default function Analyzers() {
  const { t } = useTheme();
  const { tests, visits, patients, updateVisit, currentShift, cbcResults, addCBCResult, deleteCBCResult } = useData();

  // Device management
  const [devices, setDevices] = useState<AnalyzerDevice[]>(() => {
    const saved = localStorage.getItem('lab_analyzers');
    return saved ? JSON.parse(saved) : [];
  });
  const [showDeviceForm, setShowDeviceForm] = useState(false);
  const [editingDevice, setEditingDevice] = useState<AnalyzerDevice | null>(null);
  const [deviceForm, setDeviceForm] = useState({ name: '', model: '', manufacturer: 'Mindray', ipAddress: '192.168.1.100', port: '9100', protocol: 'HL7' as 'HL7' | 'ASTM' | 'CSV' });

  // Import
  const [importResult, setImportResult] = useState<CBCResult | null>(null);
  const [detectedProtocol, setDetectedProtocol] = useState('');
  const [selectedVisitId, setSelectedVisitId] = useState('');
  const [rawContent, setRawContent] = useState('');
  const [selectedDeviceId, setSelectedDeviceId] = useState('');
  const [expandedCbcId, setExpandedCbcId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const saveDevices = (d: AnalyzerDevice[]) => { setDevices(d); localStorage.setItem('lab_analyzers', JSON.stringify(d)); };

  const handleSaveDevice = () => {
    if (!deviceForm.name || !deviceForm.model) { toast.error(t('Name and model required', 'الاسم والموديل مطلوب')); return; }
    if (editingDevice) {
      const updated = devices.map(d => d.id === editingDevice.id ? { ...d, ...deviceForm } : d);
      saveDevices(updated);
      toast.success(t('Device updated', 'تم تحديث الجهاز'));
    } else {
      const newDev: AnalyzerDevice = { id: crypto.randomUUID(), ...deviceForm, isActive: true };
      saveDevices([...devices, newDev]);
      toast.success(t('Device added', 'تمت إضافة الجهاز'));
    }
    setShowDeviceForm(false);
    setEditingDevice(null);
    setDeviceForm({ name: '', model: '', manufacturer: 'Mindray', ipAddress: '192.168.1.100', port: '9100', protocol: 'HL7' });
  };

  const handleDeleteDevice = (id: string) => { saveDevices(devices.filter(d => d.id !== id)); toast.success(t('Deleted', 'تم الحذف')); };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = ev.target?.result as string;
      processContent(content);
    };
    reader.readAsText(file);
  };

  const processContent = (content: string) => {
    try {
      const { protocol, result } = autoDetectAndParse(content);
      setImportResult(result);
      setDetectedProtocol(protocol);
      setRawContent(content);

      // Auto-link to current shift queue number (patient number)
      const qn = extractQueueNumber(result.sampleId);
      if (qn !== undefined) {
        const match = visits.find(v => (
          (currentShift?.id ? v.shiftId === currentShift.id : true) &&
          v.queueNumber === qn
        ));
        if (match) setSelectedVisitId(match.id);
      }

      if (result.parameters.length === 0) {
        toast.error(t('No CBC parameters found in file', 'لم يتم العثور على نتائج CBC في الملف'));
      } else {
        toast.success(t(`Parsed ${result.parameters.length} parameters (${protocol})`, `تم تحليل ${result.parameters.length} معامل (${protocol})`));
      }
    } catch {
      toast.error(t('Failed to parse file', 'فشل في تحليل الملف'));
    }
  };

  const handleApplyToVisit = () => {
    if (!selectedVisitId || !importResult) return;
    const visit = visits.find(v => v.id === selectedVisitId);
    if (!visit) return;

    const updatedTests = visit.tests.map(rt => {
      const matchedParam = importResult.parameters.find(p => {
        const testName = rt.testName.toUpperCase();
        return testName.includes(p.code) || testName.includes(p.name.toUpperCase()) || p.name.toUpperCase().includes(testName);
      });
      if (matchedParam) {
        return {
          ...rt,
          result: matchedParam.value,
          numericResult: matchedParam.numericValue,
          flag: matchedParam.flag,
          unit: matchedParam.unit || rt.unit,
          normalRange: matchedParam.normalRange || rt.normalRange,
          completedAt: new Date().toISOString(),
        };
      }
      return rt;
    });

    const matched = updatedTests.filter((t, i) => t.result !== visit.tests[i].result).length;
    updateVisit({ ...visit, tests: updatedTests, status: matched > 0 ? 'in_progress' : visit.status });

    const dev = devices.find(d => d.id === selectedDeviceId);
    const patient = patients.find(p => p.id === visit.patientId);
    addCBCResult({
      protocol: detectedProtocol || 'HL7',
      deviceId: selectedDeviceId || undefined,
      deviceName: dev?.name,
      sampleId: importResult.sampleId,
      queueNumber: visit.queueNumber,
      shiftId: visit.shiftId,
      visitId: visit.id,
      patientId: visit.patientId,
      patientName: patient?.name,
      parameters: importResult.parameters.map(p => ({
        code: p.code,
        name: p.name,
        value: p.value,
        numericValue: p.numericValue,
        unit: p.unit,
        flag: p.flag,
        normalRange: p.normalRange,
      })),
      raw: rawContent || undefined,
    });

    toast.success(t(`${matched} results applied to visit`, `تم تطبيق ${matched} نتيجة على الزيارة`));
    setImportResult(null);
    setSelectedVisitId('');
  };

  const pendingVisits = useMemo(() => {
    const base = visits.filter(v => v.status !== 'completed' && v.tests.some(t => {
      const labTest = tests.find(lt => lt.id === t.testId);
      return labTest?.categoryId === 'cat-1'; // Hematology
    }));
    return currentShift?.id ? base.filter(v => v.shiftId === currentShift.id) : base;
  }, [visits, tests, currentShift?.id]);

  const devicesForSelect = devices.filter(d => d.isActive);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-heading font-bold text-foreground">{t('Hematology Analyzers', 'أجهزة أمراض الدم')}</h1>
            <p className="text-sm text-muted-foreground">{t('Connect & import CBC results', 'ربط واستيراد نتائج CBC')}</p>
          </div>
        </div>
      </div>

      <Tabs defaultValue="devices" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4 max-w-xl">
          <TabsTrigger value="devices" className="gap-2"><Server className="w-4 h-4" /> {t('Devices', 'الأجهزة')}</TabsTrigger>
          <TabsTrigger value="import" className="gap-2"><Upload className="w-4 h-4" /> {t('Import', 'استيراد')}</TabsTrigger>
          <TabsTrigger value="paste" className="gap-2"><FileText className="w-4 h-4" /> {t('Paste', 'لصق')}</TabsTrigger>
          <TabsTrigger value="results" className="gap-2"><CheckCircle2 className="w-4 h-4" /> {t('CBC Table', 'جدول CBC')}</TabsTrigger>
        </TabsList>

        {/* === DEVICES TAB === */}
        <TabsContent value="devices" className="space-y-4">
          <div className="flex justify-end">
            <Button onClick={() => { setEditingDevice(null); setDeviceForm({ name: '', model: '', manufacturer: 'Mindray', ipAddress: '192.168.1.100', port: '9100', protocol: 'HL7' }); setShowDeviceForm(true); }} className="gap-2">
              <Plus className="w-4 h-4" /> {t('Add Device', 'إضافة جهاز')}
            </Button>
          </div>

          {showDeviceForm && (
            <div className="bg-card rounded-xl border border-border p-6 animate-fade-in space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-foreground">{editingDevice ? t('Edit Device', 'تعديل الجهاز') : t('New Device', 'جهاز جديد')}</h3>
                <button onClick={() => setShowDeviceForm(false)} className="text-muted-foreground hover:text-foreground"><X className="w-5 h-5" /></button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium text-foreground">{t('Device Name', 'اسم الجهاز')} *</label>
                  <Input value={deviceForm.name} onChange={e => setDeviceForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. CBC Analyzer 1" />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground">{t('Manufacturer', 'الشركة المصنعة')}</label>
                  <Select value={deviceForm.manufacturer} onValueChange={v => setDeviceForm(f => ({ ...f, manufacturer: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{MANUFACTURERS.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground">{t('Model', 'الموديل')} *</label>
                  <Input value={deviceForm.model} onChange={e => setDeviceForm(f => ({ ...f, model: e.target.value }))} placeholder="e.g. BC-5000, Z3 CRP" />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground">{t('IP Address', 'عنوان IP')}</label>
                  <Input value={deviceForm.ipAddress} onChange={e => setDeviceForm(f => ({ ...f, ipAddress: e.target.value }))} placeholder="192.168.1.100" />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground">{t('Port', 'المنفذ')}</label>
                  <Input value={deviceForm.port} onChange={e => setDeviceForm(f => ({ ...f, port: e.target.value }))} placeholder="9100" />
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground">{t('Protocol', 'البروتوكول')}</label>
                  <Select value={deviceForm.protocol} onValueChange={v => setDeviceForm(f => ({ ...f, protocol: v as any }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {PROTOCOLS.map(p => (
                        <SelectItem key={p.value} value={p.value}>
                          <span className="font-medium">{p.label}</span>
                          <span className="text-muted-foreground ml-2 text-xs">({p.desc})</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex gap-3">
                <Button onClick={handleSaveDevice} className="gap-2"><Save className="w-4 h-4" /> {t('Save', 'حفظ')}</Button>
                <Button variant="outline" onClick={() => setShowDeviceForm(false)}>{t('Cancel', 'إلغاء')}</Button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {devices.map(dev => (
              <div key={dev.id} className="bg-card rounded-xl border border-border p-5 space-y-3 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${dev.isActive ? 'from-emerald-500 to-green-600' : 'from-gray-400 to-gray-500'} flex items-center justify-center shadow`}>
                      <Wifi className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">{dev.name}</h3>
                      <p className="text-xs text-muted-foreground">{dev.manufacturer} - {dev.model}</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => { setDeviceForm({ name: dev.name, model: dev.model, manufacturer: dev.manufacturer, ipAddress: dev.ipAddress, port: dev.port, protocol: dev.protocol }); setEditingDevice(dev); setShowDeviceForm(true); }} className="p-1.5 rounded-lg hover:bg-primary/10 text-primary"><Edit2 className="w-4 h-4" /></button>
                    <button onClick={() => handleDeleteDevice(dev.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 text-destructive"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="bg-muted/50 rounded-lg px-3 py-2">
                    <p className="text-xs text-muted-foreground">{t('IP', 'IP')}</p>
                    <p className="font-mono font-medium text-foreground">{dev.ipAddress}</p>
                  </div>
                  <div className="bg-muted/50 rounded-lg px-3 py-2">
                    <p className="text-xs text-muted-foreground">{t('Port', 'المنفذ')}</p>
                    <p className="font-mono font-medium text-foreground">{dev.port}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${dev.protocol === 'HL7' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' : dev.protocol === 'ASTM' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'}`}>
                    {dev.protocol}
                  </span>
                  <span className={`inline-flex items-center gap-1 text-xs ${dev.isActive ? 'text-emerald-600' : 'text-muted-foreground'}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${dev.isActive ? 'bg-emerald-500 animate-pulse' : 'bg-gray-400'}`} />
                    {dev.isActive ? t('Active', 'نشط') : t('Inactive', 'غير نشط')}
                  </span>
                </div>
              </div>
            ))}
            {devices.length === 0 && (
              <div className="col-span-full text-center py-12 text-muted-foreground">
                <Server className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>{t('No analyzers configured yet', 'لم يتم إعداد أجهزة تحليل بعد')}</p>
                <p className="text-xs mt-1">{t('Add your hematology analyzer to start importing results', 'أضف جهاز التحليل لبدء استيراد النتائج')}</p>
              </div>
            )}
          </div>
        </TabsContent>

        {/* === FILE IMPORT TAB === */}
        <TabsContent value="import" className="space-y-4">
          <div className="bg-card rounded-xl border border-border p-6 space-y-4">
            <h3 className="font-semibold text-foreground flex items-center gap-2"><Upload className="w-5 h-5" /> {t('Import HL7/ASTM/CSV File', 'استيراد ملف HL7/ASTM/CSV')}</h3>
            <p className="text-sm text-muted-foreground">{t('Upload a file exported from your hematology analyzer. Supports HL7 v2.x, ASTM E1394, and CSV formats.', 'ارفع ملف مُصدَّر من جهاز التحليل. يدعم HL7 v2.x و ASTM E1394 و CSV.')}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">{t('Device (optional)', 'الجهاز (اختياري)')}</label>
                <Select value={selectedDeviceId} onValueChange={setSelectedDeviceId}>
                  <SelectTrigger><SelectValue placeholder={t('Select device...', 'اختر جهاز...')} /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">{t('Not selected', 'بدون اختيار')}</SelectItem>
                    {devicesForSelect.map(d => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">{t('Shift (auto)', 'الوردية (تلقائي)')}</label>
                <div className="h-10 rounded-md border border-input bg-background px-3 text-sm flex items-center text-foreground">
                  {currentShift ? `${currentShift.type === 'morning' ? t('Morning', 'صباحية') : t('Evening', 'مسائية')} — ID: ${currentShift.id}` : t('No active shift', 'لا توجد وردية نشطة')}
                </div>
              </div>
            </div>

            <div className="border-2 border-dashed border-border rounded-xl p-8 text-center hover:border-primary/40 transition-colors cursor-pointer" onClick={() => fileRef.current?.click()}>
              <Upload className="w-10 h-10 mx-auto mb-3 text-muted-foreground" />
              <p className="text-sm font-medium text-foreground">{t('Click to upload or drag file', 'اضغط لرفع أو اسحب ملف')}</p>
              <p className="text-xs text-muted-foreground mt-1">.hl7, .astm, .csv, .txt</p>
              <input ref={fileRef} type="file" accept=".hl7,.astm,.csv,.txt,.dat" className="hidden" onChange={handleFileUpload} />
            </div>
          </div>

          {importResult && <ResultsPreview result={importResult} protocol={detectedProtocol} pendingVisits={pendingVisits} selectedVisitId={selectedVisitId} setSelectedVisitId={setSelectedVisitId} onApply={handleApplyToVisit} onClear={() => setImportResult(null)} t={t} />}
        </TabsContent>

        {/* === PASTE TAB === */}
        <TabsContent value="paste" className="space-y-4">
          <div className="bg-card rounded-xl border border-border p-6 space-y-4">
            <h3 className="font-semibold text-foreground flex items-center gap-2"><FileText className="w-5 h-5" /> {t('Paste HL7/ASTM Message', 'لصق رسالة HL7/ASTM')}</h3>
            <p className="text-sm text-muted-foreground">{t('Paste raw HL7 or ASTM message content below', 'الصق محتوى رسالة HL7 أو ASTM أدناه')}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">{t('Device (optional)', 'الجهاز (اختياري)')}</label>
                <Select value={selectedDeviceId} onValueChange={setSelectedDeviceId}>
                  <SelectTrigger><SelectValue placeholder={t('Select device...', 'اختر جهاز...')} /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">{t('Not selected', 'بدون اختيار')}</SelectItem>
                    {devicesForSelect.map(d => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">{t('Shift (auto)', 'الوردية (تلقائي)')}</label>
                <div className="h-10 rounded-md border border-input bg-background px-3 text-sm flex items-center text-foreground">
                  {currentShift ? `${currentShift.type === 'morning' ? t('Morning', 'صباحية') : t('Evening', 'مسائية')} — ID: ${currentShift.id}` : t('No active shift', 'لا توجد وردية نشطة')}
                </div>
              </div>
            </div>

            <textarea
              className="w-full h-48 font-mono text-xs bg-muted/50 border border-border rounded-xl p-4 focus:outline-none focus:ring-2 focus:ring-ring resize-y text-foreground"
              placeholder={`MSH|^~\\&|ANALYZER|LAB|LIS|LAB|...\nPID|1||12345||DOE^JOHN||...\nOBR|1|SMP001|...\nOBX|1|NM|WBC^WBC||7.5|10*3/uL|4.0-11.0|N|||F`}
              value={rawContent}
              onChange={e => setRawContent(e.target.value)}
            />
            <Button onClick={() => { if (rawContent.trim()) processContent(rawContent); }} className="gap-2" disabled={!rawContent.trim()}>
              <Activity className="w-4 h-4" /> {t('Parse Message', 'تحليل الرسالة')}
            </Button>
          </div>

          {importResult && <ResultsPreview result={importResult} protocol={detectedProtocol} pendingVisits={pendingVisits} selectedVisitId={selectedVisitId} setSelectedVisitId={setSelectedVisitId} onApply={handleApplyToVisit} onClear={() => setImportResult(null)} t={t} />}
        </TabsContent>

        {/* === CBC RESULTS TABLE TAB === */}
        <TabsContent value="results" className="space-y-4">
          <div className="bg-card rounded-xl border border-border p-6">
            <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
              <div>
                <h3 className="font-semibold text-foreground">{t('CBC Results Table', 'جدول نتائج CBC')}</h3>
                <p className="text-sm text-muted-foreground">{t('Saved analyzer imports linked to shift queue numbers', 'استيراد نتائج الأجهزة وربطها بأرقام الدور في الوردية')}</p>
              </div>
            </div>

            {cbcResults.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground">
                <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>{t('No CBC results saved yet', 'لا توجد نتائج CBC محفوظة بعد')}</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="text-start p-3 font-medium text-muted-foreground">{t('Date', 'التاريخ')}</th>
                      <th className="text-start p-3 font-medium text-muted-foreground">{t('Queue #', 'رقم الدور')}</th>
                      <th className="text-start p-3 font-medium text-muted-foreground">{t('Patient', 'المريض')}</th>
                      <th className="text-start p-3 font-medium text-muted-foreground">{t('Sample', 'العينة')}</th>
                      <th className="text-start p-3 font-medium text-muted-foreground">{t('Device', 'الجهاز')}</th>
                      <th className="text-start p-3 font-medium text-muted-foreground">{t('Protocol', 'البروتوكول')}</th>
                      <th className="text-start p-3 font-medium text-muted-foreground">{t('Params', 'المعاملات')}</th>
                      <th className="text-end p-3 font-medium text-muted-foreground">{t('Actions', 'إجراءات')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cbcResults.map(r => {
                      const isOpen = expandedCbcId === r.id;
                      return (
                        <React.Fragment key={r.id}>
                          <tr className="border-b border-border/50 hover:bg-muted/30">
                            <td className="p-3">
                              <button onClick={() => setExpandedCbcId(isOpen ? null : r.id)} className="inline-flex items-center gap-2 text-foreground hover:text-foreground/80">
                                {isOpen ? <ChevronDown className="w-4 h-4 text-muted-foreground" /> : <ChevronRight className="w-4 h-4 text-muted-foreground" />}
                                {new Date(r.createdAt).toLocaleString()}
                              </button>
                            </td>
                            <td className="p-3 font-mono">{r.queueNumber ?? '-'}</td>
                            <td className="p-3">{r.patientName || '-'}</td>
                            <td className="p-3 font-mono">{r.sampleId || '-'}</td>
                            <td className="p-3">{r.deviceName || '-'}</td>
                            <td className="p-3"><span className="text-xs font-medium px-2 py-0.5 rounded-full bg-primary/10 text-primary">{String(r.protocol)}</span></td>
                            <td className="p-3">{r.parameters.length}</td>
                            <td className="p-3 text-end">
                              <button onClick={() => { deleteCBCResult(r.id); toast.success(t('Deleted', 'تم الحذف')); }} className="p-1.5 rounded hover:bg-destructive/10 text-destructive">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                          {isOpen && (
                            <tr className="border-b border-border/50">
                              <td colSpan={8} className="p-3">
                                <div className="bg-muted/20 rounded-xl border border-border/40 p-4 overflow-x-auto">
                                  <table className="w-full text-xs">
                                    <thead>
                                      <tr className="border-b border-border">
                                        <th className="text-start py-2 px-3 font-medium text-muted-foreground">{t('Parameter', 'المعامل')}</th>
                                        <th className="text-start py-2 px-3 font-medium text-muted-foreground">{t('Code', 'الرمز')}</th>
                                        <th className="text-start py-2 px-3 font-medium text-muted-foreground">{t('Value', 'القيمة')}</th>
                                        <th className="text-start py-2 px-3 font-medium text-muted-foreground">{t('Unit', 'الوحدة')}</th>
                                        <th className="text-start py-2 px-3 font-medium text-muted-foreground">{t('Range', 'المدى')}</th>
                                        <th className="text-start py-2 px-3 font-medium text-muted-foreground">{t('Flag', 'العلامة')}</th>
                                      </tr>
                                    </thead>
                                    <tbody>
                                      {r.parameters.map((p, i) => (
                                        <tr key={i} className="border-b border-border/30">
                                          <td className="py-2 px-3 font-medium text-foreground">{p.name}</td>
                                          <td className="py-2 px-3 font-mono text-muted-foreground">{p.code}</td>
                                          <td className="py-2 px-3 font-semibold text-foreground">{p.value}</td>
                                          <td className="py-2 px-3 text-muted-foreground">{p.unit}</td>
                                          <td className="py-2 px-3 text-muted-foreground">{p.normalRange}</td>
                                          <td className="py-2 px-3">
                                            {p.flag === 'high' && <span className="text-[11px] font-bold text-red-500 flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> H</span>}
                                            {p.flag === 'low' && <span className="text-[11px] font-bold text-blue-500 flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> L</span>}
                                            {p.flag === 'normal' && <span className="text-[11px] text-emerald-500">N</span>}
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Results preview component
function ResultsPreview({ result, protocol, pendingVisits, selectedVisitId, setSelectedVisitId, onApply, onClear, t }: {
  result: CBCResult; protocol: string; pendingVisits: any[]; selectedVisitId: string; setSelectedVisitId: (v: string) => void; onApply: () => void; onClear: () => void; t: (en: string, ar: string) => string;
}) {
  return (
    <div className="bg-card rounded-xl border border-border p-6 space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
          <h3 className="font-semibold text-foreground">{t('Parsed Results', 'النتائج المحللة')}</h3>
          <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-primary/10 text-primary">{protocol}</span>
        </div>
        <button onClick={onClear} className="text-muted-foreground hover:text-foreground"><X className="w-5 h-5" /></button>
      </div>

      {result.sampleId && (
        <div className="flex gap-4 text-sm flex-wrap">
          <span className="text-muted-foreground">{t('Sample', 'العينة')}: <strong className="text-foreground">{result.sampleId}</strong></span>
          {result.patientName && <span className="text-muted-foreground">{t('Patient', 'المريض')}: <strong className="text-foreground">{result.patientName}</strong></span>}
          {extractQueueNumber(result.sampleId) !== undefined && <span className="text-muted-foreground">{t('Queue # (from shift)', 'رقم الدور (من الوردية)')}: <strong className="text-foreground">{extractQueueNumber(result.sampleId)}</strong></span>}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-start py-2 px-3 font-medium text-muted-foreground">{t('Parameter', 'المعامل')}</th>
              <th className="text-start py-2 px-3 font-medium text-muted-foreground">{t('Code', 'الرمز')}</th>
              <th className="text-start py-2 px-3 font-medium text-muted-foreground">{t('Value', 'القيمة')}</th>
              <th className="text-start py-2 px-3 font-medium text-muted-foreground">{t('Unit', 'الوحدة')}</th>
              <th className="text-start py-2 px-3 font-medium text-muted-foreground">{t('Range', 'المدى')}</th>
              <th className="text-start py-2 px-3 font-medium text-muted-foreground">{t('Flag', 'العلامة')}</th>
            </tr>
          </thead>
          <tbody>
            {result.parameters.map((p, i) => (
              <tr key={i} className="border-b border-border/50 hover:bg-muted/30">
                <td className="py-2 px-3 font-medium text-foreground">{p.name}</td>
                <td className="py-2 px-3 font-mono text-xs text-muted-foreground">{p.code}</td>
                <td className="py-2 px-3 font-semibold text-foreground">{p.value}</td>
                <td className="py-2 px-3 text-muted-foreground">{p.unit}</td>
                <td className="py-2 px-3 text-muted-foreground">{p.normalRange}</td>
                <td className="py-2 px-3">
                  {p.flag === 'high' && <span className="text-xs font-bold text-red-500 flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> H</span>}
                  {p.flag === 'low' && <span className="text-xs font-bold text-blue-500 flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> L</span>}
                  {p.flag === 'normal' && <span className="text-xs text-emerald-500">N</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Apply to visit */}
      <div className="bg-muted/30 rounded-xl p-4 space-y-3">
        <h4 className="font-medium text-sm text-foreground">{t('Apply to Visit', 'تطبيق على زيارة')}</h4>
        <div className="flex gap-3 flex-wrap items-end">
          <div className="flex-1 min-w-[200px]">
            <label className="text-xs text-muted-foreground mb-1 block">{t('Select pending visit with hematology tests', 'اختر زيارة معلقة بها فحوصات دم')}</label>
            <Select value={selectedVisitId} onValueChange={setSelectedVisitId}>
              <SelectTrigger><SelectValue placeholder={t('Select visit...', 'اختر زيارة...')} /></SelectTrigger>
              <SelectContent>
                {pendingVisits.map(v => (
                  <SelectItem key={v.id} value={v.id}>
                    {t('Visit', 'زيارة')} #{v.queueNumber || '?'}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button onClick={onApply} disabled={!selectedVisitId} className="gap-2">
            <CheckCircle2 className="w-4 h-4" /> {t('Apply Results', 'تطبيق النتائج')}
          </Button>
        </div>
      </div>
    </div>
  );
}
