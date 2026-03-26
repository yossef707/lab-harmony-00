import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { DataProvider } from "@/contexts/DataContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { LicenseProvider, useLicense } from "@/contexts/LicenseContext";
import Layout from "@/components/Layout";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import Home from "@/pages/Home";
import Patients from "@/pages/Patients";
import Visits from "@/pages/Visits";
import TestRequest from "@/pages/TestRequest";
import TestManagement from "@/pages/TestManagement";
import Results from "@/pages/Results";
import Doctors from "@/pages/Doctors";
import Laboratories from "@/pages/Laboratories";
import Inventory from "@/pages/Inventory";
import Statistics from "@/pages/Statistics";
import Users from "@/pages/Users";
import SettingsPage from "@/pages/Settings";
import Tools from "@/pages/Tools";
import Reports from "@/pages/Reports";
import Accounts from "@/pages/Accounts";
import Analyzers from "@/pages/Analyzers";
import Invoice from "@/pages/Invoice";
import About from "@/pages/About";
import Help from "@/pages/Help";
import Log from "@/pages/Log";
import ReportHistory from "@/pages/ReportHistory";
import PercentageReports from "@/pages/PercentageReports";
import ReportFilter from "@/pages/ReportFilter";
import NotFound from "./pages/NotFound";
import { useTheme } from "@/contexts/ThemeContext";
import { useData } from "@/contexts/DataContext";
import { Shield, Key, AlertTriangle, Settings } from "lucide-react";

const queryClient = new QueryClient();

function TrialExpiredScreen() {
  const { deviceId } = useLicense();
  const { t } = useTheme();
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-destructive/5 via-background to-muted p-4">
      <div className="max-w-md w-full bg-card rounded-2xl border border-destructive/30 shadow-xl p-8 text-center space-y-5">
        <div className="w-16 h-16 mx-auto rounded-full bg-destructive/10 flex items-center justify-center">
          <AlertTriangle className="w-8 h-8 text-destructive" />
        </div>
        <h1 className="text-2xl font-heading font-bold text-foreground">
          {t('Trial Period Expired', 'انتهت الفترة التجريبية')}
        </h1>
        <p className="text-muted-foreground text-sm">
          {t('Your 7-day demo has ended. Please contact the vendor with your device code to get an activation key.', 'انتهت فترة التجربة 7 أيام. يرجى التواصل مع البائع برمز جهازك للحصول على مفتاح التفعيل.')}
        </p>
        <div className="bg-muted/50 rounded-xl p-4 space-y-2">
          <p className="text-xs font-medium text-muted-foreground">{t('Your Device Code', 'رمز جهازك')}</p>
          <p className="font-mono text-lg font-bold text-foreground tracking-wider">{deviceId}</p>
          <button
            onClick={() => { navigator.clipboard.writeText(deviceId); }}
            className="text-xs text-primary font-medium hover:underline"
          >
            {t('📋 Copy Device Code', '📋 نسخ رمز الجهاز')}
          </button>
        </div>
        <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl p-4 text-left space-y-2">
          <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
            {t('📞 Contact Information', '📞 معلومات الاتصال')}
          </p>
          <p className="text-xs text-amber-600 dark:text-amber-300">
            {t('WhatsApp:', 'واتساب:')} 0112344033
          </p>
          <p className="text-xs text-amber-600 dark:text-amber-300">
            {t('Email:', 'البريد:')} yossef707@gmail.com
          </p>
        </div>
        <p className="text-xs text-muted-foreground">
          {t('Go to Settings → License tab to enter your activation key.', 'انتقل إلى الإعدادات ← تبويب الترخيص لإدخال مفتاح التفعيل.')}
        </p>
        <a
          href="/settings"
          className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
        >
          <Settings className="w-4 h-4" />
          {t('Go to Settings', 'الذهاب للإعدادات')}
        </a>
      </div>
    </div>
  );
}

function AppRoutes() {
  const { isAuthenticated } = useAuth();
  const { trialExpired, isActivated } = useLicense();
  const { settings } = useData();
  const location = useLocation();

  if (!isAuthenticated) return <Login />;

  // When trial expired and not activated, lock all pages except settings
  const isSettingsPage = location.pathname === '/settings';
  if (trialExpired && !isActivated && !isSettingsPage) {
    return <TrialExpiredScreen />;
  }

  // Check navigation mode
  const navMode = settings.navMode || 'sidebar';

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={navMode === 'home' ? <Home /> : <Dashboard />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/home" element={<Home />} />
        <Route path="/patients" element={<Patients />} />
        <Route path="/visits" element={<Visits />} />
        <Route path="/test-request" element={<TestRequest />} />
        <Route path="/test-management" element={<TestManagement />} />
        <Route path="/results" element={<Results />} />
        <Route path="/doctors" element={<Doctors />} />
        <Route path="/laboratories" element={<Laboratories />} />
        <Route path="/inventory" element={<Inventory />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/accounts" element={<Accounts />} />
        <Route path="/analyzers" element={<Analyzers />} />
        <Route path="/invoice" element={<Invoice />} />
        <Route path="/statistics" element={<Statistics />} />
        <Route path="/users" element={<Users />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/tools" element={<Tools />} />
        <Route path="/about" element={<About />} />
        <Route path="/help" element={<Help />} />
        <Route path="/log" element={<Log />} />
        <Route path="/report-history" element={<ReportHistory />} />
        <Route path="/percentage-reports" element={<PercentageReports />} />
        <Route path="/report-filter" element={<ReportFilter />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <DataProvider>
        <AuthProvider>
          <LicenseProvider>
            <TooltipProvider>
              <Toaster />
              <Sonner />
              <BrowserRouter>
                <AppRoutes />
              </BrowserRouter>
            </TooltipProvider>
          </LicenseProvider>
        </AuthProvider>
      </DataProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;