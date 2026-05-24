import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Target,
  CheckCircle2,
  Clock,
  TrendingUp,
  Users,
  IndianRupee,
  ArrowRight,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { getDashboardStats } from '../services/dashboardService';
import StatCard from '../components/ui/StatCard';
import StatusBadge from '../components/ui/StatusBadge';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { formatCurrency, formatDate } from '../utils/constants';

const PIE_COLORS = ['#3b82f6', '#f59e0b', '#8b5cf6', '#10b981', '#ef4444'];

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await getDashboardStats();
        setData(res.data.data);
      } catch {
        /* handled by interceptor */
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const { stats, statusBreakdown, chartData, topEmployees, upcomingFollowUps, recentLeads } = data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Overview of your business development activities</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Leads"
          value={stats.totalLeads}
          icon={Target}
          color="brand"
        />
        <StatCard
          title="Converted"
          value={stats.convertedLeads}
          subtitle={`${stats.conversionRate}% conversion rate`}
          icon={CheckCircle2}
          color="emerald"
        />
        <StatCard
          title="Pending"
          value={stats.pendingLeads}
          icon={Clock}
          color="amber"
        />
        <StatCard
          title="Revenue"
          value={formatCurrency(stats.totalRevenue)}
          icon={IndianRupee}
          color="purple"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Lead Trends</h2>
            <TrendingUp className="h-5 w-5 text-brand-600" />
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-700" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                  }}
                />
                <Bar dataKey="leads" fill="#3b82f6" name="Total Leads" radius={[4, 4, 0, 0]} />
                <Bar dataKey="converted" fill="#10b981" name="Converted" radius={[4, 4, 0, 0]} />
                <Legend />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">Lead Status</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusBreakdown}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label={({ status, count }) => `${status}: ${count}`}
                >
                  {statusBreakdown.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Top Performers</h2>
            <Users className="h-5 w-5 text-brand-600" />
          </div>
          <div className="space-y-3">
            {topEmployees?.length === 0 ? (
              <p className="text-sm text-slate-500">No employees yet</p>
            ) : (
              topEmployees?.map((emp, i) => (
                <div key={emp._id} className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700 dark:bg-brand-900/40 dark:text-brand-400">
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900 dark:text-white">{emp.name}</p>
                    <p className="text-xs text-slate-500">{emp.department}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-emerald-600">{emp.performanceScore}%</p>
                    <p className="text-xs text-slate-500">{emp.convertedLeadsCount}/{emp.assignedLeadsCount} leads</p>
                  </div>
                </div>
              ))
            )}
          </div>
          <Link to="/employees" className="mt-4 flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700">
            View all employees <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="card">
          <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">Upcoming Follow-ups</h2>
          <div className="space-y-3">
            {upcomingFollowUps?.length === 0 ? (
              <p className="text-sm text-slate-500">No follow-ups this week</p>
            ) : (
              upcomingFollowUps?.map((lead) => (
                <Link
                  key={lead._id}
                  to={`/leads/${lead._id}`}
                  className="block rounded-lg border border-slate-100 p-3 transition hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-900 dark:text-white">{lead.companyName}</p>
                    <StatusBadge status={lead.status} />
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {formatDate(lead.followUpDate)} · {lead.assignedTo?.name || 'Unassigned'}
                  </p>
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="card">
          <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">Recent Leads</h2>
          <div className="space-y-3">
            {recentLeads?.map((lead) => (
              <Link
                key={lead._id}
                to={`/leads/${lead._id}`}
                className="flex items-center justify-between rounded-lg border border-slate-100 p-3 transition hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{lead.companyName}</p>
                  <p className="text-xs text-slate-500">{formatDate(lead.createdAt)}</p>
                </div>
                <StatusBadge status={lead.status} />
              </Link>
            ))}
          </div>
          <Link to="/leads" className="mt-4 flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700">
            View all leads <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
