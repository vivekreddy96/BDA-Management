import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Pencil, Trash2, Eye, Target } from 'lucide-react';
import toast from 'react-hot-toast';
import { getLeads, createLead, updateLead, deleteLead } from '../services/leadService';
import { getEmployees } from '../services/employeeService';
import Modal from '../components/ui/Modal';
import LeadForm from '../components/leads/LeadForm';
import StatusBadge from '../components/ui/StatusBadge';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';
import { LEAD_STATUSES, formatCurrency, formatDate } from '../utils/constants';

const Leads = () => {
  const [leads, setLeads] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [filters, setFilters] = useState({ search: '', status: '', page: 1 });
  const [pagination, setPagination] = useState({});

  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const params = { ...filters, limit: 10 };
      if (!params.status) delete params.status;
      if (!params.search) delete params.search;
      const { data } = await getLeads(params);
      setLeads(data.data);
      setPagination(data.pagination);
    } catch {
      toast.error('Failed to load leads');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchLeads();
    getEmployees().then((res) => setEmployees(res.data.data)).catch(() => {});
  }, [fetchLeads]);

  const handleCreate = async (formData) => {
    setSaving(true);
    try {
      if (editingLead) {
        await updateLead(editingLead._id, formData);
        toast.success('Lead updated');
      } else {
        await createLead(formData);
        toast.success('Lead created');
      }
      setModalOpen(false);
      setEditingLead(null);
      fetchLeads();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this lead?')) return;
    try {
      await deleteLead(id);
      toast.success('Lead deleted');
      fetchLeads();
    } catch {
      toast.error('Failed to delete lead');
    }
  };

  const openEdit = (lead) => {
    setEditingLead(lead);
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="page-title">Lead Management</h1>
          <p className="page-subtitle">Track and manage your sales pipeline</p>
        </div>
        <button
          onClick={() => { setEditingLead(null); setModalOpen(true); }}
          className="btn-primary"
        >
          <Plus className="h-4 w-4" /> Add Lead
        </button>
      </div>

      <div className="card">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by company, contact, or email..."
              className="input-field pl-10"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
            />
          </div>
          <select
            className="input-field sm:w-48"
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
          >
            <option value="">All Statuses</option>
            {LEAD_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="flex h-48 items-center justify-center">
            <LoadingSpinner />
          </div>
        ) : leads.length === 0 ? (
          <EmptyState
            icon={Target}
            title="No leads found"
            description="Get started by adding your first sales lead"
            action={
              <button onClick={() => setModalOpen(true)} className="btn-primary">
                <Plus className="h-4 w-4" /> Add Lead
              </button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700">
                  <th className="pb-3 font-semibold text-slate-600 dark:text-slate-400">Company</th>
                  <th className="pb-3 font-semibold text-slate-600 dark:text-slate-400">Contact</th>
                  <th className="pb-3 font-semibold text-slate-600 dark:text-slate-400">Status</th>
                  <th className="pb-3 font-semibold text-slate-600 dark:text-slate-400">Value</th>
                  <th className="pb-3 font-semibold text-slate-600 dark:text-slate-400">Assigned</th>
                  <th className="pb-3 font-semibold text-slate-600 dark:text-slate-400">Follow-up</th>
                  <th className="pb-3 font-semibold text-slate-600 dark:text-slate-400">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {leads.map((lead) => (
                  <tr key={lead._id} className="group">
                    <td className="py-3.5">
                      <p className="font-medium text-slate-900 dark:text-white">{lead.companyName}</p>
                      <p className="text-xs text-slate-500">{lead.industry}</p>
                    </td>
                    <td className="py-3.5">
                      <p className="text-slate-700 dark:text-slate-300">{lead.contactPerson}</p>
                      <p className="text-xs text-slate-500">{lead.email}</p>
                    </td>
                    <td className="py-3.5"><StatusBadge status={lead.status} /></td>
                    <td className="py-3.5 font-medium">{formatCurrency(lead.value)}</td>
                    <td className="py-3.5 text-slate-600 dark:text-slate-400">
                      {lead.assignedTo?.name || '—'}
                    </td>
                    <td className="py-3.5 text-slate-600 dark:text-slate-400">
                      {formatDate(lead.followUpDate)}
                    </td>
                    <td className="py-3.5">
                      <div className="flex items-center gap-1">
                        <Link
                          to={`/leads/${lead._id}`}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-brand-600 dark:hover:bg-slate-800"
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        <button
                          onClick={() => openEdit(lead)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-amber-600 dark:hover:bg-slate-800"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(lead._id)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-red-600 dark:hover:bg-slate-800"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pagination.pages > 1 && (
          <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-700">
            <p className="text-sm text-slate-500">
              Page {pagination.page} of {pagination.pages} ({pagination.total} total)
            </p>
            <div className="flex gap-2">
              <button
                disabled={pagination.page <= 1}
                onClick={() => setFilters({ ...filters, page: filters.page - 1 })}
                className="btn-secondary text-xs"
              >
                Previous
              </button>
              <button
                disabled={pagination.page >= pagination.pages}
                onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
                className="btn-secondary text-xs"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditingLead(null); }}
        title={editingLead ? 'Edit Lead' : 'Add New Lead'}
        size="lg"
      >
        <LeadForm
          initialData={editingLead}
          employees={employees}
          onSubmit={handleCreate}
          onCancel={() => { setModalOpen(false); setEditingLead(null); }}
          loading={saving}
        />
      </Modal>
    </div>
  );
};

export default Leads;
