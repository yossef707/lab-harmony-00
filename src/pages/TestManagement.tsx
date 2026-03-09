import React, { useState } from 'react';
import { useData } from '@/contexts/DataContext';
import { useTheme } from '@/contexts/ThemeContext';
import { LabTest, TestCategory } from '@/types';
import { Plus, Edit2, Trash2, X, Save, Search, ChevronDown, ChevronRight, FlaskConical, Layers } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function TestManagement() {
  const { tests, categories, addTest, updateTest, deleteTest, addCategory, updateCategory, deleteCategory } = useData();
  const { t, currency, currencyRate } = useTheme();
  const [activeTab, setActiveTab] = useState<'profiles' | 'tests' | 'categories'>('profiles');
  const [search, setSearch] = useState('');
  const [expandedProfile, setExpandedProfile] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<LabTest | null>(null);
  const [showCatForm, setShowCatForm] = useState(false);
  const [editingCat, setEditingCat] = useState<TestCategory | null>(null);
  const [inlineEditing, setInlineEditing] = useState<Record<string, Partial<LabTest>>>({});
  const [newComment, setNewComment] = useState('');
  const [newSubTestComment, setNewSubTestComment] = useState<Record<string, string>>({});

  const currSymbol = currency === 'USD' ? '$' : 'SDG';
  const convertPrice = (amount: number) => currency === 'USD' ? (amount / (currencyRate || 1)).toFixed(2) : amount;

  const [form, setForm] = useState({ code: '', name: '', price: '', unit: '', normalRange: '', normalMin: '', normalMax: '', categoryId: categories[0]?.id || '', isProfile: false, profileTests: [] as string[], comments: [] as string[] });
  const [catForm, setCatForm] = useState({ name: '', color: '#3b82f6' });

  const q = search.trim().toLowerCase();
  const matchesSearch = (tt: LabTest) => {
    if (!q) return true;
    return tt.name.toLowerCase().includes(q) || (tt.code || '').toLowerCase().includes(q);
  };

  const profileTests = tests.filter(tt => tt.isProfile);
  const singleTests = tests.filter(tt => !tt.isProfile);
  const filteredProfiles = profileTests.filter(matchesSearch);
  const filteredSingles = singleTests.filter(matchesSearch);

  const resetForm = () => { setForm({ code: '', name: '', price: '', unit: '', normalRange: '', normalMin: '', normalMax: '', categoryId: categories[0]?.id || '', isProfile: false, profileTests: [], comments: [] }); setEditing(null); setShowForm(false); setNewComment(''); };

  const handleSave = () => {
    if (!form.name || !form.price) { toast.error(t('Name and Price are required', 'الاسم والسعر مطلوبان')); return; }
    const data = {
      code: form.code?.trim() || undefined,
      name: form.name,
      price: Number(form.price),
      unit: form.unit,
      normalRange: form.normalRange,
      normalMin: form.normalMin ? Number(form.normalMin) : undefined,
      normalMax: form.normalMax ? Number(form.normalMax) : undefined,
      categoryId: form.categoryId,
      isProfile: form.isProfile,
      profileTests: form.profileTests,
      comments: form.comments,
    };
    if (editing) { updateTest({ ...editing, ...data }); toast.success(t('Test updated', 'تم تحديث الفحص')); }
    else { addTest(data as any); toast.success(t('Test added', 'تمت إضافة الفحص')); }
    resetForm();
  };

  const handleEdit = (tt: LabTest) => {
    setForm({
      code: tt.code || '',
      name: tt.name,
      price: String(tt.price),
      unit: tt.unit,
      normalRange: tt.normalRange,
      normalMin: tt.normalMin !== undefined ? String(tt.normalMin) : '',
      normalMax: tt.normalMax !== undefined ? String(tt.normalMax) : '',
      categoryId: tt.categoryId,
      isProfile: tt.isProfile,
      profileTests: tt.profileTests || [],
      comments: tt.comments || [],
    });
    setEditing(tt); setShowForm(true);
  };

  const addCommentToForm = () => { if (newComment.trim()) { setForm(f => ({ ...f, comments: [...f.comments, newComment.trim()] })); setNewComment(''); } };

  // Inline editing for sub-tests within profile view
  const startInlineEdit = (tt: LabTest) => {
    setInlineEditing(prev => ({ ...prev, [tt.id]: { ...tt } }));
  };

  const updateInlineField = (id: string, field: string, value: string | number | undefined) => {
    setInlineEditing(prev => ({ ...prev, [id]: { ...prev[id], [field]: value } }));
  };

  const saveInlineEdit = (id: string) => {
    const original = tests.find(tt => tt.id === id);
    const edited = inlineEditing[id];
    if (original && edited) {
      updateTest({ ...original, ...edited } as LabTest);
      toast.success(t('Test updated', 'تم تحديث الفحص'));
    }
    setInlineEditing(prev => { const n = { ...prev }; delete n[id]; return n; });
  };

  const cancelInlineEdit = (id: string) => {
    setInlineEditing(prev => { const n = { ...prev }; delete n[id]; return n; });
  };

  const addSubTestComment = (testId: string) => {
    const comment = newSubTestComment[testId]?.trim();
    if (!comment) return;
    const tt = tests.find(t => t.id === testId);
    if (tt) {
      updateTest({ ...tt, comments: [...(tt.comments || []), comment] });
      setNewSubTestComment(prev => ({ ...prev, [testId]: '' }));
      toast.success(t('Comment added', 'تمت إضافة التعليق'));
    }
  };

  const removeTestComment = (testId: string, commentIndex: number) => {
    const tt = tests.find(t => t.id === testId);
    if (tt) {
      updateTest({ ...tt, comments: (tt.comments || []).filter((_, i) => i !== commentIndex) });
    }
  };

  const handleCatSave = () => {
    if (!catForm.name) { toast.error(t('Name required', 'الاسم مطلوب')); return; }
    if (editingCat) { updateCategory({ ...editingCat, ...catForm }); toast.success(t('Category updated', 'تم تحديث الفئة')); }
    else { addCategory(catForm); toast.success(t('Category added', 'تمت إضافة الفئة')); }
    setCatForm({ name: '', color: '#3b82f6' }); setEditingCat(null); setShowCatForm(false);
  };

  const getSubTests = (profile: LabTest) => {
    return (profile.profileTests || []).map(id => tests.find(tt => tt.id === id)).filter(Boolean) as LabTest[];
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="page-header">{t('Test Management', 'إدارة الفحوصات')}</h1>

      <div className="flex gap-2 flex-wrap">
        <button onClick={() => setActiveTab('profiles')} className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 ${activeTab === 'profiles' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
          <Layers className="w-4 h-4" /> {t('Profiles', 'الباقات')}
        </button>
        <button onClick={() => setActiveTab('tests')} className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 ${activeTab === 'tests' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
          <FlaskConical className="w-4 h-4" /> {t('Single Tests', 'فحوصات مفردة')}
        </button>
        <button onClick={() => setActiveTab('categories')} className={`px-4 py-2 rounded-lg text-sm font-medium ${activeTab === 'categories' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
          {t('Categories', 'الفئات')}
        </button>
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
      ) : activeTab === 'profiles' ? (
        /* ===== PROFILES TAB - Profile with all sub-tests ===== */
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="relative max-w-md flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input value={search} onChange={e => setSearch(e.target.value)} placeholder={t('Search profiles or code...', 'بحث بالاسم أو الكود...')} className="pl-10" />
            </div>
            <Button onClick={() => { resetForm(); setForm(f => ({ ...f, isProfile: true })); setShowForm(true); }} className="gap-2"><Plus className="w-4 h-4" /> {t('Add Profile', 'إضافة باقة')}</Button>
          </div>

          {showForm && (
            <TestForm
              form={form} setForm={setForm} editing={editing} newComment={newComment}
              setNewComment={setNewComment} addCommentToForm={addCommentToForm}
              handleSave={handleSave} resetForm={resetForm} categories={categories}
              tests={tests} t={t}
            />
          )}

          {filteredProfiles.length === 0 ? (
            <div className="bg-card rounded-xl border border-border p-8 text-center text-muted-foreground">
              {t('No profiles found', 'لا توجد باقات')}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredProfiles.map(profile => {
                const cat = categories.find(c => c.id === profile.categoryId);
                const subTests = getSubTests(profile);
                const isExpanded = expandedProfile === profile.id;

                return (
                  <div key={profile.id} className="bg-card rounded-xl border border-border overflow-hidden">
                    {/* Profile Header */}
                    <div
                      className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/30 transition-colors"
                      onClick={() => setExpandedProfile(isExpanded ? null : profile.id)}
                    >
                      <div className="flex items-center gap-3">
                        {isExpanded ? <ChevronDown className="w-5 h-5 text-primary" /> : <ChevronRight className="w-5 h-5 text-muted-foreground" />}
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: cat?.color }}></div>
                        <div>
                          <span className="font-heading font-semibold text-foreground">{profile.code ? `${profile.code} - ${profile.name}` : profile.name}</span>
                          <span className="text-xs text-muted-foreground ml-2">({subTests.length} {t('sub-tests', 'فحوصات فرعية')})</span>
                        </div>
                        <span className="px-2 py-0.5 rounded text-xs font-medium bg-primary/10 text-primary">{cat?.name}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-foreground">{currSymbol} {convertPrice(profile.price)}</span>
                        <div className="flex gap-1" onClick={e => e.stopPropagation()}>
                          <button onClick={() => handleEdit(profile)} className="p-1.5 rounded hover:bg-primary/10 text-primary"><Edit2 className="w-4 h-4" /></button>
                          <button onClick={() => { deleteTest(profile.id); toast.success(t('Deleted', 'تم الحذف')); }} className="p-1.5 rounded hover:bg-destructive/10 text-destructive"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </div>
                    </div>

                    {/* Profile Comments */}
                    {isExpanded && profile.comments && profile.comments.length > 0 && (
                      <div className="px-4 pb-2 border-t border-border/50">
                        <p className="text-xs font-medium text-muted-foreground mt-2 mb-1">{t('Profile Comments', 'تعليقات الباقة')}:</p>
                        <div className="flex flex-wrap gap-1.5">
                          {profile.comments.map((c, i) => (
                            <span key={i} className="inline-flex items-center gap-1 bg-accent/10 text-accent px-2 py-0.5 rounded text-xs">
                              {c}
                              <button onClick={() => removeTestComment(profile.id, i)}><X className="w-3 h-3" /></button>
                            </span>
                          ))}
                          <div className="flex gap-1 items-center">
                            <Input
                              value={newSubTestComment[profile.id] || ''}
                              onChange={e => setNewSubTestComment(p => ({ ...p, [profile.id]: e.target.value }))}
                              onKeyDown={e => e.key === 'Enter' && addSubTestComment(profile.id)}
                              className="h-6 text-xs w-32"
                              placeholder={t('Add...', 'إضافة...')}
                            />
                            <button onClick={() => addSubTestComment(profile.id)} className="text-primary hover:text-primary/80"><Plus className="w-4 h-4" /></button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Sub-tests Table */}
                    {isExpanded && (
                      <div className="border-t border-border">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="bg-muted/50">
                              <th className="text-start p-2.5 ps-6 font-medium text-muted-foreground">{t('Sub-test', 'الفحص الفرعي')}</th>
                              <th className="text-start p-2.5 font-medium text-muted-foreground">{t('Code', 'الكود')}</th>
                              <th className="text-start p-2.5 font-medium text-muted-foreground">{t('Unit', 'الوحدة')}</th>
                              <th className="text-start p-2.5 font-medium text-muted-foreground">{t('Normal Range', 'المعدل الطبيعي')}</th>
                              <th className="text-start p-2.5 font-medium text-muted-foreground">{t('Min', 'الأدنى')}</th>
                              <th className="text-start p-2.5 font-medium text-muted-foreground">{t('Max', 'الأقصى')}</th>
                              <th className="text-start p-2.5 font-medium text-muted-foreground">{t('Price', 'السعر')}</th>
                              <th className="text-start p-2.5 font-medium text-muted-foreground">{t('Comments', 'التعليقات')}</th>
                              <th className="text-end p-2.5 font-medium text-muted-foreground">{t('Actions', 'إجراءات')}</th>
                            </tr>
                          </thead>
                          <tbody>
                            {subTests.map(st => {
                              const isEditing = !!inlineEditing[st.id];
                              const ed = inlineEditing[st.id] || {};

                              return (
                                <tr key={st.id} className="border-t border-border/30 hover:bg-muted/20 transition-colors">
                                  {isEditing ? (
                                    <>
                                      <td className="p-2 ps-6"><Input value={ed.name || ''} onChange={e => updateInlineField(st.id, 'name', e.target.value)} className="h-7 text-xs" /></td>
                                      <td className="p-2"><Input value={(ed.code as string) || ''} onChange={e => updateInlineField(st.id, 'code', e.target.value)} className="h-7 text-xs w-16 font-mono" /></td>
                                      <td className="p-2"><Input value={ed.unit || ''} onChange={e => updateInlineField(st.id, 'unit', e.target.value)} className="h-7 text-xs w-20" /></td>
                                      <td className="p-2"><Input value={ed.normalRange || ''} onChange={e => updateInlineField(st.id, 'normalRange', e.target.value)} className="h-7 text-xs w-24" /></td>
                                      <td className="p-2"><Input type="number" value={ed.normalMin ?? ''} onChange={e => updateInlineField(st.id, 'normalMin', e.target.value ? Number(e.target.value) : undefined)} className="h-7 text-xs w-16" /></td>
                                      <td className="p-2"><Input type="number" value={ed.normalMax ?? ''} onChange={e => updateInlineField(st.id, 'normalMax', e.target.value ? Number(e.target.value) : undefined)} className="h-7 text-xs w-16" /></td>
                                      <td className="p-2"><Input type="number" value={ed.price ?? ''} onChange={e => updateInlineField(st.id, 'price', Number(e.target.value))} className="h-7 text-xs w-16" /></td>
                                      <td className="p-2">
                                        <div className="flex flex-wrap gap-1">
                                          {(ed.comments || []).map((c, i) => (
                                            <span key={i} className="inline-flex items-center gap-0.5 bg-muted px-1.5 py-0.5 rounded text-[10px]">
                                              {c as string}
                                              <button onClick={() => {
                                                const newComments = [...(ed.comments || [])];
                                                newComments.splice(i, 1);
                                                updateInlineField(st.id, 'comments', newComments as any);
                                              }}><X className="w-2.5 h-2.5" /></button>
                                            </span>
                                          ))}
                                        </div>
                                      </td>
                                      <td className="p-2 text-end">
                                        <div className="flex items-center justify-end gap-1">
                                          <button onClick={() => saveInlineEdit(st.id)} className="p-1 rounded hover:bg-success/10 text-success"><Save className="w-3.5 h-3.5" /></button>
                                          <button onClick={() => cancelInlineEdit(st.id)} className="p-1 rounded hover:bg-muted text-muted-foreground"><X className="w-3.5 h-3.5" /></button>
                                        </div>
                                      </td>
                                    </>
                                  ) : (
                                    <>
                                      <td className="p-2.5 ps-6 font-medium text-foreground">{st.code ? `${st.code} - ${st.name}` : st.name}</td>
                                      <td className="p-2.5 text-muted-foreground font-mono">{st.code || '-'}</td>
                                      <td className="p-2.5 text-muted-foreground">{st.unit || '-'}</td>
                                      <td className="p-2.5 text-muted-foreground">{st.normalRange || '-'}</td>
                                      <td className="p-2.5 text-muted-foreground">{st.normalMin ?? '-'}</td>
                                      <td className="p-2.5 text-muted-foreground">{st.normalMax ?? '-'}</td>
                                      <td className="p-2.5 text-foreground">{currSymbol} {convertPrice(st.price)}</td>
                                      <td className="p-2.5">
                                        <div className="flex flex-wrap gap-1">
                                          {(st.comments || []).map((c, i) => (
                                            <span key={i} className="bg-muted px-1.5 py-0.5 rounded text-[10px] text-muted-foreground">{c}</span>
                                          ))}
                                          <div className="flex gap-0.5 items-center">
                                            <Input
                                              value={newSubTestComment[st.id] || ''}
                                              onChange={e => setNewSubTestComment(p => ({ ...p, [st.id]: e.target.value }))}
                                              onKeyDown={e => e.key === 'Enter' && addSubTestComment(st.id)}
                                              className="h-5 text-[10px] w-20 px-1"
                                              placeholder="+"
                                            />
                                            <button onClick={() => addSubTestComment(st.id)} className="text-primary hover:text-primary/80"><Plus className="w-3 h-3" /></button>
                                          </div>
                                        </div>
                                      </td>
                                      <td className="p-2.5 text-end">
                                        <div className="flex items-center justify-end gap-1">
                                          <button onClick={() => startInlineEdit(st)} className="p-1.5 rounded hover:bg-primary/10 text-primary"><Edit2 className="w-3.5 h-3.5" /></button>
                                          <button onClick={() => { deleteTest(st.id); toast.success(t('Deleted', 'تم الحذف')); }} className="p-1.5 rounded hover:bg-destructive/10 text-destructive"><Trash2 className="w-3.5 h-3.5" /></button>
                                        </div>
                                      </td>
                                    </>
                                  )}
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                        {/* Add new sub-test to this profile */}
                        <div className="p-3 bg-muted/20 border-t border-border/30">
                          <button
                            onClick={() => {
                              resetForm();
                              setForm(f => ({ ...f, categoryId: profile.categoryId, isProfile: false }));
                              setShowForm(true);
                            }}
                            className="text-xs text-primary hover:text-primary/80 font-medium flex items-center gap-1"
                          >
                            <Plus className="w-3.5 h-3.5" /> {t('Add sub-test to this profile', 'إضافة فحص فرعي لهذه الباقة')}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* ===== SINGLE TESTS TAB ===== */
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="relative max-w-md flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input value={search} onChange={e => setSearch(e.target.value)} placeholder={t('Search tests or code...', 'بحث بالاسم أو الكود...')} className="pl-10" />
            </div>
            <Button onClick={() => { resetForm(); setShowForm(true); }} className="gap-2"><Plus className="w-4 h-4" /> {t('Add Test', 'إضافة فحص')}</Button>
          </div>

          {showForm && (
            <TestForm
              form={form} setForm={setForm} editing={editing} newComment={newComment}
              setNewComment={setNewComment} addCommentToForm={addCommentToForm}
              handleSave={handleSave} resetForm={resetForm} categories={categories}
              tests={tests} t={t}
            />
          )}

          <div className="bg-card rounded-xl border border-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="text-start p-3 font-medium text-muted-foreground">{t('Code', 'الكود')}</th>
                    <th className="text-start p-3 font-medium text-muted-foreground">{t('Test Name', 'اسم الفحص')}</th>
                    <th className="text-start p-3 font-medium text-muted-foreground">{t('Category', 'الفئة')}</th>
                    <th className="text-start p-3 font-medium text-muted-foreground">{t('Price', 'السعر')}</th>
                    <th className="text-start p-3 font-medium text-muted-foreground">{t('Unit', 'الوحدة')}</th>
                    <th className="text-start p-3 font-medium text-muted-foreground">{t('Normal Range', 'المعدل الطبيعي')}</th>
                    <th className="text-start p-3 font-medium text-muted-foreground">{t('Comments', 'التعليقات')}</th>
                    <th className="text-end p-3 font-medium text-muted-foreground">{t('Actions', 'إجراءات')}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSingles.map(tt => {
                    const cat = categories.find(c => c.id === tt.categoryId);
                    return (
                      <tr key={tt.id} className="border-b border-border/50 hover:bg-muted/30">
                        <td className="p-3 font-mono text-muted-foreground">{tt.code || '-'}</td>
                        <td className="p-3 font-medium text-foreground">{tt.code ? `${tt.code} - ${tt.name}` : tt.name}</td>
                        <td className="p-3"><span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat?.color }}></span>{cat?.name}</span></td>
                        <td className="p-3 text-foreground">{currSymbol} {convertPrice(tt.price)}</td>
                        <td className="p-3 text-foreground">{tt.unit || '-'}</td>
                        <td className="p-3 text-foreground">{tt.normalRange || '-'}</td>
                        <td className="p-3">
                          <div className="flex flex-wrap gap-1">
                            {(tt.comments || []).map((c, i) => (
                              <span key={i} className="inline-flex items-center gap-0.5 bg-muted px-1.5 py-0.5 rounded text-[10px]">
                                {c}
                                <button onClick={() => removeTestComment(tt.id, i)}><X className="w-2.5 h-2.5" /></button>
                              </span>
                            ))}
                            <div className="flex gap-0.5 items-center">
                              <Input
                                value={newSubTestComment[tt.id] || ''}
                                onChange={e => setNewSubTestComment(p => ({ ...p, [tt.id]: e.target.value }))}
                                onKeyDown={e => e.key === 'Enter' && addSubTestComment(tt.id)}
                                className="h-5 text-[10px] w-20 px-1"
                                placeholder="+"
                              />
                              <button onClick={() => addSubTestComment(tt.id)} className="text-primary hover:text-primary/80"><Plus className="w-3 h-3" /></button>
                            </div>
                          </div>
                        </td>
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

/* ===== Reusable Test Form Component ===== */
function TestForm({ form, setForm, editing, newComment, setNewComment, addCommentToForm, handleSave, resetForm, categories, tests, t }: any) {
  return (
    <div className="bg-card rounded-xl border border-border p-6 animate-fade-in">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-heading font-semibold">{editing ? t('Edit Test', 'تعديل الفحص') : t('New Test', 'فحص جديد')}</h2>
        <button onClick={resetForm}><X className="w-5 h-5 text-muted-foreground" /></button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <label className="text-sm font-medium">{t('Code', 'الكود')}</label>
          <Input value={form.code} onChange={(e: any) => setForm((f: any) => ({ ...f, code: e.target.value }))} placeholder={t('e.g. 1', 'مثال: 1')} className="font-mono" />
        </div>
        <div><label className="text-sm font-medium">{t('Test Name', 'اسم الفحص')} *</label><Input value={form.name} onChange={(e: any) => setForm((f: any) => ({ ...f, name: e.target.value }))} /></div>
        <div><label className="text-sm font-medium">{t('Price', 'السعر')} *</label><Input type="number" value={form.price} onChange={(e: any) => setForm((f: any) => ({ ...f, price: e.target.value }))} /></div>
        <div><label className="text-sm font-medium">{t('Unit', 'الوحدة')}</label><Input value={form.unit} onChange={(e: any) => setForm((f: any) => ({ ...f, unit: e.target.value }))} /></div>
        <div><label className="text-sm font-medium">{t('Normal Range', 'المعدل الطبيعي')}</label><Input value={form.normalRange} onChange={(e: any) => setForm((f: any) => ({ ...f, normalRange: e.target.value }))} placeholder="e.g. 4.0-11.0" /></div>
        <div><label className="text-sm font-medium">{t('Normal Min', 'الحد الأدنى')}</label><Input type="number" value={form.normalMin} onChange={(e: any) => setForm((f: any) => ({ ...f, normalMin: e.target.value }))} /></div>
        <div><label className="text-sm font-medium">{t('Normal Max', 'الحد الأقصى')}</label><Input type="number" value={form.normalMax} onChange={(e: any) => setForm((f: any) => ({ ...f, normalMax: e.target.value }))} /></div>
        <div>
          <label className="text-sm font-medium">{t('Category', 'الفئة')}</label>
          <select value={form.categoryId} onChange={(e: any) => setForm((f: any) => ({ ...f, categoryId: e.target.value }))} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm">
            {categories.map((c: TestCategory) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-2 pt-6">
          <input type="checkbox" checked={form.isProfile} onChange={(e: any) => setForm((f: any) => ({ ...f, isProfile: e.target.checked }))} id="isProfile" className="rounded" />
          <label htmlFor="isProfile" className="text-sm font-medium">{t('Is Profile Test', 'باقة فحوصات')}</label>
        </div>
      </div>
      {form.isProfile && (
        <div className="mt-4">
          <label className="text-sm font-medium">{t('Sub-tests (select tests in this profile)', 'الفحوصات الفرعية (اختر الفحوصات في هذه الباقة)')}</label>
          <div className="flex flex-wrap gap-2 mt-2">
            {tests.filter((tt: LabTest) => !tt.isProfile).map((tt: LabTest) => (
              <button key={tt.id} onClick={() => setForm((f: any) => ({ ...f, profileTests: f.profileTests.includes(tt.id) ? f.profileTests.filter((id: string) => id !== tt.id) : [...f.profileTests, tt.id] }))} className={`px-3 py-1 rounded-lg text-xs font-medium border ${form.profileTests.includes(tt.id) ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted text-muted-foreground border-border'}`}>{tt.code ? `${tt.code} - ${tt.name}` : tt.name}</button>
            ))}
          </div>
        </div>
      )}
      <div className="mt-4">
        <label className="text-sm font-medium">{t('Comments / Remarks', 'التعليقات / الملاحظات')}</label>
        <div className="flex gap-2 mt-1">
          <Input value={newComment} onChange={(e: any) => setNewComment(e.target.value)} placeholder={t('Add a comment option...', 'أضف خيار تعليق...')} onKeyDown={(e: any) => e.key === 'Enter' && addCommentToForm()} />
          <Button variant="outline" onClick={addCommentToForm}>{t('Add', 'إضافة')}</Button>
        </div>
        <div className="flex flex-wrap gap-2 mt-2">
          {form.comments.map((c: string, i: number) => (
            <span key={i} className="inline-flex items-center gap-1 bg-muted px-2 py-1 rounded text-xs">{c}<button onClick={() => setForm((f: any) => ({ ...f, comments: f.comments.filter((_: any, j: number) => j !== i) }))}><X className="w-3 h-3" /></button></span>
          ))}
        </div>
      </div>
      <div className="flex gap-3 mt-4">
        <Button onClick={handleSave} className="gap-2"><Save className="w-4 h-4" /> {t('Save', 'حفظ')}</Button>
        <Button variant="outline" onClick={resetForm}>{t('Cancel', 'إلغاء')}</Button>
      </div>
    </div>
  );
}
