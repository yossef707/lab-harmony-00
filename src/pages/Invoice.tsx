import React, { useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { useTheme } from '@/contexts/ThemeContext';
import { Search, Printer, FileText } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { amountToWordsForInvoice } from '@/utils/tafqit';

export default function Invoice() {
  const { visits, patients, tests, settings } = useData();
  const { t, currency, currencyRate } = useTheme();
  const [search, setSearch] = useState('');
  const [selectedVisit, setSelectedVisit] = useState<string | null>(null);

  const currSymbol = currency === 'USD' ? '$' : 'SDG';
  const convertPrice = (amount: number) => currency === 'USD' ? (amount / (currencyRate || 1)).toFixed(2) : amount;

  const filteredVisits = visits
    .map(v => ({ ...v, patient: patients.find(p => p.id === v.patientId) }))
    .filter(v => v.patient?.name.toLowerCase().includes(search.toLowerCase()))
    .filter(v => v.tests.length > 0)
    .sort((a, b) => new Date(b.visitDate).getTime() - new Date(a.visitDate).getTime());

  const visit = filteredVisits.find(v => v.id === selectedVisit);
  const patient = visit ? patients.find(p => p.id === visit.patientId) : null;

  const printInvoice = () => {
    if (!visit || !patient) return;
    const paidTests = visit.tests.filter(t => t.price > 0);
    const total = visit.totalAmount;
    const invoiceNo = `INV-${visit.queueNumber || visit.id.slice(0, 6).toUpperCase()}`;
    const date = new Date(visit.visitDate).toLocaleDateString('en-GB');
    const amountInWords = amountToWordsForInvoice(total, currency);

    const w = window.open('', '_blank', 'width=800,height=1100');
    if (!w) return;
    w.document.write(`<!DOCTYPE html><html><head><title>Invoice ${invoiceNo}</title>
    <style>
      @page { size: A4; margin: 15mm; }
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body { font-family: 'Segoe UI', Arial, sans-serif; color: #1a1a1a; max-width: 210mm; margin: 0 auto; padding: 20px; }
      .inv-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 3px solid #1e40af; }
      .inv-logo { display: flex; align-items: center; gap: 15px; }
      .inv-logo img { height: 60px; width: auto; border-radius: 8px; }
      .inv-logo-text h1 { font-size: 22px; color: #1e40af; font-weight: 800; }
      .inv-logo-text p { font-size: 11px; color: #64748b; }
      .inv-meta { text-align: right; }
      .inv-meta .inv-label { font-size: 28px; font-weight: 900; color: #1e40af; letter-spacing: 2px; }
      .inv-meta .inv-num { font-size: 14px; color: #334155; margin-top: 4px; }
      .inv-meta .inv-date { font-size: 12px; color: #64748b; margin-top: 2px; }
      .inv-parties { display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin-bottom: 30px; }
      .inv-party { background: #f8fafc; border-radius: 10px; padding: 16px; border: 1px solid #e2e8f0; }
      .inv-party h3 { font-size: 10px; text-transform: uppercase; letter-spacing: 1.5px; color: #94a3b8; margin-bottom: 8px; font-weight: 700; }
      .inv-party p { font-size: 13px; line-height: 1.7; color: #334155; }
      .inv-party .name { font-weight: 700; font-size: 15px; color: #0f172a; }
      table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
      thead th { background: #1e40af; color: white; padding: 12px 14px; text-align: left; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
      thead th:first-child { border-radius: 8px 0 0 0; }
      thead th:last-child { border-radius: 0 8px 0 0; text-align: right; }
      tbody td { padding: 12px 14px; border-bottom: 1px solid #e2e8f0; font-size: 13px; }
      tbody td:last-child { text-align: right; font-weight: 600; }
      tbody tr:nth-child(even) { background: #f8fafc; }
      tbody tr:hover { background: #eff6ff; }
      .inv-totals { display: flex; justify-content: flex-end; margin-bottom: 30px; }
      .inv-totals-box { width: 280px; }
      .inv-totals-row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 13px; }
      .inv-totals-row.total { border-top: 2px solid #1e40af; margin-top: 4px; padding-top: 12px; font-size: 18px; font-weight: 800; color: #1e40af; }
      .inv-footer { text-align: center; padding-top: 20px; border-top: 1px solid #e2e8f0; }
      .inv-footer p { font-size: 11px; color: #94a3b8; line-height: 1.8; }
      .inv-thanks { font-size: 16px; font-weight: 700; color: #1e40af; margin-bottom: 8px; }
      @media print { body { padding: 0; } }
    </style></head><body>
    <div class="inv-header">
      <div class="inv-logo">
        ${settings.labLogo ? `<img src="${settings.labLogo}" />` : ''}
        <div class="inv-logo-text">
          <h1>${settings.labName}</h1>
          <p>${settings.labAddress || ''}</p>
          ${settings.labPhone ? `<p>📞 ${settings.labPhone}</p>` : ''}
        </div>
      </div>
      <div class="inv-meta">
        <div class="inv-label">INVOICE</div>
        <div class="inv-num">${invoiceNo}</div>
        <div class="inv-date">${t('Date', 'التاريخ')}: ${date}</div>
      </div>
    </div>
    <div class="inv-parties">
      <div class="inv-party">
        <h3>${t('Bill To', 'فاتورة إلى')}</h3>
        <p class="name">${patient.name}</p>
        <p>${t('Age', 'العمر')}: ${patient.age} | ${t('Gender', 'الجنس')}: ${patient.gender}</p>
        ${patient.phone ? `<p>📞 ${patient.phone}</p>` : ''}
      </div>
      <div class="inv-party">
        <h3>${t('Referring Doctor', 'الطبيب المحول')}</h3>
        <p class="name">${visit.referringDoctor || '-'}</p>
        <p>${t('Visit', 'الزيارة')} #${visit.queueNumber || '-'}</p>
        ${visit.visitCode ? `<p style="font-family:monospace;font-weight:700;color:#1e40af;letter-spacing:1px;">${t('Code', 'الرمز')}: ${visit.visitCode}</p>` : ''}
      </div>
    </div>
    <table>
      <thead><tr><th>#</th><th>${t('Test / Service', 'الفحص / الخدمة')}</th><th>${t('Qty', 'الكمية')}</th><th style="text-align:right">${t('Amount', 'المبلغ')}</th></tr></thead>
      <tbody>
        ${paidTests.map((tt, i) => `<tr><td>${i + 1}</td><td>${tt.testName}</td><td>1</td><td>${currSymbol} ${convertPrice(tt.price)}</td></tr>`).join('')}
      </tbody>
    </table>
    <div class="inv-totals">
      <div class="inv-totals-box">
        <div class="inv-totals-row"><span>${t('Subtotal', 'المجموع الفرعي')}</span><span>${currSymbol} ${convertPrice(total)}</span></div>
        <div class="inv-totals-row"><span>${t('Tax', 'الضريبة')}</span><span>${currSymbol} 0</span></div>
        <div class="inv-totals-row total"><span>${t('Total Due', 'المبلغ المستحق')}</span><span>${currSymbol} ${convertPrice(total)}</span></div>
      </div>
    </div>
    <div style="background: #f0f9ff; border: 1px solid #bae6fd; border-radius: 8px; padding: 12px; margin-bottom: 20px;">
      <p style="font-size: 11px; color: #0369a1; font-weight: 600; margin-bottom: 4px;">${t('Amount in Words', 'المبلغ كتابةً')}</p>
      <p style="font-size: 13px; color: #0c4a6e; font-weight: 500;">${amountInWords.english}</p>
      <p style="font-size: 13px; color: #0c4a6e; font-weight: 500; direction: rtl; text-align: right;">${amountInWords.arabic}</p>
    </div>
    <div class="inv-footer">
      <div class="inv-thanks">${t('Thank you for your trust!', 'شكراً لثقتكم!')}</div>
      <p>${settings.labName} | ${settings.labAddress || ''} | ${settings.labPhone || ''}</p>
      <p>${t('Generated on', 'تم الإنشاء في')} ${new Date().toLocaleString()}</p>
    </div>
    <script>setTimeout(()=>window.print(),300)</script></body></html>`);
    w.document.close();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="page-header">{t('Invoice Generator', 'إنشاء الفاتورة')}</h1>
        {visit && patient && (
          <Button onClick={printInvoice} className="gap-2">
            <Printer className="w-4 h-4" /> {t('Print Invoice (A4)', 'طباعة الفاتورة (A4)')}
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Visit selector */}
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input value={search} onChange={e => setSearch(e.target.value)} placeholder={t('Search patient...', 'بحث عن مريض...')} className="pl-10" />
          </div>
          <div className="space-y-2 max-h-[70vh] overflow-auto">
            {filteredVisits.map(v => (
              <button key={v.id} onClick={() => setSelectedVisit(v.id)} className={`w-full text-start p-3 rounded-xl border transition-all ${selectedVisit === v.id ? 'border-primary bg-primary/5 shadow-md' : 'border-border bg-card hover:border-primary/20 hover:shadow-sm'}`}>
                <div className="font-medium text-foreground text-sm">{v.patient?.name}</div>
                <div className="text-xs text-muted-foreground">{new Date(v.visitDate).toLocaleDateString()} • {v.tests.filter(t => t.price > 0).length} {t('items', 'عناصر')}</div>
                <div className="text-sm font-bold text-primary mt-1">{currSymbol} {convertPrice(v.totalAmount)}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Invoice preview */}
        <div className="lg:col-span-2">
          {visit && patient ? (
            <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
              {/* Header */}
              <div className="flex items-start justify-between mb-6 pb-4 border-b-2 border-primary">
                <div className="flex items-center gap-3">
                  {settings.labLogo && <img src={settings.labLogo} className="w-14 h-14 object-contain rounded-lg" />}
                  <div>
                    <h2 className="font-heading font-bold text-primary text-xl">{settings.labName}</h2>
                    <p className="text-xs text-muted-foreground">{settings.labAddress}</p>
                  </div>
                </div>
                <div className="text-end">
                  <div className="text-2xl font-black text-primary tracking-wider">{t('INVOICE', 'فاتورة')}</div>
                  <div className="text-sm text-muted-foreground">INV-{visit.queueNumber || visit.id.slice(0, 6).toUpperCase()}</div>
                  <div className="text-xs text-muted-foreground">{new Date(visit.visitDate).toLocaleDateString('en-GB')}</div>
                </div>
              </div>

              {/* Patient Info */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-muted/30 rounded-lg p-3">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-1">{t('Bill To', 'فاتورة إلى')}</p>
                  <p className="font-bold text-foreground">{patient.name}</p>
                  <p className="text-xs text-muted-foreground">{patient.age} {t('years', 'سنة')} | {patient.gender}</p>
                </div>
                <div className="bg-muted/30 rounded-lg p-3">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-1">{t('Doctor', 'الطبيب')}</p>
                  <p className="font-bold text-foreground">{visit.referringDoctor || '-'}</p>
                  <p className="text-xs text-muted-foreground">#{visit.queueNumber || '-'}</p>
                </div>
              </div>

              {/* Items Table */}
              <table className="w-full text-sm mb-6">
                <thead>
                  <tr className="bg-primary text-primary-foreground">
                    <th className="p-3 text-start rounded-tl-lg">#</th>
                    <th className="p-3 text-start">{t('Test / Service', 'الفحص / الخدمة')}</th>
                    <th className="p-3 text-end rounded-tr-lg">{t('Amount', 'المبلغ')}</th>
                  </tr>
                </thead>
                <tbody>
                  {visit.tests.filter(tt => tt.price > 0).map((tt, i) => (
                    <tr key={tt.id} className="border-b border-border/50 hover:bg-muted/20 transition-colors">
                      <td className="p-3 text-muted-foreground">{i + 1}</td>
                      <td className="p-3 font-medium text-foreground">{tt.testName}</td>
                      <td className="p-3 text-end font-semibold text-foreground">{currSymbol} {convertPrice(tt.price)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Total */}
              <div className="flex justify-end">
                <div className="w-64 space-y-2">
                  <div className="flex justify-between text-sm text-muted-foreground">
                    <span>{t('Subtotal', 'المجموع الفرعي')}</span>
                    <span>{currSymbol} {convertPrice(visit.totalAmount)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold text-primary border-t-2 border-primary pt-2">
                    <span>{t('Total', 'المجموع')}</span>
                    <span>{currSymbol} {convertPrice(visit.totalAmount)}</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-card rounded-xl border border-border p-12 text-center text-muted-foreground">
              <FileText className="w-12 h-12 mx-auto mb-3 text-muted-foreground/30" />
              {t('Select a visit to generate an invoice', 'اختر زيارة لإنشاء فاتورة')}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
