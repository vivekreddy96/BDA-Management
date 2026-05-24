import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Target,
  Factory,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/leads', icon: Target, label: 'Leads' },
  { to: '/employees', icon: Users, label: 'Employees' },
];

const Sidebar = ({ collapsed, onToggle }) => (
  <aside
    className={`fixed left-0 top-0 z-40 flex h-screen flex-col border-r border-slate-200 bg-white transition-all duration-300 dark:border-slate-700 dark:bg-slate-900 ${
      collapsed ? 'w-[72px]' : 'w-64'
    }`}
  >
    <div className="flex h-16 items-center gap-3 border-b border-slate-200 px-4 dark:border-slate-700">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-600">
        <Factory className="h-5 w-5 text-white" />
      </div>
      {!collapsed && (
        <div className="overflow-hidden">
          <h1 className="truncate text-sm font-bold text-slate-900 dark:text-white">BDA System</h1>
          <p className="truncate text-xs text-slate-500">Management Portal</p>
        </div>
      )}
    </div>

    <nav className="flex-1 space-y-1 p-3">
      {navItems.map(({ to, icon: Icon, label }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
              isActive
                ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-400'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
            }`
          }
          title={collapsed ? label : undefined}
        >
          <Icon className="h-5 w-5 shrink-0" />
          {!collapsed && <span>{label}</span>}
        </NavLink>
      ))}
    </nav>

    <button
      onClick={onToggle}
      className="m-3 flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
    >
      {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
    </button>
  </aside>
);

export default Sidebar;
