import React, { useState, useEffect, useRef } from 'react';
import { ModuleLoading } from '../components/ui/ModuleLoading.js';
import {
  Film,
  Plus,
  Search,
  Calendar,
  MapPin,
  Clock,
  DollarSign,
  Users,
  Cpu,
  Receipt,
  ArrowRight,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { Project, Client, TeamMember, Equipment, CreateContext } from '../types.js';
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
  PageHeader,
  Card,
  FilterChips,
  EmptyState
} from '../components/ui/index.js';

export const ProjectsPage: React.FC<{
  createRequest?: number;
  onCreate: (tab: string, context?: CreateContext) => void;
}> = ({ createRequest = 0, onCreate }) => {
  const lastHandledCreateRequest = useRef(0);
  const [projects, setProjects] = useState<Project[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedProject, setSelectedProject] = useState<any | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAssignMemberModal, setShowAssignMemberModal] = useState(false);
  const [memberFormData, setMemberFormData] = useState({
    team_member_id: '',
    role: 'FPV Pilot',
    pay_type: 'Per-Day',
    agreed_rate: 0,
    notes: ''
  });

  const [formData, setFormData] = useState<any>({
    client_id: '',
    name: '',
    category: 'Wedding Shoot',
    description: '',
    shoot_date: getLocalDateInputValue(),
    start_time: '06:00',
    end_time: '18:00',
    location: '',
    city: '',
    state: '',
    country: 'India',
    currency: getBaseCurrency(),
    quoted_amount: 0,
    agreed_amount: 0,
    advance_amount: 0,
    status: 'Confirmed',
    notes: ''
  });

  const openNewProject = () => {
    setFormData({
      client_id: '', name: '', category: 'Wedding Shoot', description: '',
      shoot_date: getLocalDateInputValue(), start_time: '06:00', end_time: '18:00',
      location: '', city: '', state: '', country: 'India', currency: getBaseCurrency(),
      quoted_amount: 0, agreed_amount: 0, advance_amount: 0, status: 'Confirmed', notes: ''
    });
    setShowAddModal(true);
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (createRequest > 0 && !loading && createRequest !== lastHandledCreateRequest.current) {
      lastHandledCreateRequest.current = createRequest;
      openNewProject();
    }
  }, [createRequest, loading]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [projRes, clRes, teamRes] = await Promise.all([
        api.getProjects(),
        api.getClients(),
        api.getTeam()
      ]);
      setProjects(projRes);
      setClients(clRes);
      setTeam(teamRes);
    } catch (err) {
      console.error('Failed to load projects', err);
    } finally {
      setLoading(false);
    }
  };

  const openProjectDetail = async (id: string) => {
    try {
      const detail = await api.getProjectDetail(id);
      setSelectedProject(detail);
    } catch (err) {
      console.error('Failed to load project details', err);
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.client_id) {
      notify('Select a client before creating a project.', 'error');
      return;
    }
    try {
      await api.createProject(formData);
      setShowAddModal(false);
      notify('Project created.', 'success');
      loadData();
    } catch (err) {
      console.error('Could not create project', err);
    }
  };

  const handleAssignMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject || !memberFormData.team_member_id) return;
    try {
      await api.assignProjectMember(selectedProject.project.id, memberFormData);
      setShowAssignMemberModal(false);
      notify('Crew member assigned.', 'success');
      openProjectDetail(selectedProject.project.id);
      loadData();
    } catch (err) {
      console.error('Could not assign team member', err);
    }
  };

  const filteredProjects = projects.filter(p => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.client_name?.toLowerCase().includes(search.toLowerCase()) ||
      p.location?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (loading) return <ModuleLoading label="projects" />;

  return (
    <div className="space-y-6">
      {/* Top Header & Filters */}
      <PageHeader
        title="Shoots"
        subtitle="Bookings, shoot dates, locations and agreed prices."
        actions={
          <>
            <SearchInput
              value={search}
              onChange={(v) => setSearch(v)}
              placeholder="Search shoots, client, location..."
              className="w-56 sm:w-64"
            />
            <Button icon={Plus} onClick={openNewProject}>
              New Shoot
            </Button>
          </>
        }
      />

      {/* Status Filter Chips */}
      <div className="overflow-x-auto pb-2 custom-scrollbar">
        <FilterChips
          options={['All', 'Confirmed', 'Scheduled', 'In Progress', 'Completed', 'Invoiced', 'Paid', 'Lead'].map(st => ({
            id: st,
            label: st
          }))}
          value={statusFilter}
          onChange={setStatusFilter}
        />
      </div>

      {/* Projects Grid */}
      {filteredProjects.length === 0 ? (
        <EmptyState
          icon={Film}
          title="No shoots found"
          description="No projects match your search or selected status. Adjust the filters or create a new shoot booking."
        />
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredProjects.map(proj => {
          const fin = proj.financials || {
            agreedAmount: proj.agreed_amount,
            invoicedAmount: 0,
            receivedAmount: 0,
            pendingAmount: 0,
            currency: proj.currency
          };

          return (
            <Card key={proj.id} hover className="p-5 flex flex-col justify-between">
              <div>
                {/* Header */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                      {proj.project_code || 'PRJ'}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 mt-1.5 leading-snug">{proj.name}</h3>
                    <p className="text-xs text-slate-400 font-medium">Client: <span className="text-slate-700">{proj.client_name}</span></p>
                  </div>
                  <Badge
                    variant={
                      proj.status === 'Completed'
                        ? 'success'
                        : proj.status === 'In Progress'
                        ? 'warning'
                        : 'info'
                    }
                  >
                    {proj.status}
                  </Badge>
                </div>

                {/* Shoot Schedule & Location */}
                <div className="mt-3 space-y-1.5 text-xs text-slate-400 pt-3 border-t border-slate-200">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    <span>{formatDate(proj.shoot_date)} {proj.start_time && `(${proj.start_time})`}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-500" />
                    <span className="truncate">{proj.location || `${proj.city}, ${proj.state}`}</span>
                  </div>
                </div>

                {/* Financial Summary */}
                <div className="grid grid-cols-3 gap-2 mt-4 p-3 bg-slate-50 rounded-xl border border-slate-200 text-center">
                  <div>
                    <div className="text-[10px] font-medium text-slate-400 uppercase">Agreed Fee</div>
                    <div className="text-xs font-bold text-slate-900 font-mono mt-0.5">
                      {formatCurrency(proj.agreed_amount, proj.currency)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-medium text-slate-400 uppercase">Invoiced</div>
                    <div className="text-xs font-bold text-sky-400 font-mono mt-0.5">
                      {formatCurrency(fin.invoicedAmount, fin.currency || proj.currency)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-medium text-slate-400 uppercase">Received</div>
                    <div className="text-xs font-bold text-emerald-400 font-mono mt-0.5">
                      {formatCurrency(fin.receivedAmount, fin.currency || proj.currency)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Bar */}
              <div className="mt-5 pt-3 border-t border-slate-200 flex items-center justify-between">
                <span className="text-[11px] text-slate-400">
                  Still due: <span className="text-amber-600 font-bold font-mono">{formatCurrency(fin.pendingAmount, fin.currency || proj.currency)}</span>
                </span>
                <button
                  onClick={() => openProjectDetail(proj.id)}
                  className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 px-3 py-1.5 rounded-xl transition-all"
                >
                  <span>Open shoot</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </Card>
          );
        })}
      </div>
      )}

      {/* Project Detail Dashboard Modal */}
      {selectedProject && (
        <Modal
          isOpen={!!selectedProject}
          onClose={() => setSelectedProject(null)}
          title={`Shoot: ${selectedProject.project.name}`}
          maxWidth="3xl"
        >
          <div className="space-y-6 text-xs">
            {/* KPI Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <StatCard
                label="Agreed Fee"
                value={formatCurrency(selectedProject.financials.agreedAmount, selectedProject.project.currency)}
                color="slate"
              />
              <StatCard
                label="Invoiced"
                value={formatCurrency(selectedProject.financials.invoicedAmount, selectedProject.financials.currency || selectedProject.project.currency)}
                color="sky"
              />
              <StatCard
                label="Cash Received"
                value={formatCurrency(selectedProject.financials.receivedAmount, selectedProject.financials.currency || selectedProject.project.currency)}
                color="emerald"
              />
              <StatCard
                label="Still due"
                value={formatCurrency(selectedProject.financials.pendingAmount, selectedProject.financials.currency || selectedProject.project.currency)}
                subtitle="Unpaid invoice balance"
                color="amber"
              />
            </div>

            {/* Shoot Overview */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 text-sm">{selectedProject.project.name}</span>
                <Badge variant="success">
                  {selectedProject.project.status}
                </Badge>
              </div>
              <p className="text-slate-400">Client: <span className="text-slate-800 font-semibold">{selectedProject.project.client_name}</span></p>
              <p className="text-slate-400">Date & Time: <span className="text-slate-800">{formatDate(selectedProject.project.shoot_date)} ({selectedProject.project.start_time} - {selectedProject.project.end_time})</span></p>
              <p className="text-slate-400">Location: <span className="text-slate-800">{selectedProject.project.location}, {selectedProject.project.city}</span></p>
              {selectedProject.project.description && (
                <p className="text-slate-700 pt-2 border-t border-slate-200">{selectedProject.project.description}</p>
              )}
            </div>

            <section className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4">
              <h4 className="text-sm font-bold text-slate-900">Manage this shoot</h4>
              <p className="mt-1 text-xs text-slate-600">Add costs or create an invoice. They will be linked to this shoot.</p>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                <Button variant="secondary" icon={MapPin} onClick={() => onCreate('travel', {
                  clientId: selectedProject.project.client_id,
                  projectId: selectedProject.project.id,
                })}>
                  Log travel
                </Button>
                <Button variant="secondary" icon={Receipt} onClick={() => onCreate('expenses', {
                  clientId: selectedProject.project.client_id,
                  projectId: selectedProject.project.id,
                })}>
                  Add expense
                </Button>
                <Button variant="primary" icon={Plus} onClick={() => onCreate('invoices', {
                  clientId: selectedProject.project.client_id,
                  projectId: selectedProject.project.id,
                })}>
                  Create invoice
                </Button>
              </div>
            </section>

            <section>
              <div className="mb-2 flex items-center justify-between">
                <h4 className="font-bold text-slate-900">Invoices & payments</h4>
                {selectedProject.invoices.length > 0 && <span className="text-xs text-slate-500">{selectedProject.invoices.length} invoices</span>}
              </div>
              {selectedProject.invoices.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 p-4 text-center">
                  <p className="text-sm font-medium text-slate-700">No invoice for this shoot yet.</p>
                  <button
                    type="button"
                    onClick={() => onCreate('invoices', { clientId: selectedProject.project.client_id, projectId: selectedProject.project.id })}
                    className="mt-2 font-semibold text-indigo-700 underline"
                  >
                    Create invoice
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  {selectedProject.invoices.map((invoice: any) => (
                    <div key={invoice.id} className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <div className="font-semibold text-slate-900">{invoice.invoice_number}</div>
                        <div className="mt-0.5 text-xs text-slate-500">
                          {formatCurrency(invoice.total_amount, invoice.currency)} total · {formatCurrency(invoice.amount_paid, invoice.currency)} paid · {formatCurrency(invoice.balance_due, invoice.currency)} due
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-3 sm:justify-end">
                        <Badge variant={invoice.status === 'Paid' ? 'success' : 'warning'}>{invoice.status}</Badge>
                        {Number(invoice.balance_due) > 0 && (
                          <Button size="sm" variant="secondary" onClick={() => onCreate('payments', {
                            clientId: invoice.client_id || selectedProject.project.client_id,
                            projectId: selectedProject.project.id,
                            invoiceId: invoice.id,
                          })}>
                            Record payment
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Assigned Crew */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-bold text-slate-900 tracking-wide uppercase text-[11px] flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Crew ({selectedProject.members.length})</span>
                </h4>
                <button
                  onClick={() => setShowAssignMemberModal(true)}
                  className="text-emerald-400 hover:text-emerald-300 font-medium text-xs flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Assign crew</span>
                </button>
              </div>

              {selectedProject.members.length === 0 ? (
                <p className="text-slate-500 py-3 text-center bg-slate-50 rounded-xl">No crew members assigned yet.</p>
              ) : (
                <div className="space-y-2">
                  {selectedProject.members.map((m: any) => (
                    <div key={m.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-slate-900">{m.name}</div>
                        <div className="text-slate-400 text-[11px]">{m.role} · {m.phone || 'No phone'}</div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono font-bold text-slate-800">{formatCurrency(m.agreed_rate)}</div>
                        <span className="text-[10px] text-slate-400">{m.pay_type}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Linked Travel & Direct Expenses */}
            <div>
              <h4 className="font-bold text-slate-900 tracking-wide uppercase text-[11px] mb-2 flex items-center gap-1.5">
                <Receipt className="w-3.5 h-3.5 text-rose-400" />
                <span>Travel & other costs ({selectedProject.expenses.length})</span>
              </h4>

              {selectedProject.expenses.length === 0 ? (
                <p className="text-slate-500 py-3 text-center bg-slate-50 rounded-xl">No expenses recorded against this shoot yet.</p>
              ) : (
                <div className="space-y-2">
                  {selectedProject.expenses.map((e: any) => (
                    <div key={e.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-slate-900">{e.category}</div>
                        <div className="text-slate-400 text-[11px]">
                          {e.from_location ? `${e.from_location} → ${e.to_location}` : e.description}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono font-bold text-rose-400">{formatCurrency(e.amount, e.currency)}</div>
                        <Badge variant={e.billing_treatment === 'Client_Billable' ? 'success' : 'neutral'}>
                          {e.billing_treatment === 'Client_Billable' ? 'Billable to Client' : 'Internal Overhead'}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Modal>
      )}

      {/* Add Project Modal */}
      {showAddModal && (
        <Modal
          isOpen={showAddModal}
          onClose={() => setShowAddModal(false)}
          title="Create New Shoot Booking"
          maxWidth="2xl"
        >
          <form onSubmit={handleCreateProject} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Select Client *">
                <Select
                  required
                  value={formData.client_id}
                  onChange={e => setFormData({ ...formData, client_id: e.target.value })}
                >
                  <option value="">-- Choose Client --</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.client_type})</option>
                  ))}
                </Select>
              </Field>

              <Field label="Project Name *">
                <Input
                  type="text"
                  required
                  placeholder="e.g. Mayfair Lake Resort Baraat Shoot"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                />
              </Field>

              <Field label="Shoot Category">
                <Select
                  value={formData.category}
                  onChange={e => setFormData({ ...formData, category: e.target.value })}
                >
                  <option value="Wedding Shoot">Wedding Shoot</option>
                  <option value="Pre-Wedding Shoot">Pre-Wedding Shoot</option>
                  <option value="Engagement">Engagement</option>
                  <option value="Birthday">Birthday</option>
                  <option value="Corporate Event">Corporate Event</option>
                  <option value="Music Video">Music Video</option>
                  <option value="Advertisement">Advertisement</option>
                  <option value="Real Estate">Real Estate</option>
                  <option value="Travel Videography">Travel Videography</option>
                  <option value="Commercial FPV Shoot">Commercial FPV Shoot</option>
                  <option value="Other">Other</option>
                </Select>
              </Field>

              <Field label="Shoot Date *">
                <Input
                  type="date"
                  required
                  value={formData.shoot_date}
                  onChange={e => setFormData({ ...formData, shoot_date: e.target.value })}
                />
              </Field>

              <Field label="Location / Venue">
                <Input
                  type="text"
                  placeholder="Venue or location"
                  value={formData.location}
                  onChange={e => setFormData({ ...formData, location: e.target.value })}
                />
              </Field>

              <Field label={`Agreed Service Fee (${formData.currency}) *`}>
                <Input
                  type="number"
                  step="0.01"
                  required
                  value={formData.agreed_amount}
                  onChange={e => setFormData({ ...formData, agreed_amount: Number(e.target.value) })}
                  className="font-mono"
                />
              </Field>

              <Field label="Advance Amount Expected">
                <Input
                  type="number"
                  step="0.01"
                  value={formData.advance_amount}
                  onChange={e => setFormData({ ...formData, advance_amount: Number(e.target.value) })}
                  className="font-mono"
                />
              </Field>

              <Field label="Status">
                <Select
                  value={formData.status}
                  onChange={e => setFormData({ ...formData, status: e.target.value })}
                >
                  <option value="Confirmed">Confirmed</option>
                  <option value="Scheduled">Scheduled</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Lead">Lead</option>
                  <option value="Completed">Completed</option>
                </Select>
              </Field>
            </div>

            <Field label="Description & Flight Directives">
              <Textarea
                rows={2}
                placeholder="Specific shot requirements, drone models requested, safety guidelines..."
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
              />
            </Field>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
              <Button variant="ghost" type="button" onClick={() => setShowAddModal(false)}>
                Cancel
              </Button>
              <Button type="submit">Save Project</Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Assign Member Modal */}
      {showAssignMemberModal && (
        <Modal
          isOpen={showAssignMemberModal}
          onClose={() => setShowAssignMemberModal(false)}
          title="Assign Crew Member to Project"
          maxWidth="md"
        >
          <form onSubmit={handleAssignMember} className="space-y-4 text-xs">
            <Field label="Select Crew Member *">
              <Select
                required
                value={memberFormData.team_member_id}
                onChange={e => setMemberFormData({ ...memberFormData, team_member_id: e.target.value })}
              >
                <option value="">-- Choose Member --</option>
                {team.map(t => (
                  <option key={t.id} value={t.id}>{t.name} ({t.role})</option>
                ))}
              </Select>
            </Field>

            <Field label="Role on Shoot">
              <Input
                type="text"
                value={memberFormData.role}
                onChange={e => setMemberFormData({ ...memberFormData, role: e.target.value })}
              />
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Pay Type">
                <Select
                  value={memberFormData.pay_type}
                  onChange={e => setMemberFormData({ ...memberFormData, pay_type: e.target.value })}
                >
                  <option value="Per-Day">Per-Day</option>
                  <option value="Per-Project">Per-Project</option>
                  <option value="Hourly">Hourly</option>
                </Select>
              </Field>

              <Field label={`Agreed Rate (${selectedProject.project.currency || getBaseCurrency()})`}>
                <Input
                  type="number"
                  step="0.01"
                  value={memberFormData.agreed_rate}
                  onChange={e => setMemberFormData({ ...memberFormData, agreed_rate: Number(e.target.value) })}
                  className="font-mono"
                />
              </Field>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
              <Button variant="ghost" type="button" onClick={() => setShowAssignMemberModal(false)}>
                Cancel
              </Button>
              <Button type="submit">Confirm Assignment</Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
