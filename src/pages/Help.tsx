import React, { useState } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { 
  HelpCircle, ChevronDown, ChevronRight, Users, Calendar, 
  FlaskConical, FileText, DollarSign, Package, Settings,
  LayoutDashboard, ClipboardList, BarChart3, Stethoscope,
  Building2, Microscope, UserCog, Lock, Database
} from 'lucide-react';

interface HelpSection {
  title: string;
  titleAr: string;
  icon: React.ElementType;
  items: { q: string; qAr: string; a: string; aAr: string }[];
}

const helpSections: HelpSection[] = [
  {
    title: 'Getting Started',
    titleAr: 'البدء',
    icon: LayoutDashboard,
    items: [
      { 
        q: 'How do I login to the system?', 
        qAr: 'كيف أسجل الدخول للنظام؟',
        a: 'Enter your username and password on the login screen. If you are a new user, contact your administrator to create an account for you.',
        aAr: 'أدخل اسم المستخدم وكلمة المرور في شاشة تسجيل الدخول. إذا كنت مستخدم جديد، تواصل مع المسؤول لإنشاء حساب لك.'
      },
      {
        q: 'What is the Dashboard?',
        qAr: 'ما هي لوحة التحكم؟',
        a: 'The Dashboard provides an overview of today\'s statistics including patient count, visits, revenue, and pending tests. It gives you a quick snapshot of your lab\'s performance.',
        aAr: 'توفر لوحة التحكم نظرة عامة على إحصائيات اليوم بما في ذلك عدد المرضى والزيارات والإيرادات والفحوصات المعلقة.'
      },
    ]
  },
  {
    title: 'Patient Management',
    titleAr: 'إدارة المرضى',
    icon: Users,
    items: [
      { 
        q: 'How do I add a new patient?', 
        qAr: 'كيف أضيف مريض جديد؟',
        a: 'Go to Patients page, click "Add Patient" button, fill in the required information (name, age, gender), and click Save.',
        aAr: 'اذهب لصفحة المرضى، اضغط على "إضافة مريض"، املأ المعلومات المطلوبة (الاسم، العمر، الجنس)، واضغط حفظ.'
      },
      {
        q: 'Can I edit patient information?',
        qAr: 'هل يمكنني تعديل معلومات المريض؟',
        a: 'Yes, click on the edit icon next to the patient record, make your changes, and save.',
        aAr: 'نعم، اضغط على أيقونة التعديل بجانب سجل المريض، قم بالتغييرات، ثم احفظ.'
      },
    ]
  },
  {
    title: 'Visits & Test Requests',
    titleAr: 'الزيارات وطلبات الفحوصات',
    icon: Calendar,
    items: [
      { 
        q: 'How do I create a new visit?', 
        qAr: 'كيف أنشئ زيارة جديدة؟',
        a: 'First, start a shift (Morning or Evening). Then go to Visits, click "New Visit", select the patient, and optionally select the referring doctor. The system will redirect you to add tests.',
        aAr: 'أولاً، ابدأ وردية (صباحية أو مسائية). ثم اذهب للزيارات، اضغط "زيارة جديدة"، اختر المريض، واختيارياً اختر الطبيب المحول.'
      },
      {
        q: 'What is a shift and why do I need it?',
        qAr: 'ما هي الوردية ولماذا أحتاجها؟',
        a: 'Shifts help organize work and track income per shift. Each visit is assigned to the current active shift, making it easier to generate shift reports.',
        aAr: 'الورديات تساعد في تنظيم العمل وتتبع الدخل لكل وردية. كل زيارة تُسند للوردية النشطة الحالية.'
      },
      {
        q: 'How do I add tests to a visit?',
        qAr: 'كيف أضيف فحوصات للزيارة؟',
        a: 'From the Visits page, click the test list icon next to a visit, or go directly to Test Request page and select the visit. Then select tests from categories or search by name.',
        aAr: 'من صفحة الزيارات، اضغط أيقونة قائمة الفحوصات بجانب الزيارة، أو اذهب مباشرة لصفحة طلب فحص واختر الزيارة.'
      },
    ]
  },
  {
    title: 'Results Entry',
    titleAr: 'إدخال النتائج',
    icon: FileText,
    items: [
      { 
        q: 'How do I enter test results?', 
        qAr: 'كيف أدخل نتائج الفحوصات؟',
        a: 'Go to Results page, select a visit from the list, then enter results for each test. Press Enter or use Arrow keys to navigate between fields quickly. Click Save when done.',
        aAr: 'اذهب لصفحة النتائج، اختر زيارة من القائمة، ثم أدخل النتائج لكل فحص. اضغط Enter أو استخدم مفاتيح الأسهم للتنقل السريع.'
      },
      {
        q: 'What do H and L flags mean?',
        qAr: 'ماذا تعني علامات H و L؟',
        a: 'H means High - the result is above the normal range. L means Low - the result is below normal range. N means Normal.',
        aAr: 'H تعني مرتفع - النتيجة فوق المعدل الطبيعي. L تعني منخفض - النتيجة تحت المعدل الطبيعي. N تعني طبيعي.'
      },
      {
        q: 'Can I view patient history?',
        qAr: 'هل يمكنني عرض سجل المريض؟',
        a: 'Yes! When viewing results, click the History button to see previous test results. You can select which previous visits to include in the printed report.',
        aAr: 'نعم! عند عرض النتائج، اضغط زر السجل لرؤية نتائج الفحوصات السابقة. يمكنك اختيار أي زيارات سابقة لتضمينها في التقرير المطبوع.'
      },
      {
        q: 'How do I use keyboard navigation?',
        qAr: 'كيف أستخدم التنقل بلوحة المفاتيح؟',
        a: 'Use Arrow Down to move to the next test, Arrow Up for previous test, and Enter to save and move to next. This allows quick data entry without using the mouse.',
        aAr: 'استخدم السهم للأسفل للانتقال للفحص التالي، السهم للأعلى للفحص السابق، و Enter للحفظ والانتقال للتالي.'
      },
    ]
  },
  {
    title: 'Profiles & Sub-tests',
    titleAr: 'الملفات والفحوصات الفرعية',
    icon: FlaskConical,
    items: [
      { 
        q: 'What is a profile test?', 
        qAr: 'ما هو الفحص المركب (Profile)؟',
        a: 'A profile is a group of related tests that are usually performed together, like CBC (Complete Blood Count) which includes RBC, WBC, Hemoglobin, etc.',
        aAr: 'الملف هو مجموعة من الفحوصات المرتبطة التي تُجرى عادة معاً، مثل صورة الدم الكاملة التي تشمل كريات الدم الحمراء والبيضاء والهيموجلوبين.'
      },
      {
        q: 'How do I add a title subtest (like Macroscopic)?',
        qAr: 'كيف أضيف فحص فرعي عنواني (مثل الفحص العيني)؟',
        a: 'When adding subtests to a profile, you can mark a subtest as "Title" which means it\'s just a header with no result to enter. This helps organize results better in reports.',
        aAr: 'عند إضافة فحوصات فرعية للملف، يمكنك تحديد الفحص كـ "عنوان" مما يعني أنه مجرد عنوان بدون نتيجة. هذا يساعد في تنظيم النتائج بشكل أفضل.'
      },
    ]
  },
  {
    title: 'Reports & Printing',
    titleAr: 'التقارير والطباعة',
    icon: BarChart3,
    items: [
      { 
        q: 'How do I print a lab report?', 
        qAr: 'كيف أطبع تقرير مختبر؟',
        a: 'From Results page, select a completed visit and click Print. You can customize the report layout in Settings (logo position, colors, font sizes).',
        aAr: 'من صفحة النتائج، اختر زيارة مكتملة واضغط طباعة. يمكنك تخصيص شكل التقرير في الإعدادات (موضع الشعار، الألوان، أحجام الخط).'
      },
      {
        q: 'Can I export to PDF?',
        qAr: 'هل يمكنني التصدير كـ PDF؟',
        a: 'Yes, click "Export PDF" button. The system will generate a PDF file that you can save. All PDFs are saved in the app\'s export directory.',
        aAr: 'نعم، اضغط زر "تصدير PDF". سيُنشئ النظام ملف PDF يمكنك حفظه. جميع ملفات PDF تُحفظ في مجلد التصدير.'
      },
      {
        q: 'How do I compare current results with history?',
        qAr: 'كيف أقارن النتائج الحالية بالسجل؟',
        a: 'Click the History button, select previous visits to compare, then click Print. The report will show current results side by side with historical data.',
        aAr: 'اضغط زر السجل، اختر الزيارات السابقة للمقارنة، ثم اضغط طباعة. سيظهر التقرير النتائج الحالية جنباً إلى جنب مع البيانات السابقة.'
      },
    ]
  },
  {
    title: 'Financial Management',
    titleAr: 'الإدارة المالية',
    icon: DollarSign,
    items: [
      { 
        q: 'How do I track income?', 
        qAr: 'كيف أتابع الدخل؟',
        a: 'Go to Accounts page to see daily income summary, shift totals, and payment breakdowns (cash vs bank).',
        aAr: 'اذهب لصفحة الحسابات لرؤية ملخص الدخل اليومي، إجمالي الورديات، وتفصيل المدفوعات (نقدي vs بنكي).'
      },
      {
        q: 'How do I set user percentage from income?',
        qAr: 'كيف أحدد نسبة المستخدم من الدخل؟',
        a: 'In Settings, go to User Management section. You can set a percentage for each user which will be calculated from shift/day total income.',
        aAr: 'في الإعدادات، اذهب لقسم إدارة المستخدمين. يمكنك تحديد نسبة لكل مستخدم والتي ستُحسب من إجمالي دخل الوردية/اليوم.'
      },
      {
        q: 'Can I track doctor commissions?',
        qAr: 'هل يمكنني تتبع عمولات الأطباء؟',
        a: 'Yes, in Doctors page you can set a percentage for each referring doctor. Reports will show their commission and remaining balance.',
        aAr: 'نعم، في صفحة الأطباء يمكنك تحديد نسبة لكل طبيب محول. التقارير ستظهر عمولتهم والرصيد المتبقي.'
      },
    ]
  },
  {
    title: 'Inventory Management',
    titleAr: 'إدارة المخزون',
    icon: Package,
    items: [
      { 
        q: 'How do I track inventory?', 
        qAr: 'كيف أتابع المخزون؟',
        a: 'Go to Inventory page to see all items, quantities, and minimum stock levels. Items below minimum will trigger a warning.',
        aAr: 'اذهب لصفحة المخزون لرؤية جميع العناصر والكميات وحدود الحد الأدنى. العناصر تحت الحد الأدنى ستُطلق تحذير.'
      },
      {
        q: 'Can I link inventory to tests?',
        qAr: 'هل يمكنني ربط المخزون بالفحوصات؟',
        a: 'Yes, when editing a test, you can link inventory items. When results are entered, the system automatically deducts from inventory.',
        aAr: 'نعم، عند تعديل فحص، يمكنك ربط عناصر المخزون. عند إدخال النتائج، يخصم النظام تلقائياً من المخزون.'
      },
    ]
  },
  {
    title: 'Settings & Configuration',
    titleAr: 'الإعدادات والتكوين',
    icon: Settings,
    items: [
      { 
        q: 'How do I change the lab logo?', 
        qAr: 'كيف أغير شعار المختبر؟',
        a: 'Go to Settings, in the Branding section click "Upload Logo" to add your lab logo. It will appear on reports and login screen.',
        aAr: 'اذهب للإعدادات، في قسم العلامة التجارية اضغط "رفع الشعار" لإضافة شعار مختبرك. سيظهر في التقارير وشاشة الدخول.'
      },
      {
        q: 'How do I customize the login screen?',
        qAr: 'كيف أخصص شاشة تسجيل الدخول؟',
        a: 'In Settings, scroll to "Customize Login Screen" section. You can set welcome title, subtitle, and tagline.',
        aAr: 'في الإعدادات، مرر لقسم "تخصيص شاشة تسجيل الدخول". يمكنك تحديد عنوان الترحيب والنص الفرعي والشعار.'
      },
      {
        q: 'How do I backup my data?',
        qAr: 'كيف أحفظ نسخة احتياطية من بياناتي؟',
        a: 'In Settings, go to Backup section and click "Download Backup". This saves all your data as a JSON file. You can restore from this file later.',
        aAr: 'في الإعدادات، اذهب لقسم النسخ الاحتياطي واضغط "تنزيل نسخة احتياطية". هذا يحفظ جميع بياناتك كملف JSON.'
      },
      {
        q: 'How do I export/import tests?',
        qAr: 'كيف أصدّر/أستورد الفحوصات؟',
        a: 'In Settings, use the Export/Import Tests buttons to save tests to Excel or import from Excel. This is useful for bulk test creation.',
        aAr: 'في الإعدادات، استخدم أزرار تصدير/استيراد الفحوصات لحفظ الفحوصات في Excel أو استيراد من Excel.'
      },
    ]
  },
  {
    title: 'Multi-PC & Networking',
    titleAr: 'متعدد الأجهزة والشبكات',
    icon: Database,
    items: [
      { 
        q: 'Can I use the system on multiple computers?', 
        qAr: 'هل يمكنني استخدام النظام على عدة أجهزة؟',
        a: 'Yes! In Settings, configure SQL Server connection. Enter server name, database name, and password. Once connected, all computers can share the same data.',
        aAr: 'نعم! في الإعدادات، اضبط اتصال SQL Server. أدخل اسم السيرفر واسم قاعدة البيانات وكلمة المرور. عند الاتصال، كل الأجهزة تشارك نفس البيانات.'
      },
      {
        q: 'How do I set up SQL Server connection?',
        qAr: 'كيف أضبط اتصال SQL Server؟',
        a: '1) Install SQL Server on your main computer. 2) Create a database. 3) In Settings, enter connection details. 4) Click Test Connection. 5) Share the connection info with other computers.',
        aAr: '1) ثبت SQL Server على الجهاز الرئيسي. 2) أنشئ قاعدة بيانات. 3) في الإعدادات، أدخل تفاصيل الاتصال. 4) اضغط اختبار الاتصال. 5) شارك معلومات الاتصال مع الأجهزة الأخرى.'
      },
    ]
  },
  {
    title: 'Security & Users',
    titleAr: 'الأمان والمستخدمين',
    icon: Lock,
    items: [
      { 
        q: 'What are user roles?', 
        qAr: 'ما هي أدوار المستخدمين؟',
        a: 'Admin: Full access to everything. Vendor: Can manage settings and users. Data Entry: Can add patients, visits, results. Printer: Can only print reports. Financial: Access to financial reports.',
        aAr: 'المسؤول: وصول كامل لكل شيء. البائع: يمكنه إدارة الإعدادات والمستخدمين. إدخال البيانات: إضافة المرضى والزيارات والنتائج. طابعة: طباعة التقارير فقط. المالية: الوصول للتقارير المالية.'
      },
      {
        q: 'Is there an activity log?',
        qAr: 'هل يوجد سجل للنشاط؟',
        a: 'Yes, admins can access the Log tab which tracks all deletions (patients, visits, services) with user info and timestamps for accountability.',
        aAr: 'نعم، يمكن للمسؤولين الوصول لتبويب السجل الذي يتتبع جميع الحذوفات (المرضى، الزيارات، الخدمات) مع معلومات المستخدم والتاريخ.'
      },
    ]
  },
];

export default function Help() {
  const { t, language } = useTheme();
  const [expandedSections, setExpandedSections] = useState<string[]>([]);
  const [expandedItems, setExpandedItems] = useState<string[]>([]);

  const toggleSection = (title: string) => {
    setExpandedSections(prev => 
      prev.includes(title) ? prev.filter(s => s !== title) : [...prev, title]
    );
  };

  const toggleItem = (key: string) => {
    setExpandedItems(prev => 
      prev.includes(key) ? prev.filter(i => i !== key) : [...prev, key]
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
          <HelpCircle className="w-5 h-5 text-primary" />
        </div>
        <h1 className="page-header">{t('Help & User Guide', 'المساعدة ودليل المستخدم')}</h1>
      </div>

      <p className="text-muted-foreground">
        {t(
          'Find answers to common questions and learn how to use Lab Harmony effectively.',
          'ابحث عن إجابات للأسئلة الشائعة وتعلم كيفية استخدام Lab Harmony بفعالية.'
        )}
      </p>

      <div className="space-y-4">
        {helpSections.map((section) => {
          const isExpanded = expandedSections.includes(section.title);
          const Icon = section.icon;
          
          return (
            <div key={section.title} className="bg-card rounded-xl border border-border overflow-hidden">
              <button
                onClick={() => toggleSection(section.title)}
                className="w-full flex items-center justify-between p-4 hover:bg-muted/30 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Icon className="w-4 h-4 text-primary" />
                  </div>
                  <span className="font-semibold text-foreground">
                    {language === 'ar' ? section.titleAr : section.title}
                  </span>
                </div>
                {isExpanded ? (
                  <ChevronDown className="w-5 h-5 text-muted-foreground" />
                ) : (
                  <ChevronRight className="w-5 h-5 text-muted-foreground" />
                )}
              </button>
              
              {isExpanded && (
                <div className="border-t border-border divide-y divide-border">
                  {section.items.map((item, idx) => {
                    const itemKey = `${section.title}-${idx}`;
                    const isItemExpanded = expandedItems.includes(itemKey);
                    
                    return (
                      <div key={idx} className="p-4">
                        <button
                          onClick={() => toggleItem(itemKey)}
                          className="w-full text-start"
                        >
                          <div className="flex items-start gap-2">
                            <span className="text-primary font-bold text-sm mt-0.5">Q{idx + 1}.</span>
                            <span className="font-medium text-foreground">
                              {language === 'ar' ? item.qAr : item.q}
                            </span>
                          </div>
                        </button>
                        
                        {isItemExpanded && (
                          <div className="mt-3 p-3 bg-muted/30 rounded-lg">
                            <p className="text-sm text-muted-foreground leading-relaxed">
                              {language === 'ar' ? item.aAr : item.a}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Contact Support */}
      <div className="bg-gradient-to-r from-primary/10 to-accent/10 rounded-xl border border-primary/20 p-6">
        <h3 className="font-semibold text-foreground mb-2">
          {t('Need More Help?', 'تحتاج مساعدة إضافية؟')}
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          {t(
            'If you couldn\'t find the answer you\'re looking for, please contact our support team.',
            'إذا لم تجد الإجابة التي تبحث عنها، يرجى التواصل مع فريق الدعم.'
          )}
        </p>
        <div className="flex flex-wrap gap-4 text-sm">
          <div>
            <span className="text-muted-foreground">{t('Email', 'البريد')}:</span>{' '}
            <a href="mailto:yossef707@gmail.com" className="text-primary font-medium hover:underline">
              yossef707@gmail.com
            </a>
          </div>
          <div>
            <span className="text-muted-foreground">{t('Phone', 'الهاتف')}:</span>{' '}
            <a href="tel:0112344033" className="text-primary font-medium hover:underline">
              0112344033
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}