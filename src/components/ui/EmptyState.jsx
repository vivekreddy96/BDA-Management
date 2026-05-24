const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 py-16 dark:border-slate-700">
    {Icon && <Icon className="mb-4 h-12 w-12 text-slate-300 dark:text-slate-600" />}
    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h3>
    {description && (
      <p className="mt-1 max-w-sm text-center text-sm text-slate-500 dark:text-slate-400">{description}</p>
    )}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export default EmptyState;
