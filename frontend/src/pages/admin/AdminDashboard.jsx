import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import { getAdminDashboard } from '../../api/adminApi';
import { extractApiError } from '../../utils/formatters';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await getAdminDashboard();
        if (active) setStats(data);
      } catch (err) {
        if (active) setError(extractApiError(err, 'Failed to load dashboard data.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <Navbar />
      <div className="page-container">
        <div className="page-header">
          <div>
            <h1>Admin Dashboard</h1>
            <p className="page-subtitle">Overview of users, stores, and ratings</p>
          </div>
        </div>

        {error && <div className="alert-error">{error}</div>}

        <div className="stats-grid">
          <div className="stat-card">
            <h3>Total Users</h3>
            <p className="stat-value">{loading ? '...' : stats.totalUsers}</p>
            <Link to="/admin/users">Manage Users &rarr;</Link>
          </div>

          <div className="stat-card">
            <h3>Total Stores</h3>
            <p className="stat-value">{loading ? '...' : stats.totalStores}</p>
            <Link to="/admin/stores">Manage Stores &rarr;</Link>
          </div>

          <div className="stat-card">
            <h3>Total Submitted Ratings</h3>
            <p className="stat-value">{loading ? '...' : stats.totalRatings}</p>
            <Link to="/admin/stores">View Store Ratings &rarr;</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
