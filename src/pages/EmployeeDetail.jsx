import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Phone, Briefcase, Target } from 'lucide-react';
import toast from 'react-hot-toast';
import { getEmployee } from '../services/employeeService';
import StatusBadge from '../components/ui/StatusBadge';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { formatCurrency, formatDate } from '../utils/constants';

const EmployeeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await getEmployee(id);
        setData(res.data.data);
      } catch {
        toast.error('Employee not found');
        navigate('/employees');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const { employee, leads } = data;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/employees')} className="btn-secondary p-2">
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-100 text-2xl font-bold text-brand-700 dark:bg-brand-900/40 dark:text-brand-400">
            {employee.name.charAt(0)}
          </div>
          <div>
            <h1 className="page-title">{employee.name}</h1>
            <p className="page-subtitle">{employee.position} · {employee.department}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <div className="card text-center">
          <p className="text-3xl font-bold text-slate-900 dark:text-white">{employee.assignedLeadsCount}</p>
          <p className="text-sm text-slate-500">Assigned Leads</p>
        </div>
        <div className="card text-center">
          <p className="text-3xl font-bold text-emerald-600">{employee.convertedLeadsCount}</p>
          <p className="text-sm text-slate-500">Converted</p>
        </div>
        <div className="card text-center">
          <p className="text-3xl font-bold text-brand-600">{employee.performanceScore}%</p>
          <p className="text-sm text-slate-500">Performance Score</p>
        </div>
        <div className="card text-center">
          <p className="text-3xl font-bold text-slate-900 dark:text-white capitalize">{employee.status}</p>
          <p className="text-sm text-slate-500">Status</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card lg:col-span-1">
          <h2 className="mb-4 text-lg font-semibold">Details</h2>
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-slate-400" />
              <span>{employee.email}</span>
            </div>
            {employee.phone && (
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-slate-400" />
                <span>{employee.phone}</span>
              </div>
            )}
            <div className="flex items-center gap-3">
              <Briefcase className="h-4 w-4 text-slate-400" />
              <span>Joined {formatDate(employee.hireDate)}</span>
            </div>
          </div>
        </div>

        <div className="card lg:col-span-2">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold">
            <Target className="h-5 w-5" /> Assigned Leads ({leads?.length || 0})
          </h2>
          {leads?.length === 0 ? (
            <p className="text-sm text-slate-500">No leads assigned yet</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700">
                    <th className="pb-2 font-semibold text-slate-600">Company</th>
                    <th className="pb-2 font-semibold text-slate-600">Status</th>
                    <th className="pb-2 font-semibold text-slate-600">Value</th>
                    <th className="pb-2 font-semibold text-slate-600">Follow-up</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {leads.map((lead) => (
                    <tr key={lead._id}>
                      <td className="py-2.5 font-medium">{lead.companyName}</td>
                      <td className="py-2.5"><StatusBadge status={lead.status} /></td>
                      <td className="py-2.5">{formatCurrency(lead.value)}</td>
                      <td className="py-2.5 text-slate-500">{formatDate(lead.followUpDate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmployeeDetail;
