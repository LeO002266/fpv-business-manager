import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  CreditCard,
  AlertCircle,
  Receipt,
  MapPin,
  Users,
  Film,
  Plus,
  ArrowRight,
  Clock,
  CheckCircle2,
  Calendar
} from 'lucide-react';
import { StatCard } from '../components/StatCard.js';
import { FilterChips } from '../components/ui/FilterChips.js';
import { Badge } from '../components/ui/Badge.js';
import { Button } from '../components/ui/Button.js';
import { Table, THead, TBody, Tr, Th, Td } from '../components/ui/Table.js';
import { api, formatCurrency, formatDate } from '../services/api.js';
import { RevenueAreaChart } from '../components/charts/RevenueAreaChart.js';
import { DonutChart, DonutLegend, DonutSlice } from '../components/charts/DonutChart.js';
import { DONUT_PALETTE } from '../components/charts/chartTheme.js';
import { GettingStartedGuide } from '../components/GettingStartedGuide.js';

export const DashboardPage: React.FC<{ onNavigate: (page: string) => void }> = ({ onNavigate }) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [timeFilter, setTimeFilter] = useState('all');
  const [invoices, setInvoices] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    loadDashboard();
  }, [timeFilter]);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setLoadError('');
      let start: string | undefined;
      let end: string | undefined;
      const today = new Date();
      const todayKey = [today.getFullYear(), String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0')].join('-');

      if (timeFilter === 'today') {
        start = todayKey;
        end = start;
      } else if (timeFilter === 'month') {
        start = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-01`;
        end = todayKey;
      } else if (timeFilter === 'year') {
        start = `${today.getFullYear()}-01-01`;
        end = todayKey;
      }

      const [dashRes, invRes, projRes, expRes] = await Promise.all([
        api.getDashboardReports(start, end),
        api.getInvoices(),
        api.getProjects(),
        api.getExpenses(),
      ]);

      setData(dashRes);
      setInvoices(invRes || []);
      setProjects(projRes || []);
      setExpenses(expRes || []);
    } catch (err) {
      console.error('Failed to load dashboard', err);
      setLoadError('We couldn’t refresh your dashboard. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-sm text-slate-500 font-medium">Loading real-time financial metrics...</span>
        </div>
      </div>
    );
  }

  const {
    financials = {},
    counts = {},
    monthlyStats = [],
    categoryBreakdown = [],
  } = data || {};

  // Pending / unpaid invoices requiring follow-up
  const todayKey = (() => {
    const today = new Date();
    return [today.getFullYear(), String(today.getMonth() + 1).padStart(2, '0'), String(today.getDate()).padStart(2, '0')].join('-');
  })();
  const pendingInvoices = invoices
    .filter((inv) => inv.status !== 'Paid' && inv.status !== 'Cancelled' && Number(inv.balance_due ?? inv.total_amount) > 0)
    .sort((a, b) => {
      const aDue = a.due_date || '9999-12-31';
      const bDue = b.due_date || '9999-12-31';
      const aOverdue = aDue < todayKey;
      const bOverdue = bDue < todayKey;
      if (aOverdue !== bOverdue) return aOverdue ? -1 : 1;
      return aDue.localeCompare(bDue);
    });
  const visiblePendingInvoices = pendingInvoices.slice(0, 5);
  const overdueInvoices = pendingInvoices.filter((invoice) => invoice.due_date && invoice.due_date < todayKey);
  const overdueBalance = overdueInvoices.reduce(
    (total, invoice) => total + Number(invoice.balance_due ?? invoice.total_amount ?? 0),
    0,
  );

  // Upcoming / active shoots
  const upcomingShoots = projects
    .filter((p) => p.status !== 'Completed' && p.status !== 'Cancelled')
    .sort((a, b) => (a.shoot_date || '9999-12-31').localeCompare(b.shoot_date || '9999-12-31'))
    .slice(0, 5);

  // Expense breakdown donut slices
  const rawCatSlices = (categoryBreakdown || []).map((c: any, i: number) => ({
    name: c.category,
    value: Number(c.total) || 0,
    color: DONUT_PALETTE[i % DONUT_PALETTE.length],
  }));
  const topCats = rawCatSlices.slice(0, 4);
  let otherCatValue = 0;
  rawCatSlices.slice(4).forEach((s: any) => { otherCatValue += s.value; });
  const expenseSlices: DonutSlice[] =
    otherCatValue > 0
      ? [...topCats, { name: 'Other', value: otherCatValue, color: '#94a3b8' }]
      : topCats;
  const totalSpend = expenseSlices.reduce((t, s) => t + s.value, 0);

  return (
    <div className="space-y-6">
      {loadError && (
        <div role="alert" className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          <span>{loadError}</span>
          <Button onClick={loadDashboard} size="sm" variant="secondary">Try again</Button>
        </div>
      )}
      {/* Welcome & Quick Action Bar */}
      <section aria-labelledby="dashboard-overview-title" className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 border border-slate-800 rounded-2xl p-5 sm:p-7 shadow-lg shadow-slate-900/10 flex flex-col md:flex-row md:items-center justify-between gap-5 sm:gap-6">
        <div className="relative z-10">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-indigo-200 bg-white/10 px-2.5 py-1 rounded-full border border-white/10">
              Business overview
            </span>
            <span className="text-xs text-slate-300">Your business workspace</span>
          </div>
          <h2 id="dashboard-overview-title" className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Your business, at a glance
          </h2>
          <p className="text-sm text-slate-300 mt-1.5 max-w-xl">
            Track cash flow, keep shoots on schedule, and stay ahead of client payments.
          </p>
        </div>
        <div className="relative z-10 flex w-full flex-col gap-3 md:w-auto md:items-end">
          <span className="text-xs font-medium text-slate-300">
            {new Intl.DateTimeFormat('en', { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date())}
          </span>

        {/* Primary Action Buttons */}
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:gap-2.5">
          <Button
            onClick={() => onNavigate('projects')}
            icon={Plus}
            variant="primary"
            size="md"
            className="col-span-2 sm:col-span-1"
          >
            New Shoot
          </Button>
          <Button
            onClick={() => onNavigate('travel')}
            icon={MapPin}
            variant="secondary"
            size="md"
          >
            Log Travel & Fuel
          </Button>
          <Button
            onClick={() => onNavigate('invoices')}
            icon={Receipt}
            variant="secondary"
            size="md"
          >
            New Invoice
          </Button>
        </div>
      </div>
      </section>

      {overdueInvoices.length > 0 && (
        <section aria-label="Overdue invoice alert" className="flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-rose-100 text-rose-700">
              <AlertCircle className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-rose-900">
                {overdueInvoices.length} overdue {overdueInvoices.length === 1 ? 'invoice' : 'invoices'} need attention
              </p>
              <p className="mt-0.5 text-xs text-rose-800">
                {formatCurrency(overdueBalance)} outstanding past the due date.
              </p>
            </div>
          </div>
          <Button onClick={() => onNavigate('invoices')} size="sm" variant="secondary" className="border-rose-200 text-rose-800 hover:bg-rose-100">
            Review overdue invoices
          </Button>
        </section>
      )}

      {/* 4-Step Getting Started Guide for New & Non-Tech Users */}
      <GettingStartedGuide
        onNavigate={onNavigate}
        hasClients={(counts.total_clients || 0) > 0}
        hasProjects={(counts.total_projects || 0) > 0}
        hasExpenses={(financials.totalExpenses || 0) > 0}
        hasInvoices={(financials.totalRevenue || 0) > 0}
      />

      {/* 4 Big High-Impact Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          label="Total Money Collected"
          value={formatCurrency(financials.totalReceived || 0)}
          subtitle="Cash received in bank / UPI"
          color="emerald"
          icon={CreditCard}
          badge={`${counts.active_clients || 0} Clients`}
        />
        <StatCard
          label="Pending Due (Receivables)"
          value={formatCurrency(financials.pendingReceivables || 0)}
          subtitle={`${counts.unpaid_invoices || 0} unpaid invoices waiting`}
          color="amber"
          icon={AlertCircle}
          badge="Awaiting Payment"
        />
        <StatCard
          label="Net Business Profit"
          value={formatCurrency(financials.netProfit || 0)}
          subtitle="Invoices less business costs and crew rates"
          color="indigo"
          icon={TrendingUp}
          badge="After All Costs"
        />
        <StatCard
          label="Active Shoots"
          value={counts.ongoing_projects || 0}
          subtitle="Confirmed bookings to fly"
          color="sky"
          icon={Film}
          badge="In Pipeline"
        />
      </div>

      {/* Two Column Action Section: Pending Invoices & Upcoming Shoots */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Invoices / Who Owes Money */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-5 shadow-xs flex flex-col">
          <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-500" />
                Pending Client Payments
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Invoices with outstanding balances</p>
            </div>
            <button
              onClick={() => onNavigate('invoices')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {pendingInvoices.length === 0 ? (
            <div className="py-10 text-center flex flex-col items-center justify-center my-auto">
              <CheckCircle2 className="w-10 h-10 text-emerald-500 mb-2 stroke-[1.5]" />
              <p className="text-sm font-semibold text-slate-800">All invoices are settled!</p>
              <p className="text-xs text-slate-500 mt-1">No outstanding balances currently due.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 -mx-5 px-5 flex-1">
              {visiblePendingInvoices.map((inv) => (
                <div
                  key={inv.id}
                  className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50/80 -mx-3 px-3 rounded-lg transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-slate-900 truncate">
                        {inv.client_name || 'Client'}
                      </span>
                      <Badge variant={inv.status === 'Partially Paid' ? 'warning' : 'danger'}>
                        {inv.status}
                      </Badge>
                    </div>
                    <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                      <span>{inv.invoice_number}</span>
                      <span>•</span>
                      <span>Due: {inv.due_date ? formatDate(inv.due_date) : 'On Receipt'}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-bold text-slate-900">
                      {formatCurrency(inv.balance_due ?? inv.total_amount)}
                    </div>
                    <button
                      onClick={() => onNavigate('payments')}
                      className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 underline mt-0.5 cursor-pointer block ml-auto"
                    >
                      Record Payment
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Shoots & Schedule */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-5 shadow-xs flex flex-col">
          <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
                <Film className="w-4 h-4 text-indigo-600" />
                Upcoming Shoots & Schedule
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Confirmed and ongoing bookings</p>
            </div>
            <button
              onClick={() => onNavigate('projects')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
            >
              View all <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {upcomingShoots.length === 0 ? (
            <div className="py-10 text-center flex flex-col items-center justify-center my-auto">
              <Calendar className="w-10 h-10 text-slate-300 mb-2 stroke-[1.5]" />
              <p className="text-sm font-semibold text-slate-800">No active shoots scheduled</p>
              <p className="text-xs text-slate-500 mt-1">Click "New Shoot" to schedule a booking.</p>
              <Button
                onClick={() => onNavigate('projects')}
                size="sm"
                variant="secondary"
                className="mt-4"
              >
                + Schedule Booking
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 -mx-5 px-5 flex-1">
              {upcomingShoots.map((proj) => (
                <div
                  key={proj.id}
                  className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50/80 -mx-3 px-3 rounded-lg transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-slate-900 truncate">
                        {proj.name}
                      </span>
                      <Badge variant={proj.status === 'In Progress' ? 'info' : 'success'}>
                        {proj.status}
                      </Badge>
                    </div>
                    <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                      <span>{proj.client_name || 'Client'}</span>
                      <span>•</span>
                      <span>{proj.location || proj.city || 'Location'}</span>
                      <span>•</span>
                      <span className="font-medium text-slate-700">{formatDate(proj.shoot_date)}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-bold text-slate-900">
                      {formatCurrency(proj.agreed_amount || proj.quoted_amount || 0)}
                    </div>
                    <span className="text-[11px] text-slate-500">Agreed Value</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Analytics: Monthly Trend & Expense Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Revenue vs Expense Line Chart */}
        <div className="min-w-0 bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-xs lg:col-span-2">
          <div className="mb-4 grid min-w-0 gap-4 border-b border-slate-100 pb-4 xl:grid-cols-[minmax(0,1fr)_22rem] xl:items-start">
            <div className="min-w-0">
              <h2 className="text-base font-bold text-slate-900 tracking-tight">
                {monthlyStats.length === 1 ? 'Monthly Revenue Snapshot' : 'Revenue vs. Expense Trajectory'}
              </h2>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-500">
                {monthlyStats.length === 1 ? 'Recorded month at a glance: invoice revenue, business costs, and crew rates' : 'Monthly invoices compared with operating costs and crew rates'}
              </p>
            </div>
            <div className="min-w-0">
              <p className="mb-1.5 px-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 xl:text-right">
                Show period
              </p>
              <FilterChips
                wrap
                ariaLabel="Filter revenue chart by time period"
                className="w-full"
                options={[
                  { id: 'today', label: 'Today' },
                  { id: 'month', label: 'This Month' },
                  { id: 'year', label: 'This Year' },
                  { id: 'all', label: 'All Time' },
                ]}
                value={timeFilter}
                onChange={setTimeFilter}
              />
            </div>
          </div>
          <div className="min-w-0 overflow-hidden">
            <RevenueAreaChart data={monthlyStats} />
          </div>
          {loading && data && <p className="mt-2 text-xs text-slate-400" aria-live="polite">Updating figures…</p>}
        </div>

        {/* Expense Category Donut */}
        <div className="min-w-0 h-full bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-2 pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-slate-900 tracking-tight">Cost Breakdown</h2>
              <p className="text-xs text-slate-500">Where your spend goes</p>
            </div>
            <span className="text-xs font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
              {formatCurrency(financials.totalExpenses || 0)}
            </span>
          </div>

          <DonutChart
            data={expenseSlices}
            centerValue={formatCurrency(totalSpend)}
            centerLabel="Expenses"
            height={210}
          />
          <DonutLegend slices={expenseSlices} total={totalSpend} />

          <div className="pt-4 mt-auto border-t border-slate-100">
            <button
              onClick={() => onNavigate('travel')}
              className="w-full text-xs text-center text-indigo-600 hover:text-indigo-800 font-semibold py-2 rounded-lg bg-indigo-50 hover:bg-indigo-100 transition-colors cursor-pointer"
            >
              Open Travel & Fuel Log →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
