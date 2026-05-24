import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Pencil, Trash2, Eye, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { getEmployees, createEmployee, updateEmployee, deleteEmployee } from '../services/employeeService';
import Modal from '../components/ui/Modal';
import EmployeeForm from '../components/employees/EmployeeForm';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';

const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [search, setSearch] = useState('');

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const params = search ? { search } : {};
      const { data } = await getEmployees(params);
      setEmployees(data.data);
    } catch {
      toast.error('Failed to load employees');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(fetchEmployees, 300);
    return () => clearTimeout(timer);
  }, [fetchEmployees]);

  const handleSubmit = async (formData) => {
    setSaving(true);
    try {
      if (editingEmployee) {
        await updateEmployee(editingEmployee._id, formData);
        toast.success('Employee updated');
      } else {
        await createEmployee(formData);
        toast.success('Employee added');
      }
      setModalOpen(false);
      setEditingEmployee(null);
      fetchEmployees();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this employee? Assigned leads will be unassigned.')) return;
    try {
      await deleteEmployee(id);
      toast.success('Employee deleted');
      fetchEmployees();
    } catch {
      toast.error('Failed to delete employee');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="page-title">Employee Management</h1>
          <p className="page-subtitle">Manage your BDA team and track performance</p>
        </div>
        <button
          onClick={() => { setEditingEmployee(null); setModalOpen(true); }}
          className="btn-primary"
        >
          <Plus className="h-4 w-4" /> Add Employee
        </button>
      </div>

      <div className="card">
        <div className="relative mb-4 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search employees..."
            className="input-field pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="flex h-48 items-center justify-center">
            <LoadingSpinner />
          </div>
        ) : employees.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No employees found"
            description="Add your first team member to start assigning leads"
            action={
              <button onClick={() => setModalOpen(true)} className="btn-primary">
                <Plus className="h-4 w-4" /> Add Employee
              </button>
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {employees.map((emp) => (
              <div
                key={emp._id}
                className="rounded-xl border border-slate-200 p-5 transition hover:shadow-card-hover dark:border-slate-700"
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-100 text-lg font-bold text-brand-700 dark:bg-brand-900/40 dark:text-brand-400">
                    {emp.name.charAt(0)}
                  </div>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    emp.status === 'active'
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                      : 'bg-slate-100 text-slate-600'
                  }`}>
                    {emp.status}
                  </span>
                </div>
                <h3 className="mt-3 font-semibold text-slate-900 dark:text-white">{emp.name}</h3>
                <p className="text-sm text-slate-500">{emp.position}</p>
                <p className="text-xs text-slate-400">{emp.department}</p>

                <div className="mt-4 grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-3 text-center dark:bg-slate-800">
                  <div>
                    <p className="text-lg font-bold text-slate-900 dark:text-white">{emp.assignedLeadsCount}</p>
                    <p className="text-xs text-slate-500">Assigned</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-emerald-600">{emp.convertedLeadsCount}</p>
                    <p className="text-xs text-slate-500">Converted</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-brand-600">{emp.performanceScore}%</p>
                    <p className="text-xs text-slate-500">Score</p>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <Link to={`/employees/${emp._id}`} className="btn-secondary flex-1 text-xs">
                    <Eye className="h-3.5 w-3.5" /> View
                  </Link>
                  <button
                    onClick={() => { setEditingEmployee(emp); setModalOpen(true); }}
                    className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:text-amber-600 dark:border-slate-600"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(emp._id)}
                    className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:text-red-600 dark:border-slate-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditingEmployee(null); }}
        title={editingEmployee ? 'Edit Employee' : 'Add Employee'}
      >
        <EmployeeForm
          initialData={editingEmployee}
          onSubmit={handleSubmit}
          onCancel={() => { setModalOpen(false); setEditingEmployee(null); }}
          loading={saving}
        />
      </Modal>
    </div>
  );
};

export default Employees;
