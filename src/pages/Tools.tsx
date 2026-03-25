import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { Timer, Play, Pause, RotateCcw, Calculator, Plus, Trash2, Volume2, Bell, FlaskConical, VolumeX } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { ALARM_SOUNDS, AlarmSound, playAlarmSound, getStoredAlarmSound, setStoredAlarmSound } from '@/lib/alarmSounds';

interface ESREntry { id: string; sampleNumber: string; startTime: number; duration: number; isRunning: boolean; notified?: boolean; dismissed?: boolean; }

export default function Tools() {
  const { t, language } = useTheme();
  const [activeTab, setActiveTab] = useState<'esr' | 'lipid' | 'calcium'>('esr');
  const [esrTimers, setEsrTimers] = useState<ESREntry[]>([]);
  const [newSample, setNewSample] = useState('');
  const [newDuration, setNewDuration] = useState('60');
  const [alarmSound, setAlarmSound] = useState<AlarmSound>(getStoredAlarmSound());
  const [tick, setTick] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval>>();
  const alarmIntervalRef = useRef<ReturnType<typeof setInterval>>();

  // Force re-render every second for countdown display
  useEffect(() => {
    intervalRef.current = setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(intervalRef.current);
  }, []);

  // Check for finished timers and play alarm
  useEffect(() => {
    const hasActiveAlarm = esrTimers.some(t => {
      if (!t.isRunning || t.dismissed) return false;
      const remaining = Math.max(0, t.duration - (Date.now() - t.startTime));
      return remaining <= 0;
    });

    // Notify once
    esrTimers.forEach(timer => {
      if (!timer.isRunning || timer.notified || timer.dismissed) return;
      const remaining = Math.max(0, timer.duration - (Date.now() - timer.startTime));
      if (remaining <= 0 && !timer.notified) {
        setEsrTimers(prev => prev.map(t => t.id === timer.id ? { ...t, notified: true } : t));
        toast.success(
          `⏱️ ESR #${timer.sampleNumber} - ${t('Time is up!', 'انتهى الوقت!')}`,
          { duration: 15000, style: { fontSize: '16px', fontWeight: 'bold' }, position: language === 'ar' ? 'top-left' : 'top-right' }
        );
      }
    });

    // Repeat alarm until dismissed
    if (hasActiveAlarm) {
      if (!alarmIntervalRef.current) {
        playAlarmSound(alarmSound);
        alarmIntervalRef.current = setInterval(() => playAlarmSound(alarmSound), 5000);
      }
    } else {
      if (alarmIntervalRef.current) {
        clearInterval(alarmIntervalRef.current);
        alarmIntervalRef.current = undefined;
      }
    }

    return () => {
      if (alarmIntervalRef.current) {
        clearInterval(alarmIntervalRef.current);
        alarmIntervalRef.current = undefined;
      }
    };
  }, [tick, esrTimers, alarmSound, t, language]);

  const addESR = () => {
    if (!newSample.trim()) return;
    const mins = parseInt(newDuration) || 60;
    setEsrTimers(prev => [...prev, { id: crypto.randomUUID(), sampleNumber: newSample, startTime: Date.now(), duration: mins * 60 * 1000, isRunning: true }]);
    setNewSample('');
  };

  const dismissAlarm = (id: string) => {
    setEsrTimers(prev => prev.map(t => t.id === id ? { ...t, dismissed: true } : t));
  };

  const getRemaining = (tt: ESREntry) => { if (!tt.isRunning) return tt.duration; return Math.max(0, tt.duration - (Date.now() - tt.startTime)); };
  const formatTime = (ms: number) => { const mins = Math.floor(ms / 60000); const secs = Math.floor((ms % 60000) / 1000); return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`; };

  const handleAlarmChange = (sound: AlarmSound) => {
    setAlarmSound(sound);
    setStoredAlarmSound(sound);
    playAlarmSound(sound);
    toast.success(t('Alarm sound updated', 'تم تحديث صوت المنبه'));
  };

  // Active countdown banner
  const activeTimers = esrTimers.filter(t => t.isRunning && !t.dismissed && getRemaining(t) > 0);
  const finishedTimers = esrTimers.filter(t => t.isRunning && !t.dismissed && getRemaining(t) <= 0);

  // Lipid calculator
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

  // Calcium correction
  const [totalCa, setTotalCa] = useState('');
  const [albumin, setAlbumin] = useState('');
  const [correctedCa, setCorrectedCa] = useState<number | null>(null);

  const calculateCorrectedCalcium = () => {
    const ca = parseFloat(totalCa);
    const alb = parseFloat(albumin);
    if (isNaN(ca) || isNaN(alb)) { toast.error(t('Enter valid values', 'أدخل قيم صحيحة')); return; }
    const corrected = Math.round((ca + 0.8 * (4.0 - alb)) * 100) / 100;
    setCorrectedCa(corrected);
  };

  const tabs = [
    { key: 'esr' as const, icon: Timer, label: t('ESR Timer', 'مؤقت ESR') },
    { key: 'lipid' as const, icon: Calculator, label: t('Lipid Calculator', 'حاسبة الدهون') },
    { key: 'calcium' as const, icon: FlaskConical, label: t('Calcium Correction', 'تصحيح الكالسيوم') },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="page-header">{t('Tools', 'الأدوات')}</h1>

      {/* Active timer notification banner */}
      {(activeTimers.length > 0 || finishedTimers.length > 0) && (
        <div className={`rounded-xl p-3 ${finishedTimers.length > 0 ? 'bg-destructive/10 border-2 border-destructive/30 animate-pulse' : 'bg-primary/10 border border-primary/20'}`}>
          <div className="flex items-center gap-3 flex-wrap">
            <Bell className={`w-5 h-5 ${finishedTimers.length > 0 ? 'text-destructive' : 'text-primary'}`} />
            {activeTimers.map(t => (
              <span key={t.id} className="inline-flex items-center gap-2 bg-card px-3 py-1.5 rounded-lg border border-border text-sm font-mono font-bold text-primary">
                #{t.sampleNumber}: {formatTime(getRemaining(t))}
              </span>
            ))}
            {finishedTimers.map(t => (
              <span key={t.id} className="inline-flex items-center gap-2 bg-destructive/15 px-3 py-1.5 rounded-lg border border-destructive/30 text-sm font-bold text-destructive">
                🔔 #{t.sampleNumber} — {language === 'ar' ? 'انتهى الوقت!' : 'TIME UP!'}
                <button onClick={() => dismissAlarm(t.id)} className="p-1 rounded hover:bg-destructive/20">
                  <VolumeX className="w-4 h-4" />
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="flex gap-2 flex-wrap">
        {tabs.map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)} className={`px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all duration-200 shadow-sm ${activeTab === tab.key ? 'bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-md scale-[1.02]' : 'bg-card text-muted-foreground border border-border hover:border-primary/30 hover:shadow'}`}>
            <tab.icon className="w-4 h-4" /> {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'esr' && (
        <div className="space-y-4">
          <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
            <h2 className="font-heading font-semibold text-foreground mb-4 flex items-center gap-2">
              <Timer className="w-5 h-5 text-primary" />
              {t('ESR Timer (custom countdown)', 'مؤقت ESR (عد تنازلي مخصص)')}
            </h2>
            <div className="flex gap-2 mb-4 flex-wrap">
              <Input value={newSample} onChange={e => setNewSample(e.target.value)} placeholder={t('Sample number...', 'رقم العينة...')} onKeyDown={e => e.key === 'Enter' && addESR()} className="max-w-[180px]" />
              <Input type="number" value={newDuration} onChange={e => setNewDuration(e.target.value)} placeholder={t('Minutes', 'دقائق')} className="max-w-[100px]" min="1" />
              <Button onClick={addESR} className="gap-2 rounded-xl bg-gradient-to-r from-primary to-primary/80 hover:shadow-lg transition-all duration-200">
                <Plus className="w-4 h-4" /> {t('Start', 'بدء')}
              </Button>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/50 border border-border/50">
              <Bell className="w-4 h-4 text-primary shrink-0" />
              <span className="text-sm font-medium text-foreground shrink-0">{t('Alarm Sound:', 'صوت المنبه:')}</span>
              <div className="flex gap-2 flex-wrap">
                {ALARM_SOUNDS.map(s => (
                  <button key={s.id} onClick={() => handleAlarmChange(s.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 flex items-center gap-1.5 ${alarmSound === s.id ? 'bg-primary text-primary-foreground shadow-md' : 'bg-card text-muted-foreground border border-border hover:border-primary/30'}`}>
                    <Volume2 className="w-3 h-3" /> {t(s.en, s.ar)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {esrTimers.map(tt => {
              const remaining = getRemaining(tt);
              const pct = ((tt.duration - remaining) / tt.duration) * 100;
              const done = remaining <= 0;
              return (
                <div key={tt.id} className={`rounded-2xl border p-5 transition-all duration-300 shadow-sm hover:shadow-md ${done && !tt.dismissed ? 'border-destructive/50 bg-gradient-to-br from-destructive/5 to-destructive/10 shadow-destructive/10 animate-pulse' : done && tt.dismissed ? 'border-success/50 bg-gradient-to-br from-success/5 to-success/10' : 'border-border bg-card'}`}>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-heading font-bold text-foreground text-lg">#{tt.sampleNumber}</span>
                    <div className="flex gap-1">
                      {done && !tt.dismissed && (
                        <button onClick={() => dismissAlarm(tt.id)} className="p-1.5 rounded-lg hover:bg-success/10 text-success transition-colors" title={t('Stop alarm', 'إيقاف المنبه')}>
                          <VolumeX className="w-4 h-4" />
                        </button>
                      )}
                      <button onClick={() => setEsrTimers(p => p.filter(x => x.id !== tt.id))} className="p-1.5 rounded-lg hover:bg-destructive/10 text-destructive transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                  <div className={`text-4xl font-mono font-bold text-center mb-4 tracking-wider ${done ? 'text-success' : 'text-primary'}`}>
                    {done ? `✅ ${t('DONE!', 'تم!')}` : formatTime(remaining)}
                  </div>
                  <div className="w-full bg-muted rounded-full h-2.5 overflow-hidden">
                    <div className={`h-full rounded-full transition-all duration-1000 ${done ? 'bg-gradient-to-r from-success to-success/70' : 'bg-gradient-to-r from-primary to-primary/70'}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
            {esrTimers.length === 0 && (
              <div className="col-span-full text-center text-muted-foreground py-12 bg-card rounded-2xl border border-dashed border-border">
                <Timer className="w-10 h-10 mx-auto mb-3 text-muted-foreground/40" />
                {t('Add a sample number to start the ESR timer', 'أضف رقم عينة لبدء مؤقت ESR')}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'lipid' && (
        <div className="bg-card rounded-2xl border border-border p-6 max-w-md shadow-sm">
          <h2 className="font-heading font-semibold text-foreground mb-4 flex items-center gap-2">
            <Calculator className="w-5 h-5 text-primary" />
            {t('Lipid Calculator (Friedewald)', 'حاسبة الدهون (فريدوالد)')}
          </h2>
          <p className="text-sm text-muted-foreground mb-4 bg-muted/50 rounded-lg px-3 py-2">LDL = Total Cholesterol - HDL - (Triglycerides / 5)</p>
          <div className="space-y-4">
            <div><label className="text-sm font-medium">{t('Total Cholesterol (mg/dL)', 'الكوليسترول الكلي (mg/dL)')}</label><Input type="number" value={cholesterol} onChange={e => setCholesterol(e.target.value)} placeholder="200" /></div>
            <div><label className="text-sm font-medium">{t('Triglycerides (mg/dL)', 'الدهون الثلاثية (mg/dL)')}</label><Input type="number" value={triglycerides} onChange={e => setTriglycerides(e.target.value)} placeholder="150" /></div>
            <div><label className="text-sm font-medium">{t('HDL (mg/dL)', 'HDL (mg/dL)')}</label><Input type="number" value={hdl} onChange={e => setHdl(e.target.value)} placeholder="45" /></div>
            <Button onClick={calculateLipid} className="w-full gap-2 rounded-xl bg-gradient-to-r from-primary to-primary/80 hover:shadow-lg transition-all duration-200">
              <Calculator className="w-4 h-4" /> {t('Calculate', 'حساب')}
            </Button>
            {ldlResult !== null && vldlResult !== null && (
              <div className="mt-4 p-4 rounded-xl bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/20 space-y-3">
                <div className="flex justify-between items-center"><span className="text-sm font-medium text-foreground">LDL:</span><span className={`text-lg font-bold ${ldlResult > 130 ? 'text-destructive' : 'text-success'}`}>{ldlResult} mg/dL</span></div>
                <div className="flex justify-between items-center"><span className="text-sm font-medium text-foreground">VLDL:</span><span className={`text-lg font-bold ${vldlResult > 30 ? 'text-destructive' : 'text-success'}`}>{vldlResult} mg/dL</span></div>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'calcium' && (
        <div className="bg-card rounded-2xl border border-border p-6 max-w-md shadow-sm">
          <h2 className="font-heading font-semibold text-foreground mb-4 flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-primary" />
            {t('Corrected Calcium Calculator', 'حاسبة الكالسيوم المصحح')}
          </h2>
          <p className="text-sm text-muted-foreground mb-4 bg-muted/50 rounded-lg px-3 py-2">Corrected Ca = Total Ca + 0.8 × (4.0 − Albumin)</p>
          <div className="space-y-4">
            <div><label className="text-sm font-medium">{t('Total Calcium (mg/dL)', 'الكالسيوم الكلي (mg/dL)')}</label><Input type="number" value={totalCa} onChange={e => setTotalCa(e.target.value)} placeholder="8.5" step="0.1" /></div>
            <div><label className="text-sm font-medium">{t('Albumin (g/dL)', 'الألبومين (g/dL)')}</label><Input type="number" value={albumin} onChange={e => setAlbumin(e.target.value)} placeholder="4.0" step="0.1" /></div>
            <Button onClick={calculateCorrectedCalcium} className="w-full gap-2 rounded-xl bg-gradient-to-r from-primary to-primary/80 hover:shadow-lg transition-all duration-200">
              <Calculator className="w-4 h-4" /> {t('Calculate', 'حساب')}
            </Button>
            {correctedCa !== null && (
              <div className="mt-4 p-4 rounded-xl bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/20 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-foreground">{t('Corrected Calcium:', 'الكالسيوم المصحح:')}</span>
                  <span className={`text-lg font-bold ${correctedCa > 10.5 ? 'text-destructive' : correctedCa < 8.5 ? 'text-blue-600' : 'text-success'}`}>{correctedCa} mg/dL</span>
                </div>
                <div className="text-xs text-muted-foreground">{t('Normal Range: 8.5 - 10.5 mg/dL', 'المعدل الطبيعي: 8.5 - 10.5 mg/dL')}</div>
                <div className="text-xs">
                  {correctedCa > 10.5 && <span className="text-destructive font-semibold">{t('⚠️ Hypercalcemia', '⚠️ فرط كالسيوم الدم')}</span>}
                  {correctedCa < 8.5 && <span className="text-blue-600 font-semibold">{t('⚠️ Hypocalcemia', '⚠️ نقص كالسيوم الدم')}</span>}
                  {correctedCa >= 8.5 && correctedCa <= 10.5 && <span className="text-success font-semibold">{t('✅ Normal', '✅ طبيعي')}</span>}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
