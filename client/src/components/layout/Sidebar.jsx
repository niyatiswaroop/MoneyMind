import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useTheme } from '../../context/ThemeContext.jsx';
import { BrainLogo } from './BrainLogo.jsx';
import {
  DashboardIcon,
  TransactionsIcon,
  RecurringIcon,
  AnalyticsIcon,
  BudgetsIcon,
  SettingsIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  LogoutIcon,
  SunIcon,
  MoonIcon,
} from './icons.jsx';

const STORAGE_KEY = 'moneymind.sidebarCollapsed';

const LINKS = [
  { to: '/', label: 'Dashboard', end: true, Icon: DashboardIcon },
  { to: '/transactions', label: 'Transactions', Icon: TransactionsIcon },
  { to: '/recurring', label: 'Recurring', Icon: RecurringIcon },
  { to: '/analytics', label: 'Analytics', Icon: AnalyticsIcon },
  { to: '/budgets', label: 'Budget', Icon: BudgetsIcon },
  { to: '/settings', label: 'Settings', Icon: SettingsIcon },
];

export function Sidebar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(STORAGE_KEY) === 'true');

  function toggleCollapsed() {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem(STORAGE_KEY, String(next));
      return next;
    });
  }

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <aside className={`sidebar${collapsed ? ' collapsed' : ''}`}>
      <div className="sidebar-brand">
        <span className="sidebar-brand-mark">
          <BrainLogo size={24} />
        </span>
        {!collapsed && <span className="sidebar-brand-name">MoneyMind</span>}
      </div>

      <nav className="sidebar-nav">
        {LINKS.map(({ to, label, end, Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
            title={collapsed ? label : undefined}
          >
            <Icon />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        {!collapsed && <div className="sidebar-user">{user?.name || user?.email}</div>}
        <button type="button" className="sidebar-collapse-btn" onClick={toggleTheme} title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}>
          {theme === 'light' ? <MoonIcon /> : <SunIcon />}
          {!collapsed && <span>{theme === 'light' ? 'Dark mode' : 'Light mode'}</span>}
        </button>
        <button type="button" className="secondary sidebar-collapse-btn" onClick={handleLogout} title="Log out">
          <LogoutIcon />
          {!collapsed && <span>Log out</span>}
        </button>
        <button type="button" className="sidebar-collapse-btn" onClick={toggleCollapsed} title={collapsed ? 'Expand' : 'Collapse'}>
          {collapsed ? <ChevronRightIcon /> : <ChevronLeftIcon />}
          {!collapsed && <span>Collapse</span>}
        </button>
      </div>
    </aside>
  );
}
