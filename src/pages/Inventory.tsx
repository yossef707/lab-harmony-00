import React, { useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { useTheme } from '@/contexts/ThemeContext';
import { InventoryItem } from '@/types';
import { Plus, Edit2, Trash2, X, Save, Search, AlertTriangle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function Inventory() {
  const { inventory, addInventoryItem, updateInventoryItem, deleteInventoryItem } = useData();
  const { t } = useTheme();
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<InventoryItem | null>(null);
  const [form, setForm] = useState({ name: '', category: '', quantity: '', minQuantity: '', unit: '', supplier: '' });

  const filtered = inventory.filter(i => i.name.toLowerCase().includes(search.toLowerCase()));
  const lowStock = inventory.filter(i => i.quantity <= i.minQuantity);

  const resetForm = () => { setForm({ name: '', category: '', quantity: '', minQuantity: '', unit: '', supplier: '' }); setEditing(null); setShowForm(false); };

  const handleSave = () => {
    if (!form.name || !form.quantity) { toast.error(t('Name and quantity required', 'الاسم والكمية مطلوبة')); return; }
    const data = { name: form.name, category: form.category, quantity: Number(form.quantity), minQuantity: Number(form.minQuantity) || 0, unit: form.unit, supplier: form.supplier, lastRestocked: new Date().toISOString() };
    if (editing) { updateInventoryItem({ ...editing, ...data }); toast.success(t('Updated', 'تم التحديث')); }
    else { addInventoryItem(data); toast.success(t('Added', 'تمت الإضافة')); }
    resetForm();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="page-header">{t('Inventory', 'المخزون')}</h1>
        <Button onClick={() => { resetForm(); setShowForm(true); }} className="gap-2"><Plus className="w-4 h-4" /> {t('Add Item', 'إضافة عنصر')}</Button>
      </div>

      {lowStock.length > 0 && (
        <div className="bg-warning/10 border border-warning/30 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-warning shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-foreground text-sm">{t('Low Stock Alert', 'تنبيه نقص المخزون')}</p>
            <p className="text-sm text-muted-foreground">{lowStock.map(i => i.name).join(', ')} — {t('need restocking!', 'بحاجة لإعادة تعبئة!')}</p>
          </div>
        </div>
      )}

      {showForm && (
        <div className="bg-card rounded-xl border border-border p-6 animate-fade-in">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div><label className="text-sm font-medium">{t('Item Name', 'اسم العنصر')} *</label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
            <div><label className="text-sm font-medium">{t('Category', 'الفئة')}</label><Input value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} placeholder={t('Reagent/Supply', 'كاشف/مستلزمات')} /></div>
            <div><label className="text-sm font-medium">{t('Quantity', 'الكمية')} *</label><Input type="number" value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))} /></div>
            <div><label className="text-sm font-medium">{t('Min Quantity', 'الحد الأدنى')}</label><Input type="number" value={form.minQuantity} onChange={e => setForm(f => ({ ...f, minQuantity: e.target.value }))} /></div>
            <div><label className="text-sm font-medium">{t('Unit', 'الوحدة')}</label><Input value={form.unit} onChange={e => setForm(f => ({ ...f, unit: e.target.value }))} placeholder={t('pcs/mL/box', 'قطعة/مل/صندوق')} /></div>
            <div><label className="text-sm font-medium">{t('Supplier', 'المورد')}</label><Input value={form.supplier} onChange={e => setForm(f => ({ ...f, supplier: e.target.value }))} /></div>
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
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Qty', 'الكمية')}</th>
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Min', 'الحد الأدنى')}</th>
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Unit', 'الوحدة')}</th>
                <th className="text-start p-3 font-medium text-muted-foreground">{t('Status', 'الحالة')}</th>
                <th className="text-end p-3 font-medium text-muted-foreground">{t('Actions', 'إجراءات')}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(i => (
                <tr key={i.id} className="border-b border-border/50 hover:bg-muted/30">
                  <td className="p-3 font-medium text-foreground">{i.name}</td>
                  <td className="p-3 text-foreground">{i.category || '-'}</td>
                  <td className="p-3 text-foreground">{i.quantity}</td>
                  <td className="p-3 text-muted-foreground">{i.minQuantity}</td>
                  <td className="p-3 text-foreground">{i.unit}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${i.quantity <= i.minQuantity ? 'bg-destructive/10 text-destructive' : 'bg-success/10 text-success'}`}>
                      {i.quantity <= i.minQuantity ? t('Low', 'منخفض') : t('OK', 'جيد')}
                    </span>
                  </td>
                  <td className="p-3 text-end">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => { setForm({ name: i.name, category: i.category, quantity: String(i.quantity), minQuantity: String(i.minQuantity), unit: i.unit, supplier: i.supplier || '' }); setEditing(i); setShowForm(true); }} className="p-1.5 rounded hover:bg-primary/10 text-primary"><Edit2 className="w-4 h-4" /></button>
                      <button onClick={() => { deleteInventoryItem(i.id); toast.success(t('Deleted', 'تم الحذف')); }} className="p-1.5 rounded hover:bg-destructive/10 text-destructive"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={7} className="p-8 text-center text-muted-foreground">{t('No items found', 'لا توجد عناصر')}</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
