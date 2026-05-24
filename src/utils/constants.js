export const LEAD_STATUSES = ['New', 'Contacted', 'In Progress', 'Converted', 'Rejected'];

export const LEAD_SOURCES = ['Website', 'Referral', 'Cold Call', 'Trade Show', 'LinkedIn', 'Other'];

export const STATUS_COLORS = {
  New: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300',
  Contacted: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
  'In Progress': 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300',
  Converted: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
  Rejected: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
};

export const formatCurrency = (value) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value || 0);

export const formatDate = (date) => {
  if (!date) return '—';
  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};
