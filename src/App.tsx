import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { DataProvider } from "@/contexts/DataContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { LicenseProvider, useLicense } from "@/contexts/LicenseContext";
import Layout from "@/components/Layout";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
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
import NotFound from "./pages/NotFound";
import { useTheme } from "@/contexts/ThemeContext";
import { Shield, Key, AlertTriangle } from "lucide-react";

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
        <p className="text-xs text-muted-foreground">
          {t('After getting your key, refresh the page and go to Settings → License to activate.', 'بعد الحصول على المفتاح، أعد تحميل الصفحة وانتقل إلى الإعدادات ← الترخيص للتفعيل.')}
        </p>
        <button
          onClick={() => window.location.reload()}
          className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-colors"
        >
          {t('Refresh & Enter Key', 'تحديث وإدخال المفتاح')}
        </button>
      </div>
    </div>
  );
}

function AppRoutes() {
  const { isAuthenticated } = useAuth();
  const { trialExpired, isActivated } = useLicense();

  if (!isAuthenticated) return <Login />;
  const { user } = useAuth();
  if (trialExpired && !isActivated && user?.role !== 'admin' && user?.role !== 'vendor') return <TrialExpiredScreen />;

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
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
