import React, { useState, useEffect, useRef } from 'react';
import { ModuleLoading } from '../components/ui/ModuleLoading.js';
import {
  TrendingDown,
  Plus,
  Search,
  Wrench,
  Battery,
  Camera,
  Layers,
  Calendar,
  DollarSign,
  Pencil,
  Trash2
} from 'lucide-react';
import { Expense, Project, CreateContext } from '../types.js';
import { api, formatCurrency, formatDate, getBaseCurrency, getLocalDateInputValue } from '../services/api.js';
import { notify } from '../services/notifications.js';
import { Modal } from '../components/Modal.js';
import { StatCard } from '../components/StatCard.js';
import {
  Button,
  Field,
  Input,
  Select,
  Textarea,
  SearchInput,
  Badge,
  Table,
  THead,
  TBody,
  Tr,
  Th,
  Td,
  PageHeader,
  EmptyState
} from '../components/ui/index.js';

export const BusinessExpensesPage: React.FC<{ createRequest?: number; createContext?: CreateContext }> = ({ createRequest = 0, createContext }) => {
  const lastHandledCreateRequest = useRef(0);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingExpenseId, setEditingExpenseId] = useState<string | null>(null);

  const [formData, setFormData] = useState<any>({
    category: 'Miscellaneous',
    expense_type: 'General_Business',
    description: '',
    amount: 0,
    currency: getBaseCurrency(),
    exchange_rate: 1.0,
    expense_date: getLocalDateInputValue(),
    project_id: '',
    vendor_name: '',
    payment_method: 'Bank Transfer',
    billing_treatment: 'Business_Expense',
    notes: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [expRes, projRes] = await Promise.all([
        api.getExpenses(),
        api.getProjects()
      ]);
      // Filter non-travel expenses
      setExpenses(expRes.filter((e: any) => e.expense_type !== 'Travel'));
      setProjects(projRes);
    } catch (err) {
      console.error('Failed to load business expenses', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingExpenseId) {
        await api.updateExpense(editingExpenseId, formData);
      } else {
        await api.createExpense(formData);
      }
      setShowAddModal(false);
      setEditingExpenseId(null);
      notify(editingExpenseId ? 'Expense changes saved.' : 'Business expense saved.', 'success');
      await loadData();
    } catch (err) {
      console.error('Could not save expense', err);
    }
  };

  const openNewExpense = (context?: CreateContext) => {
    setEditingExpenseId(null);
    setFormData({
      category: 'Miscellaneous',
      expense_type: 'General_Business',
      description: '',
      amount: 0,
      currency: getBaseCurrency(),
      exchange_rate: 1.0,
      expense_date: getLocalDateInputValue(),
      project_id: context?.projectId || '',
      vendor_name: '',
      payment_method: 'Bank Transfer',
      billing_treatment: 'Business_Expense',
      notes: ''
    });
    setShowAddModal(true);
  };

  useEffect(() => {
    if (createRequest > 0 && !loading && createRequest !== lastHandledCreateRequest.current) {
      lastHandledCreateRequest.current = createRequest;
      openNewExpense(createContext);
    }
  }, [createRequest, createContext, loading]);

  const openEditExpense = (expense: Expense) => {
    setEditingExpenseId(expense.id);
    setFormData({
      ...expense,
      expense_date: String(expense.expense_date || '').slice(0, 10),
      amount: Number(expense.amount) || 0,
      currency: expense.currency || getBaseCurrency(),
      exchange_rate: Number(expense.exchange_rate) || 1,
      project_id: expense.project_id || ''
    });
    setShowAddModal(true);
  };

  const handleDeleteExpense = async (expense: Expense) => {
    if (expense.invoice_id || expense.invoice_allocation_status === 'Fully_Invoiced') {
      notify('This expense is linked to an invoice and cannot be deleted here.', 'error');
      return;
    }
    if (!window.confirm('Delete this expense? This action cannot be undone.')) return;
    try {
      await api.deleteExpense(expense.id);
      notify('Expense deleted.', 'success');
      await loadData();
    } catch (err) {
      console.error('Could not delete expense', err);
    }
  };

  const totalOverhead = expenses.reduce((t, e) => t + Number(e.base_amount), 0);
  const equipmentCapital = expenses.filter(e => e.expense_type === 'Equipment_Capital').reduce((t, e) => t + Number(e.base_amount), 0);
  const maintenanceCost = expenses.filter(e => e.category.includes('Repair')).reduce((t, e) => t + Number(e.base_amount), 0);

  const filteredExpenses = expenses.filter(e =>
    e.category.toLowerCase().includes(search.toLowerCase()) ||
    e.description.toLowerCase().includes(search.toLowerCase()) ||
    e.vendor_name?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <ModuleLoading label="business expenses" />;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <PageHeader
        title="Other expenses"
        subtitle="Save equipment, repair and other business costs."
        actions={
          <>
            <SearchInput
              value={search}
              onChange={(v) => setSearch(v)}
              placeholder="Search category, vendor, parts..."
              className="w-56 sm:w-64"
            />
            <Button icon={Plus} onClick={openNewExpense}>
              Add Business Expense
            </Button>
          </>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
        <StatCard
          label="Total Business Overhead"
          value={formatCurrency(totalOverhead)}
          subtitle="All non-travel operational costs"
          color="rose"
          icon={TrendingDown}
        />
        <StatCard
          label="Asset Purchases (Drones/Gear)"
          value={formatCurrency(equipmentCapital)}
          subtitle="Capital equipment & batteries"
          color="sky"
          icon={Battery}
        />
        <StatCard
          label="Repairs & Maintenance"
          value={formatCurrency(maintenanceCost)}
          subtitle="Motors, frames, cameras"
          color="amber"
          icon={Wrench}
        />
      </div>

      {/* Expenses Table */}
      {filteredExpenses.length === 0 ? (
        <EmptyState
          icon={TrendingDown}
          title="No expenses found"
          description="No business expenses match your search. Try a different category, vendor, or description."
        />
      ) : (
        <div className="bg-white border border-slate-200/90 rounded-xl shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <THead>
                <tr className="bg-slate-50">
                  <Th className="px-4">Date</Th>
                  <Th className="px-4">Category</Th>
                  <Th className="px-4">Description</Th>
                  <Th className="px-4">Vendor & Payment</Th>
                  <Th className="px-4">Type</Th>
                  <Th className="px-4 text-right">Amount</Th>
                  <Th className="px-4 text-right">Actions</Th>
                </tr>
              </THead>
              <TBody>
                {filteredExpenses.map(e => (
                  <Tr key={e.id}>
                    <Td className="px-4 text-slate-400 font-mono text-[11px]">{formatDate(e.expense_date)}</Td>
                    <Td className="px-4 font-bold text-slate-900">{e.category}</Td>
                    <Td className="px-4 text-slate-700 max-w-[220px] truncate">{e.description || '—'}</Td>
                    <Td className="px-4 text-slate-400">
                      <div>{e.vendor_name || 'Direct'}</div>
                      <div className="text-[10px] text-slate-500">{e.payment_method}</div>
                    </Td>
                    <Td className="px-4">
                      <Badge variant="neutral">{e.expense_type}</Badge>
                    </Td>
                    <Td className="px-4 text-right font-mono font-bold text-rose-400 text-sm">
                      {formatCurrency(e.amount, e.currency)}
                    </Td>
                    <Td className="px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          aria-label={`Edit ${e.category} expense`}
                          title="Edit expense"
                          onClick={() => openEditExpense(e)}
                          disabled={Boolean(e.invoice_id) || e.invoice_allocation_status === 'Fully_Invoiced'}
                          className="min-h-9 min-w-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-indigo-600 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${e.category} expense`}
                          title={e.invoice_id || e.invoice_allocation_status === 'Fully_Invoiced' ? 'An invoiced expense cannot be deleted' : 'Delete expense'}
                          onClick={() => void handleDeleteExpense(e)}
                          disabled={Boolean(e.invoice_id) || e.invoice_allocation_status === 'Fully_Invoiced'}
                          className="min-h-9 min-w-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </Td>
                  </Tr>
                ))}
              </TBody>
            </Table>
          </div>
        </div>
      )}

      {/* Add / Edit Expense Modal */}
      {showAddModal && (
        <Modal
          isOpen={showAddModal}
          onClose={() => setShowAddModal(false)}
          title={editingExpenseId ? 'Edit Business Expense' : 'Record Business / Overhead Expense'}
          maxWidth="2xl"
        >
          <form onSubmit={handleCreateExpense} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Expense Category *">
                <Select
                  value={formData.category}
                  onChange={e => {
                    const cat = e.target.value;
                    let type = 'General_Business';
                    if (['Equipment Purchase', 'Battery Purchase', 'Accessories'].includes(cat)) {
                      type = 'Equipment_Capital';
                    }
                    setFormData({ ...formData, category: cat, expense_type: type });
                  }}
                >
                  <option value="Battery Purchase">Battery Purchase (LiPo Packs)</option>
                  <option value="Drone Repair">Drone Repair / Frame Replacement</option>
                  <option value="Camera Repair">Camera Repair / Lens Replacement</option>
                  <option value="Equipment Purchase">Equipment Purchase</option>
                  <option value="Accessories">Props & Antenna Accessories</option>
                  <option value="Software Subscriptions">Software (Gyroflow/Premiere/Davinci)</option>
                  <option value="Internet">Internet / SIM Data</option>
                  <option value="Office Expenses">Office Expenses</option>
                  <option value="Marketing">Marketing & Advertising</option>
                  <option value="Salaries">Team Salaries / Freelancers</option>
                  <option value="Miscellaneous">Miscellaneous</option>
                </Select>
              </Field>

              <Field label="Date *">
                <Input
                  type="date"
                  required
                  value={formData.expense_date}
                  onChange={e => setFormData({ ...formData, expense_date: e.target.value })}
                />
              </Field>

              <Field label={`Amount (${formData.currency}) *`}>
                <Input
                  type="number"
                  step="0.01"
                  required
                  min="0.01"
                  value={formData.amount}
                  onChange={e => setFormData({ ...formData, amount: Number(e.target.value) })}
                  className="font-mono text-base font-bold"
                />
              </Field>

              <Field label="Vendor / Supplier">
                <Input
                  type="text"
                  placeholder="e.g. Robu.in, Amazon, DJI Store"
                  value={formData.vendor_name}
                  onChange={e => setFormData({ ...formData, vendor_name: e.target.value })}
                />
              </Field>

              <Field label="Link Project (Optional)">
                <Select
                  value={formData.project_id || ''}
                  onChange={e => setFormData({ ...formData, project_id: e.target.value })}
                >
                  <option value="">No project linked</option>
                  {projects.map(project => (
                    <option key={project.id} value={project.id}>{project.name}</option>
                  ))}
                </Select>
              </Field>
            </div>

            <Field label="Itemized Description">
              <Textarea
                rows={2}
                placeholder="Details of parts purchased or services paid..."
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
              />
            </Field>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
              <Button variant="ghost" type="button" onClick={() => setShowAddModal(false)}>
                Cancel
              </Button>
              <Button type="submit">
                {editingExpenseId ? 'Save Changes' : 'Save Expense'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
