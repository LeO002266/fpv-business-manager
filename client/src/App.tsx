import React, { Suspense, useState, useEffect, useRef } from 'react';
import { Sidebar, navigationItems } from './components/Sidebar.js';
import { Header } from './components/Header.js';
import { Modal } from './components/Modal.js';
import { ProductTourModal } from './components/ProductTourModal.js';
import { LoginPage } from './components/LoginPage.js';
import { MobileBottomNav } from './components/MobileBottomNav.js';
import { ToastViewport } from './components/ui/ToastViewport.js';
import { api } from './services/api.js';
import { CreateContext } from './types.js';
import {
  Users,
  Film,
  Receipt,
  MapPin,
  TrendingDown,
  CreditCard,
  LucideIcon
} from 'lucide-react';

const DashboardPage = React.lazy(() =>
  import('./pages/DashboardPage.js').then((m) => ({ default: m.DashboardPage }))
);
const ClientsPage = React.lazy(() =>
  import('./pages/ClientsPage.js').then((m) => ({ default: m.ClientsPage }))
);
const ProjectsPage = React.lazy(() =>
  import('./pages/ProjectsPage.js').then((m) => ({ default: m.ProjectsPage }))
);
const QuotationsPage = React.lazy(() =>
  import('./pages/QuotationsPage.js').then((m) => ({ default: m.QuotationsPage }))
);
const InvoicesPage = React.lazy(() =>
  import('./pages/InvoicesPage.js').then((m) => ({ default: m.InvoicesPage }))
);
const PaymentsPage = React.lazy(() =>
  import('./pages/PaymentsPage.js').then((m) => ({ default: m.PaymentsPage }))
);
const TravelExpensesPage = React.lazy(() =>
  import('./pages/TravelExpensesPage.js').then((m) => ({ default: m.TravelExpensesPage }))
);
const BusinessExpensesPage = React.lazy(() =>
  import('./pages/BusinessExpensesPage.js').then((m) => ({ default: m.BusinessExpensesPage }))
);
const AccountsPage = React.lazy(() =>
  import('./pages/AccountsPage.js').then((m) => ({ default: m.AccountsPage }))
);
const EquipmentPage = React.lazy(() =>
  import('./pages/EquipmentPage.js').then((m) => ({ default: m.EquipmentPage }))
);
const TeamPage = React.lazy(() =>
  import('./pages/TeamPage.js').then((m) => ({ default: m.TeamPage }))
);
const ReportsPage = React.lazy(() =>
  import('./pages/ReportsPage.js').then((m) => ({ default: m.ReportsPage }))
);
const RemindersPage = React.lazy(() =>
  import('./pages/RemindersPage.js').then((m) => ({ default: m.RemindersPage }))
);
const SettingsPage = React.lazy(() =>
  import('./pages/SettingsPage.js').then((m) => ({ default: m.SettingsPage }))
);

interface QuickAction {
  tab: string;
  label: string;
  icon: LucideIcon;
  color: string;
}

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

function isRunningStandalone(): boolean {
  return window.matchMedia?.('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

const quickActions: QuickAction[] = [
  { tab: 'projects', label: 'New shoot', icon: Film, color: 'text-indigo-600 bg-indigo-50 border-indigo-200' },
  { tab: 'clients', label: 'Add client', icon: Users, color: 'text-sky-600 bg-sky-50 border-sky-200' },
  { tab: 'invoices', label: 'Create invoice', icon: Receipt, color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
  { tab: 'payments', label: 'Record payment', icon: CreditCard, color: 'text-teal-600 bg-teal-50 border-teal-200' },
  { tab: 'travel', label: 'Log travel', icon: MapPin, color: 'text-amber-600 bg-amber-50 border-amber-200' },
  { tab: 'expenses', label: 'Add expense', icon: TrendingDown, color: 'text-rose-600 bg-rose-50 border-rose-200' },
];

function PageFallback() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <span className="text-sm text-slate-500 font-medium">Loading module...</span>
      </div>
    </div>
  );
}

export function App() {
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [createRequest, setCreateRequest] = useState<{ tab: string; id: number; context?: CreateContext } | null>(null);
  const createRequestSequence = useRef(0);
  const [authUser, setAuthUser] = useState<{ name: string; email: string; role: string } | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [signedOut, setSignedOut] = useState(false);
  const [darkMode, setDarkMode] = useState(() => document.documentElement.classList.contains('dark'));
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [installGuideOpen, setInstallGuideOpen] = useState(false);
  const [appInstalled, setAppInstalled] = useState(isRunningStandalone);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    document.documentElement.style.colorScheme = darkMode ? 'dark' : 'light';
    try {
      localStorage.setItem('fpv_theme', darkMode ? 'dark' : 'light');
    } catch {
      // Keep the selected theme for this session if storage is unavailable.
    }
  }, [darkMode]);

  useEffect(() => {
    const handleInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    const handleInstalled = () => {
      setAppInstalled(true);
      setInstallPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleInstallPrompt);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleInstallPrompt);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  const handleInstallApp = async () => {
    if (!installPrompt) {
      setInstallGuideOpen(true);
      return;
    }

    try {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === 'accepted') setAppInstalled(true);
    } catch {
      setInstallGuideOpen(true);
    } finally {
      setInstallPrompt(null);
    }
  };

  useEffect(() => {
    let active = true;
    const initializeWorkspace = async () => {
      const token = localStorage.getItem('fpv_token');
      if (token) {
        try {
          const session = await api.me();
          if (!active) return;
          setAuthUser(session.user);
        } catch {
          localStorage.removeItem('fpv_token');
        }
      }

      if (!import.meta.env.PROD || localStorage.getItem('fpv_token')) {
        await api.getSettings().catch(() => undefined);
      }
      if (active) setAuthChecked(true);
    };
    void initializeWorkspace();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const expireSession = () => {
      localStorage.removeItem('fpv_token');
      setAuthUser(null);
      setSignedOut(true);
    };
    window.addEventListener('fpv:session-expired', expireSession);
    return () => window.removeEventListener('fpv:session-expired', expireSession);
  }, []);

  if (!authChecked) {
    return <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">Checking your session…</div>;
  }

  if ((import.meta.env.PROD || signedOut) && !authUser) {
    return <LoginPage onLogin={async (user) => {
      await api.getSettings().catch(() => undefined);
      setAuthUser(user);
      setSignedOut(false);
    }} />;
  }

  const getPageTitle = () => {
    const item = navigationItems.find(n => n.id === currentTab);
    return item ? item.label : 'Dashboard';
  };

  const navigateTo = (tab: string) => {
    setCurrentTab(tab);
    setCreateRequest(null);
  };

  const requestCreate = (tab: string, context?: CreateContext) => {
    setCurrentTab(tab);
    createRequestSequence.current += 1;
    setCreateRequest({ tab, id: createRequestSequence.current, context });
    setQuickAddOpen(false);
  };

  const activeCreateRequest = createRequest?.tab === currentTab ? createRequest.id : 0;
  const activeCreateContext = createRequest?.tab === currentTab ? createRequest.context : undefined;

  return (
    <div className="app-shell min-h-screen bg-slate-50 text-slate-900 flex font-sans antialiased">
      {/* Sidebar Navigation */}
      <Sidebar
        currentTab={currentTab}
        setCurrentTab={navigateTo}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((current) => !current)}
        isAppInstalled={appInstalled}
        onInstallApp={() => {
          setSidebarOpen(false);
          void handleInstallApp();
        }}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          title={getPageTitle()}
          userName={authUser?.name || 'Owner'}
          onLogout={() => {
            localStorage.removeItem('fpv_token');
            setAuthUser(null);
            setSignedOut(true);
          }}
          onOpenSidebar={() => setSidebarOpen(true)}
          onQuickAdd={() => setQuickAddOpen(true)}
          onOpenTour={() => setTourOpen(true)}
        />

        <main className="mobile-main-content px-3 py-4 pb-24 sm:p-6 lg:p-8 flex-1 max-w-7xl w-full mx-auto">
          <Suspense fallback={<PageFallback />}>
            {currentTab === 'dashboard' && <DashboardPage onNavigate={navigateTo} onCreate={requestCreate} />}
            {currentTab === 'clients' && <ClientsPage createRequest={activeCreateRequest} />}
            {currentTab === 'projects' && <ProjectsPage createRequest={activeCreateRequest} onCreate={requestCreate} />}
            {currentTab === 'quotations' && <QuotationsPage createRequest={activeCreateRequest} />}
            {currentTab === 'invoices' && <InvoicesPage createRequest={activeCreateRequest} createContext={activeCreateContext} />}
            {currentTab === 'payments' && <PaymentsPage createRequest={activeCreateRequest} createContext={activeCreateContext} />}
            {currentTab === 'travel' && <TravelExpensesPage createRequest={activeCreateRequest} createContext={activeCreateContext} />}
            {currentTab === 'expenses' && <BusinessExpensesPage createRequest={activeCreateRequest} createContext={activeCreateContext} />}
            {currentTab === 'accounts' && <AccountsPage />}
            {currentTab === 'equipment' && <EquipmentPage />}
            {currentTab === 'team' && <TeamPage />}
            {currentTab === 'reports' && <ReportsPage />}
            {currentTab === 'reminders' && <RemindersPage />}
            {currentTab === 'settings' && <SettingsPage />}
          </Suspense>
        </main>
      </div>

      <MobileBottomNav
        currentTab={currentTab}
        onNavigate={navigateTo}
        onQuickAdd={() => setQuickAddOpen(true)}
        onOpenMenu={() => setSidebarOpen(true)}
      />

      <ToastViewport />

      {/* Product Onboarding Tour & Calculation Guide Modal */}
      <ProductTourModal
        isOpen={tourOpen}
        onClose={() => setTourOpen(false)}
        onNavigateToTab={navigateTo}
      />

      <Modal
        isOpen={installGuideOpen}
        onClose={() => setInstallGuideOpen(false)}
        title="Add FPV Manager to your phone"
        maxWidth="md"
      >
        <div className="space-y-4 text-sm">
          <p className="text-slate-600">Add it to your Home Screen once. After that, it opens in its own app window without the browser address bar.</p>
          <section className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h3 className="font-semibold text-slate-900">Android</h3>
            <p className="mt-1 text-slate-600">In Chrome, tap the ⋮ menu, choose <strong>Install app</strong> or <strong>Add to Home screen</strong>, then confirm.</p>
          </section>
          <section className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <h3 className="font-semibold text-slate-900">iPhone or iPad</h3>
            <p className="mt-1 text-slate-600">Open this page in Safari, tap <strong>Share</strong>, choose <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.</p>
          </section>
        </div>
      </Modal>

      {/* Global Quick Add Action Sheet */}
      {quickAddOpen && (
        <Modal
          isOpen={quickAddOpen}
          onClose={() => setQuickAddOpen(false)}
          title="What would you like to add?"
          maxWidth="md"
        >
          <div className="space-y-3">
            <p className="text-xs text-slate-500">Choose a record to add.</p>
            <div className="grid grid-cols-2 gap-2.5">
              {quickActions.map((action) => (
                <button
                  key={action.tab}
                  onClick={() => requestCreate(action.tab)}
                  className="min-h-16 bg-white hover:bg-slate-50 border border-slate-200/90 hover:border-indigo-300 flex items-center gap-2.5 p-3 rounded-xl text-left text-xs font-semibold text-slate-800 transition-all shadow-xs cursor-pointer"
                >
                  <span className={`p-2 rounded-lg border ${action.color}`}>
                    <action.icon className="w-4 h-4" />
                  </span>
                  <span>{action.label}</span>
                </button>
              ))}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

export default App;
