import React, { useState, useEffect, useRef } from 'react';
import { ModuleLoading } from '../components/ui/ModuleLoading.js';
import {
  CreditCard,
  Plus,
  Search,
  Calendar,
  CheckCircle2,
  DollarSign,
  Receipt,
  ArrowUpRight
} from 'lucide-react';
import { Payment, Client, Invoice, CreateContext } from '../types.js';
import { api, formatCurrency, formatDate, getBaseCurrency, getExchangeRate, getLocalDateInputValue } from '../services/api.js';
import { notify } from '../services/notifications.js';
import { Modal } from '../components/Modal.js';
import { StatCard } from '../components/StatCard.js';
import {
  Button,
  Field,
  Input,
  Select,
  SearchInput,
  Table,
  THead,
  TBody,
  Tr,
  Th,
  Td,
  PageHeader,
  EmptyState
} from '../components/ui/index.js';

export const PaymentsPage: React.FC<{ createRequest?: number; createContext?: CreateContext }> = ({ createRequest = 0, createContext }) => {
  const lastHandledCreateRequest = useRef(0);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  const [formData, setFormData] = useState<any>({
    client_id: '',
    invoice_id: '',
    amount: 0,
    payment_date: getLocalDateInputValue(),
    payment_method: 'UPI',
    reference_number: '',
    currency: getBaseCurrency(),
    exchange_rate: 1.0,
    notes: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [payRes, clRes, invRes] = await Promise.all([
        api.getPayments(),
        api.getClients(),
        api.getInvoices()
      ]);
      setPayments(payRes);
      setClients(clRes);
      setInvoices(invRes);
    } catch (err) {
      console.error('Failed to load payments', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.client_id || Number(formData.amount) <= 0) {
      notify('Choose a client and enter a payment amount greater than zero.', 'error');
      return;
    }
    const allocatedInvoice = invoices.find(invoice => invoice.id === formData.invoice_id);
    if (allocatedInvoice && Number(formData.amount) > Number(allocatedInvoice.balance_due)) {
      notify('The payment cannot exceed the selected invoice balance.', 'error');
      return;
    }
    if (Number(formData.exchange_rate) <= 0) {
      notify('No exchange rate is configured for this currency. Update it in Settings first.', 'error');
      return;
    }
    try {
      await api.createPayment(formData);
      setShowAddModal(false);
      notify('Payment recorded.', 'success');
      loadData();
    } catch (err) {
      console.error('Could not record payment', err);
    }
  };

  const openNewPayment = (context?: CreateContext) => {
    const linkedInvoice = invoices.find((invoice) => invoice.id === context?.invoiceId);
    const client = clients.find((item) => item.id === (context?.clientId || linkedInvoice?.client_id));
    const currency = linkedInvoice?.currency || client?.preferred_currency || getBaseCurrency();
    setFormData({
      client_id: context?.clientId || linkedInvoice?.client_id || '',
      invoice_id: context?.invoiceId || '',
      amount: Number(linkedInvoice?.balance_due) || 0,
      payment_date: getLocalDateInputValue(), payment_method: 'UPI', reference_number: '', currency,
      exchange_rate: Number(linkedInvoice?.exchange_rate) || getExchangeRate(currency), notes: ''
    });
    setShowAddModal(true);
  };

  useEffect(() => {
    if (createRequest > 0 && !loading && createRequest !== lastHandledCreateRequest.current) {
      lastHandledCreateRequest.current = createRequest;
      openNewPayment(createContext);
    }
  }, [createRequest, createContext, loading]);

  const totalCollected = payments.reduce((t, p) => t + Number(p.base_amount), 0);
  const upiCollected = payments.filter(p => p.payment_method === 'UPI').reduce((t, p) => t + Number(p.base_amount), 0);
  const bankCollected = payments.filter(p => p.payment_method === 'Bank Transfer').reduce((t, p) => t + Number(p.base_amount), 0);
  const cashCollected = payments.filter(p => p.payment_method === 'Cash').reduce((t, p) => t + Number(p.base_amount), 0);

  const filteredPayments = payments.filter(p =>
    p.payment_number.toLowerCase().includes(search.toLowerCase()) ||
    p.client_name?.toLowerCase().includes(search.toLowerCase()) ||
    p.reference_number?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <ModuleLoading label="payments" />;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <PageHeader
        title="Payments"
        subtitle="Record full or partial payments from clients."
        actions={
          <>
            <SearchInput
              value={search}
              onChange={(v) => setSearch(v)}
              placeholder="Search receipt #, client, UTR..."
              className="w-56 sm:w-64"
            />
            <Button icon={Plus} onClick={openNewPayment}>
              Record Payment
            </Button>
          </>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard
          label="Total Cash Inflow"
          value={formatCurrency(totalCollected)}
          subtitle="All confirmed payments"
          color="emerald"
          icon={CreditCard}
        />
        <StatCard
          label="UPI Collections"
          value={formatCurrency(upiCollected)}
          subtitle="Google Pay / PhonePe"
          color="sky"
        />
        <StatCard
          label="Bank Transfers"
          value={formatCurrency(bankCollected)}
          subtitle="NEFT / RTGS / IMPS"
          color="slate"
        />
        <StatCard
          label="Cash Receipts"
          value={formatCurrency(cashCollected)}
          subtitle="Physical cash in hand"
          color="amber"
        />
      </div>

      {/* Payments Table */}
      {filteredPayments.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No payments found"
          description="No payment receipts match your search. Try a different receipt number, client, or UTR reference."
        />
      ) : (
        <div className="bg-white border border-slate-200/90 rounded-xl shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <THead>
                <tr>
                  <Th className="px-4">Receipt #</Th>
                  <Th className="px-4">Payment Date</Th>
                  <Th className="px-4">Client</Th>
                  <Th className="px-4">Allocated Invoice</Th>
                  <Th className="px-4">Method & UTR</Th>
                  <Th className="px-4 text-right">Amount Received</Th>
                </tr>
              </THead>
              <TBody>
                {filteredPayments.map(p => (
                  <Tr key={p.id}>
                    <Td className="px-4 font-mono font-bold text-slate-900">{p.payment_number}</Td>
                    <Td className="px-4 text-slate-400 font-mono text-[11px]">{formatDate(p.payment_date)}</Td>
                    <Td className="px-4 font-bold text-slate-800">{p.client_name}</Td>
                    <Td className="px-4 font-mono text-slate-700">{p.invoice_number || 'Advance Token'}</Td>
                    <Td className="px-4">
                      <span className="font-semibold text-emerald-400">{p.payment_method}</span>
                      {p.reference_number && (
                        <div className="text-[10px] text-slate-400 font-mono">{p.reference_number}</div>
                      )}
                    </Td>
                    <Td className="px-4 text-right font-mono font-bold text-emerald-400 text-sm">
                      +{formatCurrency(p.amount, p.currency)}
                    </Td>
                  </Tr>
                ))}
              </TBody>
            </Table>
          </div>
        </div>
      )}

      {/* Record Payment Modal */}
      {showAddModal && (
        <Modal
          isOpen={showAddModal}
          onClose={() => setShowAddModal(false)}
          title="Record Client Payment Receipt"
          maxWidth="md"
        >
          <form onSubmit={handleCreatePayment} className="space-y-4 text-xs">
            <Field label="Select Client *">
              <Select
                required
                value={formData.client_id}
                onChange={e => {
                  const client = clients.find(item => item.id === e.target.value);
                  const currency = client?.preferred_currency || getBaseCurrency();
                  setFormData({ ...formData, client_id: e.target.value, invoice_id: '', amount: 0, currency, exchange_rate: getExchangeRate(currency) });
                }}
              >
                <option value="">-- Choose Client --</option>
                {clients.map(c => (
                  <option key={c.id} value={c.id}>{c.name} ({c.preferred_currency})</option>
                ))}
              </Select>
            </Field>

            <Field label="Allocate to Invoice (Optional)">
              <Select
                value={formData.invoice_id}
                onChange={e => {
                  const inv = invoices.find(i => i.id === e.target.value);
                  setFormData({
                    ...formData,
                    invoice_id: e.target.value,
                    amount: inv ? inv.balance_due : formData.amount,
                    currency: inv?.currency || formData.currency,
                    exchange_rate: inv?.exchange_rate || formData.exchange_rate
                  });
                }}
              >
                <option value="">-- Advance / Unallocated --</option>
                {invoices.filter(i => !formData.client_id || i.client_id === formData.client_id).map(i => (
                  <option key={i.id} value={i.id}>
                    {i.invoice_number} (Bal: {formatCurrency(i.balance_due, i.currency)})
                  </option>
                ))}
              </Select>
            </Field>

            <Field label={`Amount Received (${formData.currency}) *`}>
              <Input
                type="number"
                step="0.01"
                required
                min="0.01"
                max={formData.invoice_id ? invoices.find(invoice => invoice.id === formData.invoice_id)?.balance_due : undefined}
                value={formData.amount}
                onChange={e => setFormData({ ...formData, amount: Number(e.target.value) })}
                className="font-mono text-base font-bold"
              />
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Payment Date *">
                <Input
                  type="date"
                  required
                  value={formData.payment_date}
                  onChange={e => setFormData({ ...formData, payment_date: e.target.value })}
                />
              </Field>

              <Field label="Payment Mode">
                <Select
                  value={formData.payment_method}
                  onChange={e => setFormData({ ...formData, payment_method: e.target.value })}
                >
                  <option value="UPI">UPI</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Cash">Cash</option>
                  <option value="Card">Card</option>
                  <option value="Other">Other</option>
                </Select>
              </Field>
            </div>

            <Field label="Transaction / UTR Reference #">
              <Input
                type="text"
                placeholder="e.g. UPI/2026/998124"
                value={formData.reference_number}
                onChange={e => setFormData({ ...formData, reference_number: e.target.value })}
              />
            </Field>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
              <Button variant="ghost" type="button" onClick={() => setShowAddModal(false)}>
                Cancel
              </Button>
              <Button type="submit">
                Save Payment
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
