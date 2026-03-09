import React, { useState, useEffect, useRef } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { Timer, Play, Pause, RotateCcw, Calculator, Plus, Trash2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface ESREntry { id: string; sampleNumber: string; startTime: number; duration: number; isRunning: boolean; }

export default function Tools() {
  const { t } = useTheme();
  const [activeTab, setActiveTab] = useState<'esr' | 'lipid'>('esr');
  const [esrTimers, setEsrTimers] = useState<ESREntry[]>([]);
  const [newSample, setNewSample] = useState('');
  const [newDuration, setNewDuration] = useState('60');
  const intervalRef = useRef<ReturnType<typeof setInterval>>();

  useEffect(() => { intervalRef.current = setInterval(() => { setEsrTimers(prev => prev.map(t => t)); }, 1000); return () => clearInterval(intervalRef.current); }, []);

  const addESR = () => {
    if (!newSample.trim()) return;
    const mins = parseInt(newDuration) || 60;
    setEsrTimers(prev => [...prev, { id: crypto.randomUUID(), sampleNumber: newSample, startTime: Date.now(), duration: mins * 60 * 1000, isRunning: true }]);
    setNewSample('');
  };

  const getRemaining = (tt: ESREntry) => { if (!tt.isRunning) return tt.duration; return Math.max(0, tt.duration - (Date.now() - tt.startTime)); };
  const formatTime = (ms: number) => { const mins = Math.floor(ms / 60000); const secs = Math.floor((ms % 60000) / 1000); return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`; };

  const [cholesterol, setCholesterol] = useState('');
  const [triglycerides, setTriglycerides] = useState('');
  const [hdl, setHdl] = useState('');
  const [ldlResult, setLdlResult] = useState<number | null>(null);
  const [vldlResult, setVldlResult] = useState<number | null>(null);

  const calculateLipid = () => {
    const tc = parseFloat(cholesterol); const tg = parseFloat(triglycerides); const h = parseFloat(hdl);
    if (isNaN(tc) || isNaN(tg) || isNaN(h)) return;
    setVldlResult(Math.round(tg / 5 * 10) / 10);
    setLdlResult(Math.round((tc - h - tg / 5) * 10) / 10);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="page-header">{t('Tools', 'الأدوات')}</h1>

      <div className="flex gap-2">
        <button onClick={() => setActiveTab('esr')} className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 ${activeTab === 'esr' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
          <Timer className="w-4 h-4" /> {t('ESR Timer', 'مؤقت ESR')}
        </button>
        <button onClick={() => setActiveTab('lipid')} className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 ${activeTab === 'lipid' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
          <Calculator className="w-4 h-4" /> {t('Lipid Calculator', 'حاسبة الدهون')}
        </button>
      </div>

      {activeTab === 'esr' && (
        <div className="bg-card rounded-xl border border-border p-6">
          <h2 className="font-heading font-semibold text-foreground mb-4">{t('ESR Timer (custom countdown)', 'مؤقت ESR (عد تنازلي مخصص)')}</h2>
          <div className="flex gap-2 mb-6 flex-wrap">
            <Input value={newSample} onChange={e => setNewSample(e.target.value)} placeholder={t('Sample number...', 'رقم العينة...')} onKeyDown={e => e.key === 'Enter' && addESR()} className="max-w-[180px]" />
            <Input type="number" value={newDuration} onChange={e => setNewDuration(e.target.value)} placeholder={t('Minutes', 'دقائق')} className="max-w-[100px]" min="1" />
            <Button onClick={addESR} className="gap-2"><Plus className="w-4 h-4" /> {t('Start', 'بدء')}</Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {esrTimers.map(tt => {
              const remaining = getRemaining(tt);
              const pct = ((tt.duration - remaining) / tt.duration) * 100;
              const done = remaining <= 0;
              return (
                <div key={tt.id} className={`rounded-xl border p-4 ${done ? 'border-success bg-success/5' : 'border-border bg-card'}`}>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-heading font-bold text-foreground">#{tt.sampleNumber}</span>
                    <button onClick={() => setEsrTimers(p => p.filter(x => x.id !== tt.id))} className="p-1 rounded hover:bg-destructive/10 text-destructive"><Trash2 className="w-4 h-4" /></button>
                  </div>
                  <div className={`text-3xl font-mono font-bold text-center mb-3 ${done ? 'text-success' : 'text-primary'}`}>{done ? t('DONE!', 'تم!') : formatTime(remaining)}</div>
                  <div className="w-full bg-muted rounded-full h-2"><div className={`h-2 rounded-full transition-all duration-1000 ${done ? 'bg-success' : 'bg-primary'}`} style={{ width: `${pct}%` }}></div></div>
                </div>
              );
            })}
            {esrTimers.length === 0 && <div className="col-span-full text-center text-muted-foreground py-8">{t('Add a sample number to start the ESR timer', 'أضف رقم عينة لبدء مؤقت ESR')}</div>}
          </div>
        </div>
      )}

      {activeTab === 'lipid' && (
        <div className="bg-card rounded-xl border border-border p-6 max-w-md">
          <h2 className="font-heading font-semibold text-foreground mb-4">{t('Lipid Calculator (Friedewald)', 'حاسبة الدهون (فريدوالد)')}</h2>
          <p className="text-sm text-muted-foreground mb-4">LDL = Total Cholesterol - HDL - (Triglycerides / 5)</p>
          <div className="space-y-4">
            <div><label className="text-sm font-medium">{t('Total Cholesterol (mg/dL)', 'الكوليسترول الكلي (mg/dL)')}</label><Input type="number" value={cholesterol} onChange={e => setCholesterol(e.target.value)} placeholder="200" /></div>
            <div><label className="text-sm font-medium">{t('Triglycerides (mg/dL)', 'الدهون الثلاثية (mg/dL)')}</label><Input type="number" value={triglycerides} onChange={e => setTriglycerides(e.target.value)} placeholder="150" /></div>
            <div><label className="text-sm font-medium">{t('HDL (mg/dL)', 'HDL (mg/dL)')}</label><Input type="number" value={hdl} onChange={e => setHdl(e.target.value)} placeholder="45" /></div>
            <Button onClick={calculateLipid} className="w-full gap-2"><Calculator className="w-4 h-4" /> {t('Calculate', 'حساب')}</Button>
            {ldlResult !== null && vldlResult !== null && (
              <div className="mt-4 p-4 rounded-lg bg-primary/5 border border-primary/20 space-y-2">
                <div className="flex justify-between"><span className="text-sm font-medium text-foreground">LDL:</span><span className={`text-sm font-bold ${ldlResult > 130 ? 'text-destructive' : 'text-success'}`}>{ldlResult} mg/dL</span></div>
                <div className="flex justify-between"><span className="text-sm font-medium text-foreground">VLDL:</span><span className={`text-sm font-bold ${vldlResult > 30 ? 'text-destructive' : 'text-success'}`}>{vldlResult} mg/dL</span></div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
