import React, { useState, useEffect, useRef } from 'react';
import { Timer, Play, Pause, RotateCcw, Calculator, Plus, Trash2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface ESREntry {
  id: string;
  sampleNumber: string;
  startTime: number;
  duration: number; // 60 minutes
  isRunning: boolean;
}

export default function Tools() {
  const [activeTab, setActiveTab] = useState<'esr' | 'lipid'>('esr');

  // ESR Timer
  const [esrTimers, setEsrTimers] = useState<ESREntry[]>([]);
  const [newSample, setNewSample] = useState('');
  const [newDuration, setNewDuration] = useState('60');
  const intervalRef = useRef<ReturnType<typeof setInterval>>();

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setEsrTimers(prev => prev.map(t => t));
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, []);

  const addESR = () => {
    if (!newSample.trim()) return;
    const mins = parseInt(newDuration) || 60;
    setEsrTimers(prev => [...prev, {
      id: crypto.randomUUID(),
      sampleNumber: newSample,
      startTime: Date.now(),
      duration: mins * 60 * 1000,
      isRunning: true,
    }]);
    setNewSample('');
  };

  const getRemaining = (t: ESREntry) => {
    if (!t.isRunning) return t.duration;
    const elapsed = Date.now() - t.startTime;
    return Math.max(0, t.duration - elapsed);
  };

  const formatTime = (ms: number) => {
    const mins = Math.floor(ms / 60000);
    const secs = Math.floor((ms % 60000) / 1000);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Lipid Calculator
  const [cholesterol, setCholesterol] = useState('');
  const [triglycerides, setTriglycerides] = useState('');
  const [hdl, setHdl] = useState('');
  const [ldlResult, setLdlResult] = useState<number | null>(null);
  const [vldlResult, setVldlResult] = useState<number | null>(null);

  const calculateLipid = () => {
    const tc = parseFloat(cholesterol);
    const tg = parseFloat(triglycerides);
    const h = parseFloat(hdl);
    if (isNaN(tc) || isNaN(tg) || isNaN(h)) return;
    const vldl = tg / 5;
    const ldl = tc - h - vldl;
    setVldlResult(Math.round(vldl * 10) / 10);
    setLdlResult(Math.round(ldl * 10) / 10);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="page-header">Tools</h1>

      <div className="flex gap-2">
        <button onClick={() => setActiveTab('esr')} className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 ${activeTab === 'esr' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
          <Timer className="w-4 h-4" /> ESR Timer
        </button>
        <button onClick={() => setActiveTab('lipid')} className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 ${activeTab === 'lipid' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
          <Calculator className="w-4 h-4" /> Lipid Calculator
        </button>
      </div>

      {activeTab === 'esr' && (
        <div className="bg-card rounded-xl border border-border p-6">
          <h2 className="font-heading font-semibold text-foreground mb-4">ESR Timer (60 min countdown)</h2>

          <div className="flex gap-2 mb-6 flex-wrap">
            <Input
              value={newSample}
              onChange={e => setNewSample(e.target.value)}
              placeholder="Sample number..."
              onKeyDown={e => e.key === 'Enter' && addESR()}
              className="max-w-[180px]"
            />
            <Input
              type="number"
              value={newDuration}
              onChange={e => setNewDuration(e.target.value)}
              placeholder="Minutes"
              className="max-w-[100px]"
              min="1"
            />
            <Button onClick={addESR} className="gap-2"><Plus className="w-4 h-4" /> Start</Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {esrTimers.map(t => {
              const remaining = getRemaining(t);
              const pct = ((t.duration - remaining) / t.duration) * 100;
              const done = remaining <= 0;

              return (
                <div key={t.id} className={`rounded-xl border p-4 ${done ? 'border-success bg-success/5' : 'border-border bg-card'}`}>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-heading font-bold text-foreground">#{t.sampleNumber}</span>
                    <button onClick={() => setEsrTimers(p => p.filter(x => x.id !== t.id))} className="p-1 rounded hover:bg-destructive/10 text-destructive"><Trash2 className="w-4 h-4" /></button>
                  </div>

                  <div className={`text-3xl font-mono font-bold text-center mb-3 ${done ? 'text-success' : 'text-primary'}`}>
                    {done ? 'DONE!' : formatTime(remaining)}
                  </div>

                  <div className="w-full bg-muted rounded-full h-2">
                    <div className={`h-2 rounded-full transition-all duration-1000 ${done ? 'bg-success' : 'bg-primary'}`} style={{ width: `${pct}%` }}></div>
                  </div>
                </div>
              );
            })}
            {esrTimers.length === 0 && (
              <div className="col-span-full text-center text-muted-foreground py-8">
                Add a sample number to start the ESR timer
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'lipid' && (
        <div className="bg-card rounded-xl border border-border p-6 max-w-md">
          <h2 className="font-heading font-semibold text-foreground mb-4">Lipid Calculator (Friedewald)</h2>
          <p className="text-sm text-muted-foreground mb-4">LDL = Total Cholesterol - HDL - (Triglycerides / 5)</p>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Total Cholesterol (mg/dL)</label>
              <Input type="number" value={cholesterol} onChange={e => setCholesterol(e.target.value)} placeholder="200" />
            </div>
            <div>
              <label className="text-sm font-medium">Triglycerides (mg/dL)</label>
              <Input type="number" value={triglycerides} onChange={e => setTriglycerides(e.target.value)} placeholder="150" />
            </div>
            <div>
              <label className="text-sm font-medium">HDL (mg/dL)</label>
              <Input type="number" value={hdl} onChange={e => setHdl(e.target.value)} placeholder="45" />
            </div>

            <Button onClick={calculateLipid} className="w-full gap-2"><Calculator className="w-4 h-4" /> Calculate</Button>

            {ldlResult !== null && vldlResult !== null && (
              <div className="mt-4 p-4 rounded-lg bg-primary/5 border border-primary/20 space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-foreground">LDL:</span>
                  <span className={`text-sm font-bold ${ldlResult > 130 ? 'text-destructive' : 'text-success'}`}>{ldlResult} mg/dL</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-foreground">VLDL:</span>
                  <span className={`text-sm font-bold ${vldlResult > 30 ? 'text-destructive' : 'text-success'}`}>{vldlResult} mg/dL</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
