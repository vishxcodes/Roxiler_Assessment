import { Link, NavLink, useNavigate } from 'react-router-dom';
import { KeyRound, LogOut, Store } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getDefaultRouteForRole, getRoleBadgeClass, getRoleLabel, ROLES } from '../utils/formatters';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [];
  if (user.role === ROLES.SYSTEM_ADMIN) {
    navItems.push(
      { to: '/admin/dashboard', label: 'Dashboard' },
      { to: '/admin/users', label: 'Users' },
      { to: '/admin/stores', label: 'Stores' }
    );
  } else if (user.role === ROLES.NORMAL_USER) {
    navItems.push({ to: '/stores', label: 'Stores' });
  } else if (user.role === ROLES.STORE_OWNER) {
    navItems.push({ to: '/owner/dashboard', label: 'Dashboard' });
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link
            to={getDefaultRouteForRole(user.role)}
            className="flex items-center gap-2 text-lg font-bold tracking-tight text-slate-900"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
              <Store className="h-5 w-5" />
            </span>
            <span>StorePulse</span>
          </Link>

          <nav className="flex items-center gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="max-w-[200px] truncate text-sm font-medium text-slate-900">{user.name}</p>
            <span
              className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-semibold ${getRoleBadgeClass(
                user.role
              )}`}
            >
              {getRoleLabel(user.role)}
            </span>
          </div>

          <Link
            to="/change-password"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            title="Update Password"
          >
            <KeyRound className="h-4 w-4 text-slate-500" />
            <span className="hidden md:inline">Password</span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-slate-800 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
