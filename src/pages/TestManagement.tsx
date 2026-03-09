import React, { useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { useTheme } from '@/contexts/ThemeContext';
import { LabTest, TestCategory } from '@/types';
import { Plus, Edit2, Trash2, X, Save, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function TestManagement() {
  const { tests, categories, addTest, updateTest, deleteTest, addCategory, updateCategory, deleteCategory } = useData();
  const { t, currency, currencyRate } = useTheme();
  const [activeTab, setActiveTab] = useState<'tests' | 'categories'>('tests');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<LabTest | null>(null);
  const [showCatForm, setShowCatForm] = useState(false);
  const [editingCat, setEditingCat] = useState<TestCategory | null>(null);

  const currSymbol = currency === 'USD' ? '$' : 'SDG';
  const convertPrice = (amount: number) => currency === 'USD' ? (amount / (currencyRate || 1)).toFixed(2) : amount;

  const [form, setForm] = useState({ name: '', price: '', unit: '', normalRange: '', normalMin: '', normalMax: '', categoryId: categories[0]?.id || '', isProfile: false, profileTests: [] as string[], comments: [] as string[] });
  const [catForm, setCatForm] = useState({ name: '', color: '#3b82f6' });
  const [newComment, setNewComment] = useState('');

  const filtered = tests.filter(tt => tt.name.toLowerCase().includes(search.toLowerCase()) && activeTab === 'tests');

  const resetForm = () => { setForm({ name: '', price: '', unit: '', normalRange: '', normalMin: '', normalMax: '', categoryId: categories[0]?.id || '', isProfile: false, profileTests: [], comments: [] }); setEditing(null); setShowForm(false); setNewComment(''); };

  const handleSave = () => {
    if (!form.name || !form.price) { toast.error(t('Name and Price are required', 'الاسم والسعر مطلوبان')); return; }
    const data = { name: form.name, price: Number(form.price), unit: form.unit, normalRange: form.normalRange, normalMin: form.normalMin ? Number(form.normalMin) : undefined, normalMax: form.normalMax ? Number(form.normalMax) : undefined, categoryId: form.categoryId, isProfile: form.isProfile, profileTests: form.profileTests, comments: form.comments };
    if (editing) { updateTest({ ...editing, ...data }); toast.success(t('Test updated', 'تم تحديث الفحص')); }
    else { addTest(data); toast.success(t('Test added', 'تمت إضافة الفحص')); }
    resetForm();
  };

  const handleEdit = (tt: LabTest) => {
    setForm({ name: tt.name, price: String(tt.price), unit: tt.unit, normalRange: tt.normalRange, normalMin: tt.normalMin !== undefined ? String(tt.normalMin) : '', normalMax: tt.normalMax !== undefined ? String(tt.normalMax) : '', categoryId: tt.categoryId, isProfile: tt.isProfile, profileTests: tt.profileTests || [], comments: tt.comments || [] });
    setEditing(tt); setShowForm(true);
  };

  const addCommentToForm = () => { if (newComment.trim()) { setForm(f => ({ ...f, comments: [...f.comments, newComment.trim()] })); setNewComment(''); } };

  const handleCatSave = () => {
    if (!catForm.name) { toast.error(t('Name required', 'الاسم مطلوب')); return; }
    if (editingCat) { updateCategory({ ...editingCat, ...catForm }); toast.success(t('Category updated', 'تم تحديث الفئة')); }
    else { addCategory(catForm); toast.success(t('Category added', 'تمت إضافة الفئة')); }
    setCatForm({ name: '', color: '#3b82f6' }); setEditingCat(null); setShowCatForm(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="page-header">{t('Test Management', 'إدارة الفحوصات')}</h1>

      <div className="flex gap-2">
        <button onClick={() => setActiveTab('tests')} className={`px-4 py-2 rounded-lg text-sm font-medium ${activeTab === 'tests' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>{t('Tests', 'الفحوصات')}</button>
        <button onClick={() => setActiveTab('categories')} className={`px-4 py-2 rounded-lg text-sm font-medium ${activeTab === 'categories' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>{t('Categories', 'الفئات')}</button>
      </div>

      {activeTab === 'categories' ? (
        <div className="space-y-4">
          <Button onClick={() => { setCatForm({ name: '', color: '#3b82f6' }); setEditingCat(null); setShowCatForm(true); }} className="gap-2"><Plus className="w-4 h-4" /> {t('Add Category', 'إضافة فئة')}</Button>
          {showCatForm && (
            <div className="bg-card rounded-xl border border-border p-6 animate-fade-in">
              <div className="flex gap-4 items-end">
                <div className="flex-1"><label className="text-sm font-medium">{t('Name', 'الاسم')}</label><Input value={catForm.name} onChange={e => setCatForm(f => ({ ...f, name: e.target.value }))} /></div>
                <div><label className="text-sm font-medium">{t('Color', 'اللون')}</label><input type="color" value={catForm.color} onChange={e => setCatForm(f => ({ ...f, color: e.target.value }))} className="h-10 w-16 rounded border border-input cursor-pointer" /></div>
                <Button onClick={handleCatSave}><Save className="w-4 h-4" /></Button>
                <Button variant="outline" onClick={() => setShowCatForm(false)}><X className="w-4 h-4" /></Button>
              </div>
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {categories.map(c => (
              <div key={c.id} className="bg-card rounded-xl border border-border p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 rounded-full" style={{ backgroundColor: c.color }}></div>
                  <span className="font-medium text-foreground">{c.name}</span>
                  <span className="text-xs text-muted-foreground">({tests.filter(tt => tt.categoryId === c.id).length} {t('tests', 'فحوصات')})</span>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => { setCatForm({ name: c.name, color: c.color }); setEditingCat(c); setShowCatForm(true); }} className="p-1.5 rounded hover:bg-primary/10 text-primary"><Edit2 className="w-4 h-4" /></button>
                  <button onClick={() => { deleteCategory(c.id); toast.success(t('Deleted', 'تم الحذف')); }} className="p-1.5 rounded hover:bg-destructive/10 text-destructive"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="relative max-w-md flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input value={search} onChange={e => setSearch(e.target.value)} placeholder={t('Search tests...', 'بحث عن فحص...')} className="pl-10" />
            </div>
            <Button onClick={() => { resetForm(); setShowForm(true); }} className="gap-2"><Plus className="w-4 h-4" /> {t('Add Test', 'إضافة فحص')}</Button>
          </div>

          {showForm && (
            <div className="bg-card rounded-xl border border-border p-6 animate-fade-in">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-heading font-semibold">{editing ? t('Edit Test', 'تعديل الفحص') : t('New Test', 'فحص جديد')}</h2>
                <button onClick={resetForm}><X className="w-5 h-5 text-muted-foreground" /></button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div><label className="text-sm font-medium">{t('Test Name', 'اسم الفحص')} *</label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></div>
                <div><label className="text-sm font-medium">{t('Price', 'السعر')} *</label><Input type="number" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} /></div>
                <div><label className="text-sm font-medium">{t('Unit', 'الوحدة')}</label><Input value={form.unit} onChange={e => setForm(f => ({ ...f, unit: e.target.value }))} /></div>
                <div><label className="text-sm font-medium">{t('Normal Range', 'المعدل الطبيعي')}</label><Input value={form.normalRange} onChange={e => setForm(f => ({ ...f, normalRange: e.target.value }))} placeholder="e.g. 4.0-11.0" /></div>
                <div><label className="text-sm font-medium">{t('Normal Min', 'الحد الأدنى')}</label><Input type="number" value={form.normalMin} onChange={e => setForm(f => ({ ...f, normalMin: e.target.value }))} /></div>
                <div><label className="text-sm font-medium">{t('Normal Max', 'الحد الأقصى')}</label><Input type="number" value={form.normalMax} onChange={e => setForm(f => ({ ...f, normalMax: e.target.value }))} /></div>
                <div>
                  <label className="text-sm font-medium">{t('Category', 'الفئة')}</label>
                  <select value={form.categoryId} onChange={e => setForm(f => ({ ...f, categoryId: e.target.value }))} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm">
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="flex items-center gap-2 pt-6">
                  <input type="checkbox" checked={form.isProfile} onChange={e => setForm(f => ({ ...f, isProfile: e.target.checked }))} id="isProfile" className="rounded" />
                  <label htmlFor="isProfile" className="text-sm font-medium">{t('Is Profile Test', 'باقة فحوصات')}</label>
                </div>
              </div>
              {form.isProfile && (
                <div className="mt-4">
                  <label className="text-sm font-medium">{t('Sub-tests (select tests in this profile)', 'الفحوصات الفرعية (اختر الفحوصات في هذه الباقة)')}</label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {tests.filter(tt => !tt.isProfile && tt.categoryId === form.categoryId).map(tt => (
                      <button key={tt.id} onClick={() => setForm(f => ({ ...f, profileTests: f.profileTests.includes(tt.id) ? f.profileTests.filter(id => id !== tt.id) : [...f.profileTests, tt.id] }))} className={`px-3 py-1 rounded-lg text-xs font-medium border ${form.profileTests.includes(tt.id) ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted text-muted-foreground border-border'}`}>{tt.name}</button>
                    ))}
                  </div>
                </div>
              )}
              <div className="mt-4">
                <label className="text-sm font-medium">{t('Comments / Remarks', 'التعليقات / الملاحظات')}</label>
                <div className="flex gap-2 mt-1">
                  <Input value={newComment} onChange={e => setNewComment(e.target.value)} placeholder={t('Add a comment option...', 'أضف خيار تعليق...')} onKeyDown={e => e.key === 'Enter' && addCommentToForm()} />
                  <Button variant="outline" onClick={addCommentToForm}>{t('Add', 'إضافة')}</Button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {form.comments.map((c, i) => (
                    <span key={i} className="inline-flex items-center gap-1 bg-muted px-2 py-1 rounded text-xs">{c}<button onClick={() => setForm(f => ({ ...f, comments: f.comments.filter((_, j) => j !== i) }))}><X className="w-3 h-3" /></button></span>
                  ))}
                </div>
              </div>
              <div className="flex gap-3 mt-4">
                <Button onClick={handleSave} className="gap-2"><Save className="w-4 h-4" /> {t('Save', 'حفظ')}</Button>
                <Button variant="outline" onClick={resetForm}>{t('Cancel', 'إلغاء')}</Button>
              </div>
            </div>
          )}

          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="text-start p-3 font-medium text-muted-foreground">{t('Test Name', 'اسم الفحص')}</th>
                    <th className="text-start p-3 font-medium text-muted-foreground">{t('Category', 'الفئة')}</th>
                    <th className="text-start p-3 font-medium text-muted-foreground">{t('Price', 'السعر')}</th>
                    <th className="text-start p-3 font-medium text-muted-foreground">{t('Unit', 'الوحدة')}</th>
                    <th className="text-start p-3 font-medium text-muted-foreground">{t('Normal Range', 'المعدل الطبيعي')}</th>
                    <th className="text-start p-3 font-medium text-muted-foreground">{t('Type', 'النوع')}</th>
                    <th className="text-end p-3 font-medium text-muted-foreground">{t('Actions', 'إجراءات')}</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(tt => {
                    const cat = categories.find(c => c.id === tt.categoryId);
                    return (
                      <tr key={tt.id} className="border-b border-border/50 hover:bg-muted/30">
                        <td className="p-3 font-medium text-foreground">{tt.name}</td>
                        <td className="p-3"><span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat?.color }}></span>{cat?.name}</span></td>
                        <td className="p-3 text-foreground">{currSymbol} {convertPrice(tt.price)}</td>
                        <td className="p-3 text-foreground">{tt.unit || '-'}</td>
                        <td className="p-3 text-foreground">{tt.normalRange || '-'}</td>
                        <td className="p-3"><span className={`px-2 py-0.5 rounded text-xs font-medium ${tt.isProfile ? 'bg-accent/10 text-accent' : 'bg-muted text-muted-foreground'}`}>{tt.isProfile ? t('Profile', 'باقة') : t('Single', 'مفرد')}</span></td>
                        <td className="p-3 text-end">
                          <div className="flex items-center justify-end gap-1">
                            <button onClick={() => handleEdit(tt)} className="p-1.5 rounded hover:bg-primary/10 text-primary"><Edit2 className="w-4 h-4" /></button>
                            <button onClick={() => { deleteTest(tt.id); toast.success(t('Deleted', 'تم الحذف')); }} className="p-1.5 rounded hover:bg-destructive/10 text-destructive"><Trash2 className="w-4 h-4" /></button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
