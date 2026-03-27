import React, { useState, useMemo } from 'react';
import { useData } from '@/contexts/DataContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { ShoppingCart, X, Printer, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { RequestedTest } from '@/types';
import { toast } from 'sonner';

export default function TestRequest() {
  const { tests, categories, visits, patients, updateVisit, settings } = useData();
  const { t, currency, currencyRate } = useTheme();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const visitId = searchParams.get('visitId');
  const visit = visits.find(v => v.id === visitId);
  const patient = patients.find(p => p.id === visit?.patientId);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [cart, setCart] = useState<RequestedTest[]>(visit?.tests || []);
  const [testSearch, setTestSearch] = useState('');

  const currSymbol = currency === 'USD' ? '$' : 'SDG';
  const convertPrice = (amount: number) => currency === 'USD' ? (amount / (currencyRate || 1)).toFixed(2) : amount;

  const getDisplayName = (testId: string, fallback: string) => {
    const def = tests.find(x => x.id === testId);
    return def?.code ? `${def.code} - ${fallback}` : fallback;
  };

  const filteredTests = useMemo(() => {
    const q = testSearch.trim().toLowerCase();
    let tt = tests.filter(t => !t.isProfile || t.profileTests?.length);
    if (activeCategory !== 'all') tt = tt.filter(t => t.categoryId === activeCategory);
    if (q) {
      tt = tt.filter(t => {
        const byName = t.name.toLowerCase().includes(q);
        const byCode = (t.code || '').toLowerCase() === q || (t.code || '').toLowerCase().startsWith(q);
        return byName || byCode;
      });
    }
    return tt;
  }, [tests, activeCategory, testSearch]);

  const total = cart.reduce((s, t) => s + t.price, 0);

  if (!visit || !patient) {
    return (
      <div className="space-y-4 animate-fade-in">
        <h1 className="page-header">{t('Test Request', 'طلب فحص')}</h1>
        <div className="bg-card rounded-xl border border-border p-8 text-center">
          <p className="text-muted-foreground mb-4">{t('Please select a visit from the Visits page first.', 'يرجى اختيار زيارة من صفحة الزيارات أولاً.')}</p>
          <Button onClick={() => navigate('/visits')}>{t('Go to Visits', 'الذهاب للزيارات')}</Button>
        </div>
      </div>
    );
  }

  const addToCart = (testId: string) => {
    const test = tests.find(t => t.id === testId);
    if (!test) return;
    if (test.isProfile && test.profileTests?.length) {
      const newItems: RequestedTest[] = [];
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
      else toast.info(t('Already added', 'تمت الإضافة مسبقاً'));
    } else {
      if (cart.find(c => c.testId === testId)) { toast.info(t('Already added', 'تمت الإضافة مسبقاً')); return; }
      setCart(prev => [...prev, { id: crypto.randomUUID(), testId: test.id, testName: test.name, price: test.price, unit: test.unit, normalRange: test.normalRange }]);
    }
  };

  const removeFromCart = (id: string) => setCart(prev => prev.filter(t => t.id !== id));

  const handleSave = () => {
    updateVisit({ ...visit, tests: cart, totalAmount: total, status: cart.length > 0 ? 'in_progress' : 'pending' });
    toast.success(t('Test request saved', 'تم حفظ طلب الفحص'));
  };

  const handlePrintReceipt = () => {
    const receiptWindow = window.open('', '_blank', 'width=300,height=600');
    if (!receiptWindow) return;
    receiptWindow.document.write(`
      <html><head><title>${t('Receipt', 'إيصال')}</title>
      <style>body{font-family:monospace;font-size:12px;width:280px;margin:0 auto;padding:10px}
      .center{text-align:center}.line{border-top:1px dashed #000;margin:8px 0}
      .row{display:flex;justify-content:space-between}.bold{font-weight:bold}
      .queue-num{font-size:48px;font-weight:900;text-align:center;margin:8px 0;letter-spacing:2px}
      </style></head><body>
      <div class="center"><strong>${settings.labName}</strong><br/>${settings.labAddress || ''}<br/>${settings.labPhone || ''}</div>
      <div class="line"></div>
      ${visit.queueNumber ? `<div class="queue-num">#${visit.queueNumber}</div><div class="line"></div>` : ''}
      <div>${t('Patient', 'المريض')}: <strong>${patient.name}</strong></div>
      <div>${t('Date', 'التاريخ')}: ${new Date().toLocaleDateString()}</div>
      <div>${t('Doctor', 'الطبيب')}: ${visit.referringDoctor || '-'}</div>
      ${visit.visitCode ? `<div>${t('Code', 'الرمز')}: <strong style="letter-spacing:1px;">${visit.visitCode}</strong></div>` : ''}
      <div class="line"></div>
      ${cart.filter(t => t.price > 0).map(t => `<div class="row"><span>${t.testName}</span><span>${currSymbol} ${convertPrice(t.price)}</span></div>`).join('')}
      <div class="line"></div>
      <div class="row bold"><span>${t('TOTAL', 'المجموع')}</span><span>${currSymbol} ${convertPrice(total)}</span></div>
      <div class="line"></div>
      <div class="center">${t('Thank you!', 'شكراً لكم!')}</div>
      <script>setTimeout(()=>window.print(),200)</script>
      </body></html>
    `);
    receiptWindow.document.close();
  };

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="page-header">{t('Test Request', 'طلب فحص')}</h1>
          <p className="text-sm text-muted-foreground">{t('Patient', 'المريض')}: <span className="font-medium text-foreground">{patient.name}</span> | {t('Doctor', 'الطبيب')}: {visit.referringDoctor || '-'}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setActiveCategory('all')} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${activeCategory === 'all' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}>
              {t('All', 'الكل')}
            </button>
            {categories.map(c => (
              <button key={c.id} onClick={() => setActiveCategory(c.id)} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${activeCategory === c.id ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}>
                {c.name}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input value={testSearch} onChange={e => setTestSearch(e.target.value)} placeholder={t('Search tests or code...', 'بحث بالاسم أو الكود...')} className="pl-10" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
            {filteredTests.map(tt => {
              const inCart = cart.some(c => c.testId === tt.id);
              const cat = categories.find(c => c.id === tt.categoryId);
              return (
                <button key={tt.id} onClick={() => addToCart(tt.id)} className={`p-3 rounded-xl border text-start transition-all duration-150 ${inCart ? 'border-primary bg-primary/5 shadow-sm' : 'border-border bg-card hover:border-primary/30 hover:shadow-sm'}`}>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="text-xs font-medium text-primary/60" style={{ color: cat?.color }}>{cat?.name}</div>
                    {tt.code && <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-muted text-muted-foreground">{tt.code}</span>}
                  </div>
                  <div className="text-sm font-medium text-foreground leading-tight">{tt.code ? `${tt.code} - ${tt.name}` : tt.name}</div>
                  <div className="text-sm font-bold text-primary mt-1">{currSymbol} {convertPrice(tt.price)}</div>
                  {tt.isProfile && <div className="text-xs text-accent mt-0.5">{t('Profile', 'باقة')}</div>}
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-card rounded-xl border border-border p-4 h-fit sticky top-4">
          <div className="flex items-center gap-2 mb-4">
            <ShoppingCart className="w-5 h-5 text-primary" />
            <h2 className="font-heading font-semibold text-foreground">{t('Order', 'الطلب')} ({cart.length})</h2>
          </div>

          {cart.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">{t('No tests selected', 'لم يتم اختيار فحوصات')}</p>
          ) : (
            <div className="space-y-2 max-h-[400px] overflow-auto">
              {cart.map(item => (
                <div key={item.id} className={`flex items-center justify-between gap-2 p-2 rounded-lg ${item.price === 0 ? 'bg-muted/30 ps-6' : 'bg-muted/50'}`}>
                  <span className="text-sm text-foreground truncate">{getDisplayName(item.testId, item.testName)}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    {item.price > 0 && <span className="text-sm font-medium text-foreground">{currSymbol} {convertPrice(item.price)}</span>}
                    <button onClick={() => removeFromCart(item.id)} className="text-destructive hover:bg-destructive/10 p-1 rounded"><X className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="border-t border-border mt-4 pt-4">
            <div className="flex items-center justify-between text-lg font-bold font-heading text-foreground">
              <span>{t('Total', 'المجموع')}</span>
              <span>{currSymbol} {convertPrice(total)}</span>
            </div>
          </div>

          <div className="flex flex-col gap-2 mt-4">
            <Button onClick={handleSave} className="w-full">{t('Save Request', 'حفظ الطلب')}</Button>
            <Button onClick={handlePrintReceipt} variant="outline" className="w-full gap-2"><Printer className="w-4 h-4" /> {t('Print Receipt', 'طباعة الإيصال')}</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
