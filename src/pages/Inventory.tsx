import React, { useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { useTheme } from '@/contexts/ThemeContext';
import { InventoryItem } from '@/types';
import { Plus, Edit2, Trash2, X, Save, Search, AlertTriangle, Link2, Volume2, ArrowUpCircle, ArrowDownCircle, History } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { playAlarmSound, getStoredAlarmSound } from '@/lib/alarmSounds';

export default function Inventory() {
  const { inventory, addInventoryItem, updateInventoryItem, deleteInventoryItem, tests, updateTest } = useData();
  const { t } = useTheme();
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<InventoryItem | null>(null);
  const [form, setForm] = useState({ name: '', category: '', quantity: '', minQuantity: '', unit: '', supplier: '', linkedTestIds: [] as string[] });
  const [addQtyId, setAddQtyId] = useState<string | null>(null);
  const [addQtyAmount, setAddQtyAmount] = useState('');
  const [showTransactions, setShowTransactions] = useState<string | null>(null);

  const filtered = inventory.filter(i => i.name.toLowerCase().includes(search.toLowerCase()));
  const lowStock = inventory.filter(i => i.quantity <= i.minQuantity);

  React.useEffect(() => {
    if (lowStock.length > 0) {
      playAlarmSound(getStoredAlarmSound());
    }
  }, []);

  const resetForm = () => { setForm({ name: '', category: '', quantity: '', minQuantity: '', unit: '', supplier: '', linkedTestIds: [] }); setEditing(null); setShowForm(false); };

  const handleSave = () => {
    if (!form.name || !form.quantity) { toast.error(t('Name and quantity required', 'الاسم والكمية مطلوبة')); return; }
    const qty = Number(form.quantity);
    const data: Omit<InventoryItem, 'id'> = {
      name: form.name, category: form.category, quantity: qty, minQuantity: Number(form.minQuantity) || 0,
      unit: form.unit, supplier: form.supplier, lastRestocked: new Date().toISOString(),
      linkedTestIds: form.linkedTestIds, initialQuantity: qty, transactions: [],
    };
    if (editing) {
      updateInventoryItem({ ...editing, ...data, initialQuantity: editing.initialQuantity || qty, transactions: editing.transactions || [] });
      tests.forEach(tt => {
        const linked = tt.linkedInventoryIds || [];
        if (form.linkedTestIds.includes(tt.id) && !linked.includes(editing.id)) {
          updateTest({ ...tt, linkedInventoryIds: [...linked, editing.id] });
        }
      });
      toast.success(t('Updated', 'تم التحديث'));
    } else {
      addInventoryItem(data);
      toast.success(t('Added', 'تمت الإضافة'));
    }
    resetForm();
  };

  const handleAddQuantity = (item: InventoryItem) => {
    const amount = Number(addQtyAmount);
    if (isNaN(amount) || amount <= 0) { toast.error(t('Enter valid quantity', 'أدخل كمية صحيحة')); return; }
    const transaction = {
      id: crypto.randomUUID(),
      type: 'income' as const,
      amount,
      reason: t('Manual restock', 'إعادة تخزين يدوية'),
      date: new Date().toISOString(),
    };
    updateInventoryItem({
      ...item,
      quantity: item.quantity + amount,
      lastRestocked: new Date().toISOString(),
      transactions: [...(item.transactions || []), transaction],
    });
    toast.success(t(`Added ${amount} to ${item.name}`, `تمت إضافة ${amount} إلى ${item.name}`));
    setAddQtyId(null);
    setAddQtyAmount('');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="page-header">{t('Inventory & Store', 'المخزون والمتجر')}</h1>
        <Button onClick={() => { resetForm(); setShowForm(true); }} className="gap-2"><Plus className="w-4 h-4" /> {t('Add Item', 'إضافة عنصر')}</Button>
      </div>

      {lowStock.length > 0 && (
        <div className="bg-destructive/10 border-2 border-destructive/30 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-6 h-6 text-destructive shrink-0 mt-0.5 animate-pulse" />
          <div>
            <p className="font-extrabold text-foreground text-lg">{t('⚠️ LOW STOCK ALERT!', '⚠️ تنبيه نقص المخزون!')}</p>
            <p className="text-sm font-bold text-destructive mt-1">{lowStock.map(i => `${i.name} (${i.quantity} ${i.unit})`).join(' • ')}</p>
          </div>
          <button onClick={() => playAlarmSound(getStoredAlarmSound())} className="shrink-0 p-2 rounded-lg hover:bg-destructive/10"><Volume2 className="w-5 h-5 text-destructive" /></button>
        </div>
      )}

      {showForm && (
        <div className="bg-card rounded-xl border border-border p-6 animate-fade-in">
          <h3 className="font-heading font-semibold mb-3">{editing ? t('Edit Item', 'تعديل العنصر') : t('Add New Item', 'إضافة عنصر جديد')}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div><label className="text-sm font-medium">{t('Item Name', 'اسم العنصر')} *</label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
            <div><label className="text-sm font-medium">{t('Category', 'الفئة')}</label><Input value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} placeholder={t('Reagent/Supply', 'كاشف/مستلزمات')} /></div>
            <div><label className="text-sm font-medium">{t('Quantity', 'الكمية')} *</label><Input type="number" value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))} /></div>
            <div><label className="text-sm font-medium">{t('Min Quantity (alarm)', 'الحد الأدنى (تنبيه)')}</label><Input type="number" value={form.minQuantity} onChange={e => setForm(f => ({ ...f, minQuantity: e.target.value }))} /></div>
            <div><label className="text-sm font-medium">{t('Unit', 'الوحدة')}</label><Input value={form.unit} onChange={e => setForm(f => ({ ...f, unit: e.target.value }))} placeholder={t('pcs/mL/box', 'قطعة/مل/صندوق')} /></div>
            <div><label className="text-sm font-medium">{t('Supplier', 'المورد')}</label><Input value={form.supplier} onChange={e => setForm(f => ({ ...f, supplier: e.target.value }))} /></div>
          </div>

          <div className="mt-4">
            <label className="text-sm font-medium flex items-center gap-2">
              <Link2 className="w-4 h-4 text-primary" />
              {t('Link to Tests (auto-consume on result save)', 'ربط بالفحوصات (استهلاك تلقائي عند حفظ النتيجة)')}
            </label>
            <div className="flex flex-wrap gap-2 mt-2">
              {tests.filter(tt => !tt.isProfile).slice(0, 50).map(tt => (
                <button
                  key={tt.id}
                  onClick={() => setForm(f => ({
                    ...f,
                    linkedTestIds: f.linkedTestIds.includes(tt.id) ? f.linkedTestIds.filter(id => id !== tt.id) : [...f.linkedTestIds, tt.id],
                  }))}
                  className={`px-2 py-1 rounded text-xs font-medium border transition-all ${form.linkedTestIds.includes(tt.id) ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted text-muted-foreground border-border'}`}
                >
                  {tt.name}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3 mt-4">
            <Button onClick={handleSave} className="gap-2"><Save className="w-4 h-4" /> {t('Save', 'حفظ')}</Button>
            <Button variant="outline" onClick={resetForm}>{t('Cancel', 'إلغاء')}</Button>
          </div>
        </div>
      )}

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input value={search} onChange={e => setSearch(e.target.value)} placeholder={t('Search inventory...', 'بحث في المخزون...')} className="pl-10" />
      </div>

      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Item', 'العنصر')}</th>
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Category', 'الفئة')}</th>
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Initial', 'البداية')}</th>
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Current', 'الحالي')}</th>
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Min', 'الأدنى')}</th>
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Unit', 'الوحدة')}</th>
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Linked Tests', 'الفحوصات المرتبطة')}</th>
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Status', 'الحالة')}</th>
                <th className="text-end p-3 font-medium text-muted-foreground">{t('Actions', 'إجراءات')}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(i => {
                const linkedTests = (i.linkedTestIds || []).map(id => tests.find(tt => tt.id === id)?.name).filter(Boolean);
                const consumed = (i.initialQuantity || i.quantity) - i.quantity;
                return (
                  <React.Fragment key={i.id}>
                    <tr className={`border-b border-border/50 hover:bg-muted/30 ${i.quantity <= i.minQuantity ? 'bg-destructive/5' : ''}`}>
                      <td className="p-3 font-medium text-foreground">{i.name}</td>
                      <td className="p-3 text-foreground">{i.category || '-'}</td>
                      <td className="p-3 text-muted-foreground">{i.initialQuantity || i.quantity}</td>
                      <td className={`p-3 font-bold ${i.quantity <= i.minQuantity ? 'text-destructive' : 'text-foreground'}`}>
                        {i.quantity}
                        {consumed > 0 && <span className="block text-[10px] text-destructive font-normal">-{consumed} {t('consumed', 'مستهلك')}</span>}
                      </td>
                      <td className="p-3 text-muted-foreground">{i.minQuantity}</td>
                      <td className="p-3 text-foreground">{i.unit}</td>
                      <td className="p-3">
                        {linkedTests.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {linkedTests.map((name, idx) => (
                              <span key={idx} className="bg-primary/10 text-primary px-1.5 py-0.5 rounded text-[10px] font-medium">{name}</span>
                            ))}
                          </div>
                        ) : <span className="text-muted-foreground text-xs">-</span>}
                      </td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${i.quantity <= i.minQuantity ? 'bg-destructive/15 text-destructive' : 'bg-success/10 text-success'}`}>
                          {i.quantity <= i.minQuantity ? t('⚠ LOW', '⚠ منخفض') : t('✓ OK', '✓ جيد')}
                        </span>
                      </td>
                      <td className="p-3 text-end">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => setShowTransactions(showTransactions === i.id ? null : i.id)} className="p-1.5 rounded hover:bg-primary/10 text-primary" title={t('Transactions', 'المعاملات')}><History className="w-4 h-4" /></button>
                          <button onClick={() => setAddQtyId(addQtyId === i.id ? null : i.id)} className="p-1.5 rounded hover:bg-success/10 text-success" title={t('Add stock', 'إضافة مخزون')}><Plus className="w-4 h-4" /></button>
                          <button onClick={() => { setForm({ name: i.name, category: i.category, quantity: String(i.quantity), minQuantity: String(i.minQuantity), unit: i.unit, supplier: i.supplier || '', linkedTestIds: i.linkedTestIds || [] }); setEditing(i); setShowForm(true); }} className="p-1.5 rounded hover:bg-primary/10 text-primary"><Edit2 className="w-4 h-4" /></button>
                          <button onClick={() => { deleteInventoryItem(i.id); toast.success(t('Deleted', 'تم الحذف')); }} className="p-1.5 rounded hover:bg-destructive/10 text-destructive"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                    {addQtyId === i.id && (
                      <tr className="bg-success/5">
                        <td colSpan={9} className="p-3">
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-medium">{t('Add quantity to', 'إضافة كمية إلى')} {i.name}:</span>
                            <Input type="number" value={addQtyAmount} onChange={e => setAddQtyAmount(e.target.value)} className="w-24 h-8" placeholder="0" />
                            <Button size="sm" onClick={() => handleAddQuantity(i)} className="gap-1"><Plus className="w-3 h-3" /> {t('Add', 'إضافة')}</Button>
                            <Button size="sm" variant="outline" onClick={() => setAddQtyId(null)}>{t('Cancel', 'إلغاء')}</Button>
                          </div>
                        </td>
                      </tr>
                    )}
                    {showTransactions === i.id && (
                      <tr className="bg-muted/20">
                        <td colSpan={9} className="p-3">
                          <h4 className="text-sm font-bold mb-2">{t('Transaction History', 'سجل المعاملات')}</h4>
                          {(i.transactions || []).length === 0 ? (
                            <p className="text-xs text-muted-foreground">{t('No transactions yet', 'لا توجد معاملات بعد')}</p>
                          ) : (
                            <div className="space-y-1 max-h-40 overflow-auto">
                              {(i.transactions || []).slice().reverse().map(tx => (
                                <div key={tx.id} className="flex items-center gap-3 text-xs p-1.5 rounded bg-card border border-border/50">
                                  {tx.type === 'income' ? (
                                    <ArrowUpCircle className="w-4 h-4 text-success shrink-0" />
                                  ) : (
                                    <ArrowDownCircle className="w-4 h-4 text-destructive shrink-0" />
                                  )}
                                  <span className={`font-bold ${tx.type === 'income' ? 'text-success' : 'text-destructive'}`}>
                                    {tx.type === 'income' ? '+' : '-'}{tx.amount}
                                  </span>
                                  <span className="text-muted-foreground">{tx.reason}</span>
                                  <span className="text-muted-foreground ml-auto">{new Date(tx.date).toLocaleString()}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
              {filtered.length === 0 && <tr><td colSpan={9} className="p-8 text-center text-muted-foreground">{t('No items found', 'لا توجد عناصر')}</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
