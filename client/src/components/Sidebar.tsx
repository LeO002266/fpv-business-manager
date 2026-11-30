import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Film,
  Receipt,
  FileSpreadsheet,
  CreditCard,
  MapPin,
  TrendingDown,
  Wallet,
  Users,
  BarChart3,
  Cpu,
  UserCheck,
  Bell,
  Settings,
  X,
  ChevronDown,
  Camera,
  Moon,
  Sun,
  Download
} from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  isAppInstalled: boolean;
  onInstallApp: () => void;
}

export interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

const navGroups: NavGroup[] = [
  {
    label: 'Your work',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'projects', label: 'Shoots', icon: Film },
      { id: 'clients', label: 'Clients', icon: Users },
    ],
  },
  {
    label: 'Getting paid',
    items: [
      { id: 'invoices', label: 'Invoices', icon: Receipt },
      { id: 'payments', label: 'Payments', icon: CreditCard },
      { id: 'quotations', label: 'Quotes', icon: FileSpreadsheet },
    ],
  },
  {
    label: 'Costs',
    items: [
      { id: 'travel', label: 'Travel & fuel', icon: MapPin },
      { id: 'expenses', label: 'Other expenses', icon: TrendingDown },
    ],
  },
];

const moreItems: NavItem[] = [
  { id: 'accounts', label: 'Cash flow', icon: Wallet },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'equipment', label: 'Drones & gear', icon: Cpu },
  { id: 'team', label: 'Crew', icon: UserCheck },
  { id: 'reminders', label: 'Reminders', icon: Bell },
  { id: 'settings', label: 'Business settings', icon: Settings },
];

export const navigationItems = [...navGroups.flatMap((g) => g.items), ...moreItems];

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  setCurrentTab,
  isOpen,
  setIsOpen,
  darkMode,
  onToggleDarkMode,
  isAppInstalled,
  onInstallApp,
}) => {
  const [moreOpen, setMoreOpen] = useState(false);
  const activeMore = moreItems.some((item) => item.id === currentTab);

  useEffect(() => {
    if (activeMore) setMoreOpen(true);
  }, [activeMore]);

  const renderItem = (item: NavItem) => {
    const Icon = item.icon;
    const active = currentTab === item.id;
    return (
      <button
        key={item.id}
        onClick={() => {
          setCurrentTab(item.id);
          setIsOpen(false);
        }}
        className={`min-h-11 w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer text-left ${
          active
            ? 'bg-indigo-50 text-indigo-700 font-semibold'
            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
        }`}
      >
        <span className="flex items-center gap-3">
          <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-indigo-600' : 'text-slate-400'}`} />
          <span>{item.label}</span>
        </span>
        {item.badge && (
          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-200 text-slate-700 font-semibold">
            {item.badge}
          </span>
        )}
      </button>
    );
  };
  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`mobile-sidebar fixed inset-y-0 left-0 z-50 w-72 max-w-[88vw] bg-white border-r border-slate-200 flex flex-col transition-transform duration-200 ease-in-out lg:static lg:w-64 lg:max-w-none lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 border-b border-slate-200 flex items-center justify-between px-6 bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-xs">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-base text-slate-900 tracking-tight block leading-tight">
                FPV Manager
              </span>
              <span className="text-[11px] text-slate-500 font-medium tracking-wide">
                Shoot business
              </span>
            </div>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            aria-label="Close navigation menu"
            className="h-10 w-10 flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-700 lg:hidden cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation List */}
        <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-6 custom-scrollbar">
          {navGroups.map((group) => (
            <div key={group.label}>
              <div className="px-3 mb-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                {group.label}
              </div>
              <div className="space-y-0.5">{group.items.map(renderItem)}</div>
            </div>
          ))}
          <div>
            <button
              type="button"
              aria-expanded={moreOpen || activeMore}
              onClick={() => setMoreOpen((open) => !open)}
              className="min-h-11 w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
            >
              <span>More</span>
              <ChevronDown className={`h-4 w-4 transition-transform ${moreOpen || activeMore ? 'rotate-180' : ''}`} />
            </button>
            {(moreOpen || activeMore) && <div className="mt-1 space-y-0.5">{moreItems.map(renderItem)}</div>}
          </div>
        </div>

        {/* Bottom App Controls */}
        <div className="p-3.5 border-t border-slate-200 bg-slate-50/50 space-y-2">
          {!isAppInstalled && (
            <button
              type="button"
              onClick={onInstallApp}
              className="w-full min-h-11 flex items-center gap-2.5 px-3 rounded-xl text-sm font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition-colors"
            >
              <Download className="h-4 w-4 text-indigo-600" />
              <span>Install on this device</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-pressed={darkMode}
            aria-label={`Switch to ${darkMode ? 'light' : 'dark'} mode`}
            className="w-full min-h-11 flex items-center gap-2.5 px-3 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
          >
            {darkMode ? <Sun className="h-4 w-4 text-amber-500" /> : <Moon className="h-4 w-4 text-indigo-600" />}
            <span>{darkMode ? 'Light mode' : 'Dark mode'}</span>
            <span className="ml-auto text-xs text-slate-500">{darkMode ? 'On' : 'Off'}</span>
          </button>

          <div className="flex items-center gap-3 p-2 rounded-lg bg-white border border-slate-200/80 shadow-xs">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xs">
              <Camera className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-slate-900 truncate">
                Your business
              </p>
              <p className="text-[11px] text-slate-500 truncate">
                Clients, shoots & money
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
