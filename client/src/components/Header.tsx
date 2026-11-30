import React from 'react';
import { Menu, Plus, Calendar, ShieldCheck, HelpCircle, LogOut } from 'lucide-react';
import { formatDate } from '../services/api.js';
import { Button } from './ui/Button.js';

interface HeaderProps {
  title: string;
  onOpenSidebar: () => void;
  onQuickAdd: () => void;
  onOpenTour: () => void;
  userName: string;
  userRole: string;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  onOpenSidebar,
  onQuickAdd,
  onOpenTour,
  userName,
  userRole,
  onLogout,
}) => {
  const now = new Date();
  const today = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');

  return (
    <header className="app-header h-14 lg:h-16 border-b border-slate-200 bg-white/95 backdrop-blur-md sticky top-0 z-30 px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2">
      <div className="flex items-center gap-2 min-w-0">
        <button
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
          className="h-10 w-10 shrink-0 flex items-center justify-center rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 lg:hidden cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight truncate max-w-[30vw] sm:max-w-none">{title}</h1>
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
        {/* Quick Tour & Calculations Guide Button */}
        <button
          onClick={onOpenTour}
          aria-label="Open tour and calculations guide"
          className="h-10 w-10 sm:w-auto shrink-0 flex items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/80 px-0 sm:px-3 text-indigo-700 hover:bg-indigo-100 text-xs font-semibold cursor-pointer transition-colors shadow-2xs"
          title="Learn how FPV Manager works and see calculation formulas"
        >
          <HelpCircle className="w-3.5 h-3.5 text-indigo-600" />
          <span className="hidden sm:inline">Tour & Guide</span>
        </button>

        <div className="hidden sm:flex items-center gap-2 text-xs text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
          <Calendar className="w-3.5 h-3.5 text-indigo-600" />
          <span className="font-medium">{formatDate(today)}</span>
        </div>

        <div className="hidden md:flex items-center gap-2 text-xs text-slate-700 bg-slate-50 border border-slate-200 pl-1.5 pr-3 py-1 rounded-full font-medium">
          <span className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center text-white text-[11px] font-bold">
            {userName.trim().charAt(0).toUpperCase() || 'U'}
          </span>
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            {userName} ({userRole})
          </span>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="h-10 w-10 shrink-0 flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
          aria-label="Sign out"
          title="Sign out"
        >
          <LogOut className="w-4 h-4" />
        </button>

        <Button onClick={onQuickAdd} icon={Plus} variant="primary" aria-label="Create a record" className="h-10 w-10 sm:h-auto sm:w-auto p-0 sm:px-3.5">
          <span className="hidden sm:inline">Quick Action</span>
        </Button>
      </div>
    </header>
  );
};
