import React, { useEffect, useState } from 'react';
import {
  X,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  MapPin,
  Film,
  Receipt,
  Users,
  Calculator,
  ShieldCheck,
  Cpu,
  TrendingUp,
  DollarSign,
  CreditCard
} from 'lucide-react';
import { Button } from './ui/Button.js';
import { Badge } from './ui/Badge.js';

interface ProductTourModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToTab?: (tab: string) => void;
}

export const ProductTourModal: React.FC<ProductTourModalProps> = ({
  isOpen,
  onClose,
  onNavigateToTab
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [activeView, setActiveView] = useState<'tour' | 'formulas'>('tour');

  useEffect(() => {
    if (isOpen) {
      setCurrentStep(0);
      setActiveView('tour');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const tourSteps = [
    {
      badge: 'Start here',
      title: 'Run a shoot from booking to payment',
      subtitle: 'A simple workspace for your clients, shoots, costs, and invoices.',
      icon: Sparkles,
      iconColor: 'bg-indigo-50 text-indigo-600 border-indigo-200',
      description:
        'Start by adding a client, then book a shoot, record its costs, send an invoice, and record payments. Your dashboard brings the important numbers together.',
      highlights: [
        { title: '1. Add a client', desc: 'Save the client once so shoots, invoices, and payments stay connected.' },
        { title: '2. Track the job', desc: 'Add the shoot, crew, equipment, travel, and other costs.' },
        { title: '3. Bill and collect', desc: 'Create an invoice, then record each payment as it arrives.' }
      ],
      quickActionLabel: 'Explore Dashboard',
      quickActionTab: 'dashboard'
    },
    {
      badge: 'Step 1: Shoots & Projects',
      title: 'Book, schedule, and staff a shoot',
      subtitle: 'Keep the client, date, location, and agreed fee in one project.',
      icon: Film,
      iconColor: 'bg-sky-50 text-sky-600 border-sky-200',
      description:
        'Create a project for each booking. Add its client, shoot date, call time, location, and agreed fee. Assign crew and equipment when you know what the job needs.',
      highlights: [
        { title: 'Crew costs', desc: 'Add the agreed rate for each assigned pilot, spotter, or editor.' },
        { title: 'Gear list', desc: 'Keep track of which drone and equipment are planned for a shoot.' },
        { title: 'Shoot status', desc: 'See which jobs are planned, underway, or completed.' },
      ],
      quickActionLabel: 'View Shoots',
      quickActionTab: 'projects'
    },
    {
      badge: 'Step 2: Travel and costs',
      title: 'Log a trip and estimate fuel cost',
      subtitle: 'Use distance, vehicle mileage, and fuel price to get an estimate.',
      icon: MapPin,
      iconColor: 'bg-amber-50 text-amber-600 border-amber-200',
      description:
        'Log each trip against a client or shoot. For petrol or diesel, choose a vehicle and enter the distance; the app estimates fuel cost using vehicle mileage and price per litre. Adjust the estimate to match what you actually spent.',
      highlights: [
        { title: 'Fuel estimate', desc: 'Distance divided by km per litre, multiplied by price per litre.' },
        { title: 'Who covers it?', desc: 'Mark a cost client-billable when you plan to charge it; otherwise mark it as a business expense.' },
        { title: 'Other trip costs', desc: 'Add tolls, lodging, and other travel costs as separate records.' },
      ],
      quickActionLabel: 'Open Travel Log',
      quickActionTab: 'travel'
    },
    {
      badge: 'Step 3: Invoices and payments',
      title: 'Make an invoice and track payments',
      subtitle: 'Show the client what they are paying for and what is still due.',
      icon: Receipt,
      iconColor: 'bg-emerald-50 text-emerald-600 border-emerald-200',
      description:
        'Create an itemized invoice and optionally add unbilled client-billable travel costs. Record full or partial payments to keep the remaining balance up to date.',
      highlights: [
        { title: 'Travel on invoice', desc: 'Choose unbilled client-billable travel costs to add as invoice lines.' },
        { title: 'Balance due', desc: 'The amount due falls as payments are recorded against the invoice.' },
        { title: 'Share a PDF', desc: 'Download an invoice PDF with your saved business details and payment terms.' },
      ],
      quickActionLabel: 'View Invoices',
      quickActionTab: 'invoices'
    },
    {
      badge: 'Step 4: Client records',
      title: 'See each client’s work and payment history',
      subtitle: 'Every client has an independent ledger and performance dashboard.',
      icon: Users,
      iconColor: 'bg-purple-50 text-purple-600 border-purple-200',
      description:
        'Open a client record to see its shoots, quotations, invoices, payments, and related costs together. Use the profile to follow up on balances and review past work.',
      highlights: [
        { title: 'Client summary', desc: 'Review billed, received, and outstanding amounts for a client.' },
        { title: 'Follow up', desc: 'Find invoices that still have a balance waiting for payment.' },
        { title: 'Currency records', desc: 'Foreign currency totals use the exchange rate saved with each transaction.' },
      ],
      quickActionLabel: 'Explore Clients',
      quickActionTab: 'clients'
    },
    {
      badge: 'Step 5: Understand your numbers',
      title: 'Understand profit, expenses, and cash',
      subtitle: 'These numbers answer different questions, so they will not always match.',
      icon: Calculator,
      iconColor: 'bg-rose-50 text-rose-600 border-rose-200',
      description:
        'Billed revenue is not the same as cash received. The app separates costs marked client-billable from costs your business absorbs. Open Calculations for worked examples.',
      highlights: [
        { title: 'Client-billable costs', desc: 'Excluded from profit costs when marked billable, even if not yet invoiced or collected.' },
        { title: 'Business costs', desc: 'Business expenses and assigned crew rates reduce the profit figure.' },
        { title: 'Cash is different', desc: 'Cash flow follows payment and expense dates, so it can differ from profit.' }
      ],
      quickActionLabel: 'Check Profit Reports',
      quickActionTab: 'reports'
    }
  ];

  const formulas = [
    { title: "Fuel cost estimate", icon: MapPin, color: "text-amber-700 bg-amber-50 border-amber-200", formula: "Fuel cost = distance / vehicle km per litre x price per litre", example: "100 km / 20 km per litre x INR 105 = INR 525.", rule: "This is an estimate for petrol or diesel. Update the amount to match the actual expense." },
    { title: "Invoice total", icon: Receipt, color: "text-emerald-700 bg-emerald-50 border-emerald-200", formula: "Invoice total = max(0, subtotal + tax - discount)", example: "INR 50,000 + INR 9,000 tax - INR 2,000 discount = INR 57,000.", rule: "Subtotal is the sum of quantity x unit price for every line item. Tax and discount use the values entered on the invoice." },
    { title: "Remaining balance", icon: Receipt, color: "text-sky-700 bg-sky-50 border-sky-200", formula: "Invoice total - payments applied = balance due", example: "INR 50,000 invoice - INR 20,000 payment = INR 30,000 still due.", rule: "Each recorded payment updates the balance and payment status. A partial payment leaves a partial balance." },
    { title: "Client-billable or business cost?", icon: DollarSign, color: "text-indigo-700 bg-indigo-50 border-indigo-200", formula: "Client-billable = planned to charge the client; Business expense = your business absorbs the cost", example: "Mark INR 3,000 of trip fuel client-billable if you intend to add it to the invoice.", rule: "Billable costs are excluded from the profit cost total as soon as they are marked billable, even if they have not yet been invoiced or reimbursed." },
    { title: "Dashboard net profit", icon: TrendingUp, color: "text-rose-700 bg-rose-50 border-rose-200", formula: "Active invoiced revenue - non-billable expenses - assigned crew rates = net profit", example: "INR 75,000 invoiced - INR 4,000 business costs - INR 6,000 crew rates = INR 65,000.", rule: "Revenue is based on invoices, not payments received. Crew costs use the agreed rates assigned to projects." },
    { title: "Cash flow margin", icon: CreditCard, color: "text-teal-700 bg-teal-50 border-teal-200", formula: "Payments received - all recorded expenses = cash flow margin", example: "INR 40,000 received - INR 10,000 logged expenses = INR 30,000.", rule: "This includes client-billable expenses and reflects cash timing, so it can differ from net profit." },
    { title: "Foreign currency totals", icon: DollarSign, color: "text-purple-700 bg-purple-50 border-purple-200", formula: "Transaction amount x saved exchange rate = base currency amount", example: "USD 100 x INR 86.50 per USD = INR 8,650.", rule: "The exchange rate saved on the transaction is used for reporting, preserving the rate used at the time." },
  ];

  const step = tourSteps[currentStep];

  const handleFinish = () => {
    localStorage.setItem('fpv_tour_v2_completed', 'true');
    onClose();
  };

  const handleActionClick = (tab: string) => {
    localStorage.setItem('fpv_tour_v2_completed', 'true');
    onClose();
    if (onNavigateToTab) onNavigateToTab(tab);
  };

  return (
    <div className="mobile-modal-shell fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-5 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
        onClick={handleFinish}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-3xl bg-white border border-slate-200 rounded-t-2xl sm:rounded-2xl shadow-2xl z-10 max-h-[95vh] max-h-[95dvh] flex flex-col overflow-hidden animate-fade-in-up">
        {/* Header */}
        <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-200 flex items-center justify-between gap-2 shrink-0 bg-slate-50/70">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-xs">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 leading-tight">
                FPV Business Manager Guide
              </h2>
              <p className="text-xs text-slate-500">A quick tour of shoots, invoices, and your business numbers</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Toggle between Tour and Formulas */}
            <div className="hidden sm:inline-flex bg-slate-200/70 p-0.5 rounded-lg text-xs">
              <button
                onClick={() => setActiveView('tour')}
                className={`px-3 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  activeView === 'tour'
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Feature Tour ({currentStep + 1}/{tourSteps.length})
              </button>
              <button
                onClick={() => setActiveView('formulas')}
                className={`px-3 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  activeView === 'formulas'
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                How numbers are calculated
              </button>
            </div>

            <button
              onClick={handleFinish}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body Content */}
        <div className="sm:hidden px-4 pt-3">
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1 text-xs">
            <button
              type="button"
              aria-pressed={activeView === 'tour'}
              onClick={() => setActiveView('tour')}
              className={`rounded-md px-3 py-2 font-semibold ${activeView === 'tour' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'}`}
            >
              Tour ({currentStep + 1}/{tourSteps.length})
            </button>
            <button
              type="button"
              aria-pressed={activeView === 'formulas'}
              onClick={() => setActiveView('formulas')}
              className={`rounded-md px-3 py-2 font-semibold ${activeView === 'formulas' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'}`}
            >
              Calculations
            </button>
          </div>
        </div>
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 custom-scrollbar text-slate-700 space-y-5 sm:space-y-6 overscroll-contain">
          {activeView === 'tour' ? (
            <div>
              {/* Step indicator */}
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-100">
                  {step.badge}
                </span>
                <span className="text-xs font-medium text-slate-400">
                  Step {currentStep + 1} of {tourSteps.length}
                </span>
              </div>

              {/* Step Header */}
              <div className="flex items-start gap-4 mb-4">
                <div className={`p-3 rounded-xl border shrink-0 ${step.iconColor}`}>
                  <step.icon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900 tracking-tight leading-snug">
                    {step.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">{step.subtitle}</p>
                </div>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed mb-5 bg-slate-50 p-3.5 rounded-xl border border-slate-200/70">
                {step.description}
              </p>

              {/* Highlights cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
                {step.highlights.map((h, i) => (
                  <div
                    key={i}
                    className="p-3.5 rounded-xl border border-slate-200 bg-white shadow-xs space-y-1"
                  >
                    <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{h.title}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-normal">{h.desc}</p>
                  </div>
                ))}
              </div>

              {/* Quick Jump Link */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-indigo-50/60 border border-indigo-100">
                <span className="text-xs text-indigo-900 font-medium">
                  Want to try this feature right now?
                </span>
                <button
                  onClick={() => handleActionClick(step.quickActionTab)}
                  className="text-xs font-bold text-indigo-700 hover:text-indigo-900 flex items-center gap-1 cursor-pointer"
                >
                  <span>{step.quickActionLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            /* Formulas View */
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <h4 className="text-sm font-bold text-slate-900 mb-1 flex items-center gap-2">
                  <Calculator className="w-4 h-4 text-indigo-600" />
                  How the app works out your numbers
                </h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  These sample figures explain the formulas only. Dashboard totals and reports use records saved in your workspace.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {formulas.map((f, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-xl border border-slate-200 bg-white shadow-xs space-y-2"
                  >
                    <div className="flex items-center gap-2">
                      <span className={`p-1.5 rounded-lg border text-xs font-bold ${f.color}`}>
                        <f.icon className="w-3.5 h-3.5" />
                      </span>
                      <span className="text-sm font-bold text-slate-900">{f.title}</span>
                    </div>

                    <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 font-mono text-xs text-indigo-700 font-semibold">
                      {f.formula}
                    </div>

                    <p className="text-xs text-slate-600 bg-amber-50/50 border border-amber-100 p-2.5 rounded-lg">
                      <span className="font-semibold text-amber-900">Example: </span>
                      {f.example}
                    </p>

                    <p className="text-[11px] text-slate-500 italic">
                      Rule: {f.rule}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="px-4 sm:px-6 py-3 sm:py-4 border-t border-slate-200 flex items-center justify-between gap-2 shrink-0 bg-slate-50/70">
          {activeView === 'tour' ? (
            <>
              <button
                onClick={handleFinish}
                className="text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                Skip Tour
              </button>

              <div className="flex items-center gap-1.5">
                {tourSteps.map((_, i) => (
                  <button
                    type="button"
                    key={i}
                    onClick={() => setCurrentStep(i)}
                    aria-label={`Go to step ${i + 1}: ${tourSteps[i].badge}`}
                    aria-current={currentStep === i ? 'step' : undefined}
                    className={`w-2 h-2 rounded-full cursor-pointer transition-all ${
                      currentStep === i ? 'w-5 bg-indigo-600' : 'bg-slate-300 hover:bg-slate-400'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-2">
                {currentStep > 0 && (
                  <Button
                    onClick={() => setCurrentStep((prev) => prev - 1)}
                    variant="secondary"
                    size="sm"
                    icon={ArrowLeft}
                  >
                    Back
                  </Button>
                )}

                {currentStep < tourSteps.length - 1 ? (
                  <Button
                    onClick={() => setCurrentStep((prev) => prev + 1)}
                    variant="primary"
                    size="sm"
                  >
                    <span>Next Step</span>
                    <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </Button>
                ) : (
                  <Button onClick={handleFinish} variant="primary" size="sm">
                    <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                    <span>Got It! Start Using</span>
                  </Button>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-between w-full">
              <button
                onClick={() => setActiveView('tour')}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Feature Tour
              </button>
              <Button onClick={handleFinish} variant="primary" size="sm">
                Close Guide
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
