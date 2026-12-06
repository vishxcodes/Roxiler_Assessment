import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star, Store, Users } from 'lucide-react';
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
        if (active) setError(extractApiError(err, 'Failed to load dashboard metrics.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const cards = [
    {
      label: 'Total Users',
      value: stats.totalUsers,
      icon: Users,
      accent: 'bg-sky-50 text-sky-600',
      link: '/admin/users',
      linkLabel: 'Manage Users',
    },
    {
      label: 'Total Stores',
      value: stats.totalStores,
      icon: Store,
      accent: 'bg-indigo-50 text-indigo-600',
      link: '/admin/stores',
      linkLabel: 'Manage Stores',
    },
    {
      label: 'Total Submitted Ratings',
      value: stats.totalRatings,
      icon: Star,
      accent: 'bg-amber-50 text-amber-600',
      link: '/admin/stores',
      linkLabel: 'View Store Ratings',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">System Administrator Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            Platform overview across registered users, stores, and submitted ratings
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">{card.label}</p>
                    <p className="mt-2 text-4xl font-bold tracking-tight text-slate-900">
                      {loading ? '—' : card.value}
                    </p>
                  </div>
                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.accent}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                </div>

                <Link
                  to={card.link}
                  className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-500"
                >
                  <span>{card.linkLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
