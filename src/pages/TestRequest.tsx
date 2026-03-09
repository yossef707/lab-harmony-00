import React, { useState, useMemo } from 'react';
import { useData } from '@/contexts/DataContext';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { ShoppingCart, X, Printer, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { RequestedTest } from '@/types';
import { toast } from 'sonner';

export default function TestRequest() {
  const { tests, categories, visits, patients, updateVisit, settings } = useData();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const visitId = searchParams.get('visitId');
  const visit = visits.find(v => v.id === visitId);
  const patient = patients.find(p => p.id === visit?.patientId);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [cart, setCart] = useState<RequestedTest[]>(visit?.tests || []);
  const [testSearch, setTestSearch] = useState('');

  const filteredTests = useMemo(() => {
    let t = tests.filter(t => !t.isProfile || t.profileTests?.length);
    if (activeCategory !== 'all') t = t.filter(t => t.categoryId === activeCategory);
    if (testSearch) t = t.filter(t => t.name.toLowerCase().includes(testSearch.toLowerCase()));
    return t;
  }, [tests, activeCategory, testSearch]);

  const total = cart.reduce((s, t) => s + t.price, 0);

  if (!visit || !patient) {
    return (
      <div className="space-y-4 animate-fade-in">
        <h1 className="page-header">Test Request</h1>
        <div className="bg-card rounded-xl border border-border p-8 text-center">
          <p className="text-muted-foreground mb-4">Please select a visit from the Visits page first.</p>
          <Button onClick={() => navigate('/visits')}>Go to Visits</Button>
        </div>
      </div>
    );
  }

  const addToCart = (testId: string) => {
    const test = tests.find(t => t.id === testId);
    if (!test) return;

    if (test.isProfile && test.profileTests?.length) {
      // Add profile sub-tests
      const newItems: RequestedTest[] = [];
      // Add header
      if (!cart.find(c => c.testId === test.id)) {
        newItems.push({ id: crypto.randomUUID(), testId: test.id, testName: test.name, price: test.price, unit: '', normalRange: '' });
      }
      test.profileTests.forEach(subId => {
        if (!cart.find(c => c.testId === subId)) {
          const sub = tests.find(t => t.id === subId);
          if (sub) newItems.push({ id: crypto.randomUUID(), testId: sub.id, testName: sub.name, price: 0, unit: sub.unit, normalRange: sub.normalRange });
        }
      });
      if (newItems.length > 0) setCart(prev => [...prev, ...newItems]);
      else toast.info('Already added');
    } else {
      if (cart.find(c => c.testId === testId)) { toast.info('Already added'); return; }
      setCart(prev => [...prev, { id: crypto.randomUUID(), testId: test.id, testName: test.name, price: test.price, unit: test.unit, normalRange: test.normalRange }]);
    }
  };

  const removeFromCart = (id: string) => setCart(prev => prev.filter(t => t.id !== id));

  const handleSave = () => {
    updateVisit({ ...visit, tests: cart, totalAmount: total, status: cart.length > 0 ? 'in_progress' : 'pending' });
    toast.success('Test request saved');
  };

  const handlePrintReceipt = () => {
    const receiptWindow = window.open('', '_blank', 'width=300,height=600');
    if (!receiptWindow) return;
    receiptWindow.document.write(`
      <html><head><title>Receipt</title>
      <style>body{font-family:monospace;font-size:12px;width:280px;margin:0 auto;padding:10px}
      .center{text-align:center}.line{border-top:1px dashed #000;margin:8px 0}
      .row{display:flex;justify-content:space-between}.bold{font-weight:bold}
      </style></head><body>
      <div class="center"><strong>${settings.labName}</strong><br/>${settings.labAddress || ''}<br/>${settings.labPhone || ''}</div>
      <div class="line"></div>
      <div>Patient: <strong>${patient.name}</strong></div>
      <div>Date: ${new Date().toLocaleDateString()}</div>
      <div>Doctor: ${visit.referringDoctor || '-'}</div>
      <div class="line"></div>
      ${cart.filter(t => t.price > 0).map(t => `<div class="row"><span>${t.testName}</span><span>$${t.price}</span></div>`).join('')}
      <div class="line"></div>
      <div class="row bold"><span>TOTAL</span><span>$${total}</span></div>
      <div class="line"></div>
      <div class="center">Thank you!</div>
      <script>setTimeout(()=>window.print(),200)</script>
      </body></html>
    `);
    receiptWindow.document.close();
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="page-header">Test Request</h1>
          <p className="text-sm text-muted-foreground">Patient: <span className="font-medium text-foreground">{patient.name}</span> | Doctor: {visit.referringDoctor || '-'}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Test Selection - POS Style */}
        <div className="lg:col-span-2 space-y-4">
          {/* Category tabs */}
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setActiveCategory('all')} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${activeCategory === 'all' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}>
              All
            </button>
            {categories.map(c => (
              <button key={c.id} onClick={() => setActiveCategory(c.id)} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${activeCategory === c.id ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}>
                {c.name}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input value={testSearch} onChange={e => setTestSearch(e.target.value)} placeholder="Search tests..." className="pl-10" />
          </div>

          {/* Test buttons grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {filteredTests.map(t => {
              const inCart = cart.some(c => c.testId === t.id);
              const cat = categories.find(c => c.id === t.categoryId);
              return (
                <button
                  key={t.id}
                  onClick={() => addToCart(t.id)}
                  className={`p-3 rounded-xl border text-left transition-all duration-150 ${
                    inCart ? 'border-primary bg-primary/5 shadow-sm' : 'border-border bg-card hover:border-primary/30 hover:shadow-sm'
                  }`}
                >
                  <div className="text-xs font-medium text-primary/60 mb-1" style={{ color: cat?.color }}>{cat?.name}</div>
                  <div className="text-sm font-medium text-foreground leading-tight">{t.name}</div>
                  <div className="text-sm font-bold text-primary mt-1">${t.price}</div>
                  {t.isProfile && <div className="text-xs text-accent mt-0.5">Profile</div>}
                </button>
              );
            })}
          </div>
        </div>

        {/* Cart */}
        <div className="bg-card rounded-xl border border-border p-4 h-fit sticky top-4">
          <div className="flex items-center gap-2 mb-4">
            <ShoppingCart className="w-5 h-5 text-primary" />
            <h2 className="font-heading font-semibold text-foreground">Order ({cart.length})</h2>
          </div>

          {cart.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">No tests selected</p>
          ) : (
            <div className="space-y-2 max-h-[400px] overflow-auto">
              {cart.map(item => (
                <div key={item.id} className={`flex items-center justify-between gap-2 p-2 rounded-lg ${item.price === 0 ? 'bg-muted/30 pl-6' : 'bg-muted/50'}`}>
                  <span className="text-sm text-foreground truncate">{item.testName}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    {item.price > 0 && <span className="text-sm font-medium text-foreground">${item.price}</span>}
                    <button onClick={() => removeFromCart(item.id)} className="text-destructive hover:bg-destructive/10 p-1 rounded">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="border-t border-border mt-4 pt-4">
            <div className="flex items-center justify-between text-lg font-bold font-heading text-foreground">
              <span>Total</span>
              <span>${total}</span>
            </div>
          </div>

          <div className="flex flex-col gap-2 mt-4">
            <Button onClick={handleSave} className="w-full">Save Request</Button>
            <Button onClick={handlePrintReceipt} variant="outline" className="w-full gap-2">
              <Printer className="w-4 h-4" /> Print Receipt
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
