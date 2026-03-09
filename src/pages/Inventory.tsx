import React, { useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { InventoryItem } from '@/types';
import { Plus, Edit2, Trash2, X, Save, Search, AlertTriangle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function Inventory() {
  const { inventory, addInventoryItem, updateInventoryItem, deleteInventoryItem } = useData();
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<InventoryItem | null>(null);
  const [form, setForm] = useState({ name: '', category: '', quantity: '', minQuantity: '', unit: '', supplier: '' });

  const filtered = inventory.filter(i => i.name.toLowerCase().includes(search.toLowerCase()));
  const lowStock = inventory.filter(i => i.quantity <= i.minQuantity);

  const resetForm = () => { setForm({ name: '', category: '', quantity: '', minQuantity: '', unit: '', supplier: '' }); setEditing(null); setShowForm(false); };

  const handleSave = () => {
    if (!form.name || !form.quantity) { toast.error('Name and quantity required'); return; }
    const data = { name: form.name, category: form.category, quantity: Number(form.quantity), minQuantity: Number(form.minQuantity) || 0, unit: form.unit, supplier: form.supplier, lastRestocked: new Date().toISOString() };
    if (editing) { updateInventoryItem({ ...editing, ...data }); toast.success('Updated'); }
    else { addInventoryItem(data); toast.success('Added'); }
    resetForm();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="page-header">Inventory</h1>
        <Button onClick={() => { resetForm(); setShowForm(true); }} className="gap-2"><Plus className="w-4 h-4" /> Add Item</Button>
      </div>

      {lowStock.length > 0 && (
        <div className="bg-warning/10 border border-warning/30 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-warning shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-foreground text-sm">Low Stock Alert</p>
            <p className="text-sm text-muted-foreground">{lowStock.map(i => i.name).join(', ')} — need restocking!</p>
          </div>
        </div>
      )}

      {showForm && (
        <div className="bg-card rounded-xl border border-border p-6 animate-fade-in">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div><label className="text-sm font-medium">Item Name *</label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
            <div><label className="text-sm font-medium">Category</label><Input value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} placeholder="Reagent/Supply" /></div>
            <div><label className="text-sm font-medium">Quantity *</label><Input type="number" value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))} /></div>
            <div><label className="text-sm font-medium">Min Quantity</label><Input type="number" value={form.minQuantity} onChange={e => setForm(f => ({ ...f, minQuantity: e.target.value }))} /></div>
            <div><label className="text-sm font-medium">Unit</label><Input value={form.unit} onChange={e => setForm(f => ({ ...f, unit: e.target.value }))} placeholder="pcs/mL/box" /></div>
            <div><label className="text-sm font-medium">Supplier</label><Input value={form.supplier} onChange={e => setForm(f => ({ ...f, supplier: e.target.value }))} /></div>
          </div>
          <div className="flex gap-3 mt-4">
            <Button onClick={handleSave} className="gap-2"><Save className="w-4 h-4" /> Save</Button>
            <Button variant="outline" onClick={resetForm}>Cancel</Button>
          </div>
        </div>
      )}

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search inventory..." className="pl-10" />
      </div>

      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="text-left p-3 font-medium text-muted-foreground">Item</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Category</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Qty</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Min</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Unit</th>
                <th className="text-left p-3 font-medium text-muted-foreground">Status</th>
                <th className="text-right p-3 font-medium text-muted-foreground">Actions</th>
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
                      {i.quantity <= i.minQuantity ? 'Low' : 'OK'}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => { setForm({ name: i.name, category: i.category, quantity: String(i.quantity), minQuantity: String(i.minQuantity), unit: i.unit, supplier: i.supplier || '' }); setEditing(i); setShowForm(true); }} className="p-1.5 rounded hover:bg-primary/10 text-primary"><Edit2 className="w-4 h-4" /></button>
                      <button onClick={() => { deleteInventoryItem(i.id); toast.success('Deleted'); }} className="p-1.5 rounded hover:bg-destructive/10 text-destructive"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={7} className="p-8 text-center text-muted-foreground">No items found</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
