import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getDefaultRouteForRole, getRoleLabel, ROLES } from '../utils/formatters';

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
    <header className="navbar">
      <div className="navbar-left">
        <Link to={getDefaultRouteForRole(user.role)} className="navbar-brand">
          Store Rating App
        </Link>

        <nav className="navbar-links">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="navbar-right">
        <span className="user-info">
          {user.name} ({getRoleLabel(user.role)})
        </span>
        <Link to="/change-password" className="btn btn-secondary btn-sm">
          Change Password
        </Link>
        <button type="button" onClick={handleLogout} className="btn btn-danger btn-sm">
          Logout
        </button>
      </div>
    </header>
  );
}
