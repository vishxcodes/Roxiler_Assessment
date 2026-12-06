import { useCallback, useEffect, useState } from 'react';
import { Star, Store, Users } from 'lucide-react';
import Navbar from '../../components/Navbar';
import SortableTable from '../../components/SortableTable';
import { StarDisplay } from '../../components/StarRating';
import { getOwnerDashboard } from '../../api/ownerApi';
import { extractApiError, formatDate } from '../../utils/formatters';

export default function OwnerDashboard() {
  const [data, setData] = useState({
    stores: [],
    averageRating: null,
    totalRatings: 0,
    ratings: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sortBy, setSortBy] = useState('updatedAt');
  const [sortOrder, setSortOrder] = useState('desc');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await getOwnerDashboard({ sortBy, sortOrder });
      setData(result);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load store owner dashboard.'));
    } finally {
      setLoading(false);
    }
  }, [sortBy, sortOrder]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleSort = (field, order) => {
    setSortBy(field);
    setSortOrder(order);
  };

  const columns = [
    {
      key: 'userName',
      label: 'User Name',
      sortable: true,
      render: (row) => <span className="font-medium text-slate-900">{row.userName}</span>,
    },
    { key: 'userEmail', label: 'Email', sortable: true },
    {
      key: 'userAddress',
      label: 'Address',
      sortable: true,
      cellClassName: 'max-w-xs truncate',
    },
    ...(data.stores.length > 1
      ? [{ key: 'storeName', label: 'Store', sortable: true }]
      : []),
    {
      key: 'rating',
      label: 'Rating',
      sortable: true,
      render: (row) => <StarDisplay value={row.rating} />,
    },
    {
      key: 'updatedAt',
      label: 'Submitted',
      sortable: true,
      render: (row) => <span className="text-xs text-slate-500">{formatDate(row.updatedAt)}</span>,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900">Store Owner Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            Track your store&apos;s average rating and view customer submissions
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <div className="mb-8 grid gap-6 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Average Store Rating</p>
                <div className="mt-3">
                  {loading ? (
                    <span className="text-2xl font-bold text-slate-400">—</span>
                  ) : data.averageRating != null ? (
                    <div className="flex items-center gap-2">
                      <span className="text-4xl font-bold text-slate-900">
                        {Number(data.averageRating).toFixed(1)}
                      </span>
                      <span className="text-sm text-slate-400">/ 5.0</span>
                    </div>
                  ) : (
                    <span className="text-sm font-medium text-slate-400">No ratings yet</span>
                  )}
                </div>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <Star className="h-6 w-6 fill-amber-400 text-amber-500" />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">Total Ratings Received</p>
                <p className="mt-2 text-4xl font-bold text-slate-900">
                  {loading ? '—' : data.totalRatings}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                <Users className="h-6 w-6" />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between">
              <div className="min-w-0 pr-2">
                <p className="text-sm font-medium text-slate-500">Registered Store(s)</p>
                {loading ? (
                  <p className="mt-2 text-xl font-bold text-slate-400">—</p>
                ) : data.stores.length === 0 ? (
                  <p className="mt-2 text-sm text-slate-400">No stores assigned yet</p>
                ) : (
                  <ul className="mt-2 space-y-1">
                    {data.stores.map((store) => (
                      <li key={store.id} className="truncate text-sm font-semibold text-slate-900">
                        {store.name}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Store className="h-6 w-6" />
              </div>
            </div>
          </div>
        </div>

        <div className="mb-3">
          <h2 className="text-lg font-semibold text-slate-900">Users Who Submitted Ratings</h2>
        </div>

        <SortableTable
          columns={columns}
          rows={data.ratings}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={handleSort}
          loading={loading}
          emptyMessage="No users have submitted ratings for your store yet."
        />
      </main>
    </div>
  );
}
