import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  ArrowRight,
  Users,
  Film,
  MapPin,
  Receipt,
  HelpCircle,
  Sparkles,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { Button } from './ui/Button.js';

interface GettingStartedGuideProps {
  onNavigate: (tab: string) => void;
  onCreate: (tab: string) => void;
  hasClients: boolean;
  hasProjects: boolean;
  hasExpenses: boolean;
  hasInvoices: boolean;
}

export const GettingStartedGuide: React.FC<GettingStartedGuideProps> = ({
  onNavigate,
  onCreate,
  hasClients,
  hasProjects,
  hasExpenses,
  hasInvoices
}) => {
  const [collapsed, setCollapsed] = useState(false);

  const steps = [
    {
      id: 'client',
      stepNum: '1',
      title: 'Add a client',
      desc: 'Save the person or planner who booked the shoot.',
      done: hasClients,
      actionLabel: 'Add client',
      tab: 'clients',
      icon: Users,
      color: 'text-sky-600 bg-sky-50 border-sky-200'
    },
    {
      id: 'project',
      stepNum: '2',
      title: 'Book a shoot',
      desc: 'Add the client, date, location and agreed price.',
      done: hasProjects,
      actionLabel: 'Book shoot',
      tab: 'projects',
      icon: Film,
      color: 'text-indigo-600 bg-indigo-50 border-indigo-200'
    },
    {
      id: 'expense',
      stepNum: '3',
      title: 'Add travel costs',
      desc: 'Enter distance, vehicle mileage and fuel price for an estimate.',
      done: hasExpenses,
      actionLabel: 'Add travel',
      tab: 'travel',
      icon: MapPin,
      color: 'text-amber-600 bg-amber-50 border-amber-200'
    },
    {
      id: 'invoice',
      stepNum: '4',
      title: 'Send an invoice',
      desc: 'Create a bill for the shoot and record payments as they arrive.',
      done: hasInvoices,
      actionLabel: 'Create invoice',
      tab: 'invoices',
      icon: Receipt,
      color: 'text-emerald-600 bg-emerald-50 border-emerald-200'
    }
  ];

  const completedCount = steps.filter((s) => s.done).length;
  const isAllDone = completedCount === steps.length;

  if (isAllDone) return null;

  // Keep the setup guide focused on steps the user still needs to complete.
  return (
    <div className="bg-white border border-indigo-100 rounded-2xl p-4 sm:p-5 shadow-xs bg-gradient-to-br from-white via-indigo-50/20 to-indigo-50/40">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-xs">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 tracking-tight">
                Start with these 4 steps
              </h2>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
                {completedCount} of 4 done
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 leading-snug">
              Add clients and shoots, then keep track of travel, invoices and payments.
            </p>
          </div>
        </div>

        <button
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? 'Show setup guide' : 'Hide setup guide'}
          className="h-10 w-10 shrink-0 flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          title={collapsed ? 'Show guide' : 'Hide guide'}
        >
          {collapsed ? <ChevronDown className="w-5 h-5" /> : <ChevronUp className="w-5 h-5" />}
        </button>
      </div>

      {!collapsed && (
        <div className="mt-4 pt-4 border-t border-slate-100">
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
            {steps.map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.id}
                  className={`p-3.5 rounded-xl border transition-all flex flex-col justify-between ${
                    s.done
                      ? 'bg-emerald-50/40 border-emerald-200/80'
                      : 'bg-white border-slate-200 hover:border-indigo-300 shadow-2xs'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className={`p-1.5 rounded-lg border text-xs font-bold ${s.color}`}>
                        <Icon className="w-4 h-4" />
                      </span>
                      {s.done ? (
                        <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Done
                        </span>
                      ) : (
                        <span className="text-[11px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                          Step {s.stepNum}
                        </span>
                      )}
                    </div>

                    <h3 className="text-xs font-bold text-slate-900 leading-snug">
                      {s.title}
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                      {s.desc}
                    </p>
                  </div>

                  <div className="pt-3 mt-2 border-t border-slate-100/80">
                    <button
                      onClick={() => s.done ? onNavigate(s.tab) : onCreate(s.tab)}
                      className={`w-full py-1.5 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                        s.done
                          ? 'text-slate-600 hover:text-slate-900 bg-slate-100/80 hover:bg-slate-200/70'
                          : 'text-white bg-indigo-600 hover:bg-indigo-700 shadow-2xs'
                      }`}
                    >
                      <span>{s.done ? 'View Records' : s.actionLabel}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Plain English Cheat Sheet */}
          <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-slate-700 font-medium">
              <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-[11px]">
                ?
              </span>
              <span>
                <strong>Fuel estimate:</strong> distance ÷ km per litre × fuel price. Enter the trip details and update the amount if needed.
              </span>
            </div>
            <button
              onClick={() => onCreate('travel')}
              className="font-bold text-indigo-700 hover:text-indigo-900 underline shrink-0 cursor-pointer"
            >
              Add travel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
