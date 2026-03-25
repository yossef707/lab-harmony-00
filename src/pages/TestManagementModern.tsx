import React, { useState, useMemo } from 'react';
import { useData } from '@/contexts/DataContext';
import { useTheme } from '@/contexts/ThemeContext';
import { LabTest, TestCategory } from '@/types';
import { Plus, Edit2, Trash2, X, Save, Search, FlaskConical, Layers, Tag, DollarSign, Hash, Settings2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

// Modern color palette for categories
const categoryColors: Record<string, { bg: string; border: string; text: string; gradient: string }> = {
  'Hematology': { bg: 'bg-rose-50', border: 'border-rose-200', text: 'text-rose-700', gradient: 'from-rose-500 to-pink-500' },
  'Chemistry': { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700', gradient: 'from-blue-500 to-cyan-500' },
  'Serology': { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-700', gradient: 'from-amber-500 to-orange-500' },
  'Microbiology': { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-700', gradient: 'from-green-500 to-emerald-500' },
  'Urinalysis': { bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-700', gradient: 'from-purple-500 to-violet-500' },
  'Immunology': { bg: 'bg-teal-50', border: 'border-teal-200', text: 'text-teal-700', gradient: 'from-teal-500 to-cyan-500' },
  'default': { bg: 'bg-slate-50', border: 'border-slate-200', text: 'text-slate-700', gradient: 'from-slate-500 to-gray-500' },
};

export default function TestManagementModern() {
  const { tests, categories, addTest, updateTest, deleteTest, addCategory, updateCategory, deleteCategory } = useData();
  const { t, currency, currencyRate, language } = useTheme();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<LabTest | null>(null);
  const [form, setForm] = useState({
    code: '', name: '', nameAr: '', price: '', unit: '', normalRange: '',
    normalMin: '', normalMax: '', categoryId: '', isProfile: false,
    profileTests: [] as string[], isTitleOnly: false,
  });

  const currSymbol = currency === 'USD' ? '$' : 'SDG';
  const convertPrice = (amount: number) => currency === 'USD' ? (amount / (currencyRate || 1)).toFixed(2) : amount;

  // Filter tests
  const filteredTests = useMemo(() => {
    return tests.filter(test => {
      const matchesSearch = !search || 
        test.name.toLowerCase().includes(search.toLowerCase()) ||
        (test.code || '').toLowerCase().includes(search.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || test.categoryId === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [tests, search, selectedCategory]);

  // Group tests by category
  const testsByCategory = useMemo(() => {
    const grouped: Record<string, LabTest[]> = {};
    filteredTests.forEach(test => {
      const catId = test.categoryId || 'uncategorized';
      if (!grouped[catId]) grouped[catId] = [];
      grouped[catId].push(test);
    });
    return grouped;
  }, [filteredTests]);

  const getCategoryInfo = (catId: string) => {
    const cat = categories.find(c => c.id === catId);
    const catName = cat?.name || 'Uncategorized';
    return categoryColors[catName] || categoryColors['default'];
  };

  const handleSave = () => {
    if (!form.name || !form.price || !form.categoryId) {
      toast.error(t('Please fill all required fields', 'يرجى ملء جميع الحقول المطلوبة'));
      return;
    }
    const data: Omit<LabTest, 'id'> = {
      code: form.code.trim() || undefined,
      name: form.name,
      nameAr: form.nameAr || undefined,
      price: Number(form.price),
      unit: form.unit,
      normalRange: form.normalRange,
      normalMin: form.normalMin ? Number(form.normalMin) : undefined,
      normalMax: form.normalMax ? Number(form.normalMax) : undefined,
      categoryId: form.categoryId,
      isProfile: form.isProfile,
      profileTests: form.isProfile ? form.profileTests : undefined,
    };
    if (editing) {
      updateTest({ ...editing, ...data });
      toast.success(t('Test updated successfully', 'تم تحديث الفحص بنجاح'));
    } else {
      addTest(data);
      toast.success(t('Test added successfully', 'تمت إضافة الفحص بنجاح'));
    }
    resetForm();
  };

  const handleEdit = (test: LabTest) => {
    setForm({
      code: test.code || '',
      name: test.name,
      nameAr: test.nameAr || '',
      price: String(test.price),
      unit: test.unit,
      normalRange: test.normalRange,
      normalMin: test.normalMin ? String(test.normalMin) : '',
      normalMax: test.normalMax ? String(test.normalMax) : '',
      categoryId: test.categoryId,
      isProfile: test.isProfile,
      profileTests: test.profileTests || [],
      isTitleOnly: false,
    });
    setEditing(test);
    setShowForm(true);
  };

  const resetForm = () => {
    setForm({
      code: '', name: '', nameAr: '', price: '', unit: '', normalRange: '',
      normalMin: '', normalMax: '', categoryId: '', isProfile: false,
      profileTests: [], isTitleOnly: false,
    });
    setEditing(null);
    setShowForm(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                  <FlaskConical className="w-5 h-5 text-white" />
                </div>
                {t('Test Management', 'إدارة الفحوصات')}
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                {tests.length} {t('tests', 'فحص')} • {categories.length} {t('categories', 'قسم')}
              </p>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              {/* Search */}
              <div className="relative flex-1 sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder={t('Search tests...', 'بحث في الفحوصات...')}
                  className="pl-10 bg-white border-slate-200"
                />
              </div>

              {/* Category Filter */}
              <select
                value={selectedCategory}
                onChange={e => setSelectedCategory(e.target.value)}
                className="h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm"
              >
                <option value="all">{t('All Categories', 'كل الأقسام')}</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>

              {/* Add Button */}
              <Button onClick={() => setShowForm(true)} className="gap-2 shrink-0">
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">{t('Add Test', 'إضافة فحص')}</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Test Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-800">
                {editing ? t('Edit Test', 'تعديل الفحص') : t('Add New Test', 'إضافة فحص جديد')}
              </h2>
              <button onClick={resetForm} className="p-2 hover:bg-slate-100 rounded-lg">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Basic Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1 block">
                    <Hash className="w-4 h-4 inline mr-1" />
                    {t('Code', 'الكود')}
                  </label>
                  <Input
                    value={form.code}
                    onChange={e => setForm(f => ({ ...f, code: e.target.value }))}
                    placeholder="CBC, LFT, KFT..."
                    className="font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1 block">
                    <Tag className="w-4 h-4 inline mr-1" />
                    {t('Category', 'القسم')} *
                  </label>
                  <select
                    value={form.categoryId}
                    onChange={e => setForm(f => ({ ...f, categoryId: e.target.value }))}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200"
                  >
                    <option value="">{t('Select...', 'اختر...')}</option>
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1 block">
                    {t('Test Name (English)', 'اسم الفحص (إنجليزي)')} *
                  </label>
                  <Input
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    placeholder="Complete Blood Count"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1 block">
                    {t('Test Name (Arabic)', 'اسم الفحص (عربي)')}
                  </label>
                  <Input
                    value={form.nameAr}
                    onChange={e => setForm(f => ({ ...f, nameAr: e.target.value }))}
                    placeholder="صورة دم كاملة"
                    dir="rtl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1 block">
                    <DollarSign className="w-4 h-4 inline mr-1" />
                    {t('Price', 'السعر')} *
                  </label>
                  <Input
                    type="number"
                    value={form.price}
                    onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                    placeholder="0.00"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1 block">
                    {t('Unit', 'الوحدة')}
                  </label>
                  <Input
                    value={form.unit}
                    onChange={e => setForm(f => ({ ...f, unit: e.target.value }))}
                    placeholder="g/dL, %, mg/L..."
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1 block">
                    {t('Normal Range', 'المدى الطبيعي')}
                  </label>
                  <Input
                    value={form.normalRange}
                    onChange={e => setForm(f => ({ ...f, normalRange: e.target.value }))}
                    placeholder="12-16"
                  />
                </div>
              </div>

              {/* Profile Options */}
              <div className="p-4 bg-slate-50 rounded-xl">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isProfile}
                    onChange={e => setForm(f => ({ ...f, isProfile: e.target.checked }))}
                    className="w-5 h-5 rounded border-slate-300 text-primary focus:ring-primary"
                  />
                  <span className="font-medium text-slate-700">
                    {t('This is a Profile (contains sub-tests)', 'هذا ملف تعريفي (يحتوي على فحوصات فرعية)')}
                  </span>
                </label>

                {form.isProfile && (
                  <div className="mt-4 space-y-2">
                    <label className="text-sm font-medium text-slate-600">
                      {t('Select sub-tests:', 'اختر الفحوصات الفرعية:')}
                    </label>
                    <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto p-2 bg-white rounded-lg border">
                      {tests.filter(t => !t.isProfile).map(test => (
                        <label key={test.id} className="flex items-center gap-2 p-2 hover:bg-slate-50 rounded cursor-pointer">
                          <input
                            type="checkbox"
                            checked={form.profileTests.includes(test.id)}
                            onChange={e => {
                              if (e.target.checked) {
                                setForm(f => ({ ...f, profileTests: [...f.profileTests, test.id] }));
                              } else {
                                setForm(f => ({ ...f, profileTests: f.profileTests.filter(id => id !== test.id) }));
                              }
                            }}
                            className="rounded border-slate-300"
                          />
                          <span className="text-sm">{test.name}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Title Only Option */}
              <div className="p-4 bg-amber-50 rounded-xl">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isTitleOnly}
                    onChange={e => setForm(f => ({ ...f, isTitleOnly: e.target.checked }))}
                    className="w-5 h-5 rounded border-amber-300 text-amber-600 focus:ring-amber-500"
                  />
                  <span className="font-medium text-amber-700">
                    {t('Title Only (no result entry)', 'عنوان فقط (بدون إدخال نتيجة)')}
                  </span>
                </label>
                <p className="text-xs text-amber-600 mt-1">
                  {t('Use for section headers in profiles like "Macroscopic", "Microscopic"', 'يستخدم لعناوين الأقسام في الملفات مثل "العين بالعين المجردة"، "الميكروسكوب"')}
                </p>
              </div>
            </div>

            {/* Form Footer */}
            <div className="sticky bottom-0 bg-white border-t border-slate-100 px-6 py-4 flex justify-end gap-3">
              <Button variant="outline" onClick={resetForm}>
                {t('Cancel', 'إلغاء')}
              </Button>
              <Button onClick={handleSave} className="gap-2">
                <Save className="w-4 h-4" />
                {editing ? t('Update', 'تحديث') : t('Add', 'إضافة')}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Tests Display - Luxury Menu Style */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {Object.entries(testsByCategory).map(([catId, catTests]) => {
          const category = categories.find(c => c.id === catId);
          const colors = getCategoryInfo(catId);
          const profiles = catTests.filter(t => t.isProfile);
          const singles = catTests.filter(t => !t.isProfile);

          return (
            <div key={catId} className="mb-10">
              {/* Category Header */}
              <div className={`relative overflow-hidden rounded-2xl ${colors.bg} ${colors.border} border-2 p-6 mb-6`}>
                <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${colors.gradient} opacity-10 rounded-full -translate-y-1/2 translate-x-1/2`} />
                <div className="relative flex items-center justify-between">
                  <div>
                    <h2 className={`text-2xl font-bold ${colors.text} flex items-center gap-3`}>
                      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${colors.gradient} flex items-center justify-center`}>
                        <Layers className="w-5 h-5 text-white" />
                      </div>
                      {category?.name || 'Uncategorized'}
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">
                      {catTests.length} {t('tests', 'فحوصات')}
                    </p>
                  </div>
                  <div className={`px-4 py-2 rounded-full bg-gradient-to-r ${colors.gradient} text-white text-sm font-medium`}>
                    {catTests.length}
                  </div>
                </div>
              </div>

              {/* Profiles */}
              {profiles.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4 px-2">
                    {t('Profiles', 'الملفات التعريفية')}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {profiles.map(test => (
                      <TestCard
                        key={test.id}
                        test={test}
                        colors={colors}
                        currSymbol={currSymbol}
                        convertPrice={convertPrice}
                        onEdit={() => handleEdit(test)}
                        onDelete={() => {
                          if (confirm(t('Delete this test?', 'حذف هذا الفحص؟'))) {
                            deleteTest(test.id);
                            toast.success(t('Test deleted', 'تم حذف الفحص'));
                          }
                        }}
                        language={language}
                        tests={tests}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Single Tests */}
              {singles.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4 px-2">
                    {t('Individual Tests', 'الفحوصات الفردية')}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                    {singles.map(test => (
                      <TestCard
                        key={test.id}
                        test={test}
                        colors={colors}
                        currSymbol={currSymbol}
                        convertPrice={convertPrice}
                        onEdit={() => handleEdit(test)}
                        onDelete={() => {
                          if (confirm(t('Delete this test?', 'حذف هذا الفحص؟'))) {
                            deleteTest(test.id);
                            toast.success(t('Test deleted', 'تم حذف الفحص'));
                          }
                        }}
                        language={language}
                        tests={tests}
                        compact
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {filteredTests.length === 0 && (
          <div className="text-center py-16">
            <FlaskConical className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-500">
              {t('No tests found', 'لا توجد فحوصات')}
            </h3>
            <p className="text-sm text-slate-400 mt-1">
              {search ? t('Try a different search term', 'جرب كلمة بحث مختلفة') : t('Add your first test to get started', 'أضف فحصك الأول للبدء')}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// Test Card Component
function TestCard({ 
  test, colors, currSymbol, convertPrice, onEdit, onDelete, language, tests, compact = false 
}: {
  test: LabTest;
  colors: typeof categoryColors['default'];
  currSymbol: string;
  convertPrice: (n: number) => number | string;
  onEdit: () => void;
  onDelete: () => void;
  language: string;
  tests: LabTest[];
  compact?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);

  if (compact) {
    return (
      <div className={`group relative bg-white rounded-xl border border-slate-200 hover:border-primary/30 hover:shadow-lg transition-all p-4`}>
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            {test.code && (
              <span className="inline-block px-2 py-0.5 rounded bg-slate-100 text-xs font-mono font-bold text-slate-600 mb-1">
                {test.code}
              </span>
            )}
            <h4 className="font-semibold text-slate-800 truncate">{test.name}</h4>
            {test.nameAr && <p className="text-xs text-slate-500" dir="rtl">{test.nameAr}</p>}
          </div>
          <div className="text-end shrink-0">
            <p className="font-bold text-primary">{currSymbol} {convertPrice(test.price)}</p>
            {test.unit && <p className="text-xs text-slate-400">{test.unit}</p>}
          </div>
        </div>
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
          <button onClick={onEdit} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-primary">
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button onClick={onDelete} className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`group relative bg-white rounded-2xl border-2 ${colors.border} hover:shadow-xl transition-all overflow-hidden`}>
      {/* Header */}
      <div className={`p-4 bg-gradient-to-r ${colors.gradient}`}>
        <div className="flex items-start justify-between">
          <div>
            {test.code && (
              <span className="inline-block px-2 py-0.5 rounded bg-white/20 text-xs font-mono font-bold text-white mb-2">
                {test.code}
              </span>
            )}
            <h4 className="font-bold text-white text-lg">{test.name}</h4>
            {test.nameAr && <p className="text-white/80 text-sm" dir="rtl">{test.nameAr}</p>}
          </div>
          <div className="text-end">
            <p className="text-2xl font-bold text-white">{currSymbol} {convertPrice(test.price)}</p>
          </div>
        </div>
      </div>

      {/* Profile Tests */}
      {test.isProfile && test.profileTests && test.profileTests.length > 0 && (
        <div className="p-4">
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-sm text-slate-500 hover:text-primary flex items-center gap-1 mb-2"
          >
            {test.profileTests.length} {language === 'ar' ? 'فحص فرعي' : 'sub-tests'}
            {expanded ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          </button>
          {expanded && (
            <div className="space-y-1 max-h-40 overflow-y-auto">
              {test.profileTests.map(stId => {
                const subTest = tests.find(t => t.id === stId);
                return subTest ? (
                  <div key={stId} className="flex items-center justify-between p-2 bg-slate-50 rounded-lg text-sm">
                    <span>{subTest.name}</span>
                    <span className="text-slate-500">{currSymbol} {convertPrice(subTest.price)}</span>
                  </div>
                ) : null;
              })}
            </div>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="px-4 pb-4 flex items-center justify-between">
        <div className="text-xs text-slate-400">
          {test.unit && <span className="mr-2">{test.unit}</span>}
          {test.normalRange && <span>Range: {test.normalRange}</span>}
        </div>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={onEdit} className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-primary">
            <Edit2 className="w-4 h-4" />
          </button>
          <button onClick={onDelete} className="p-2 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}