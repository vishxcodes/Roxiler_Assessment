import { useCallback, useEffect, useState } from 'react';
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
      setError(extractApiError(err, 'Failed to load dashboard.'));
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
    { key: 'userName', label: 'User Name', sortable: true },
    { key: 'userEmail', label: 'Email', sortable: true },
    { key: 'userAddress', label: 'Address', sortable: true },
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
      label: 'Date',
      sortable: true,
      render: (row) => formatDate(row.updatedAt),
    },
  ];

  return (
    <div>
      <Navbar />
      <div className="page-container">
        <div className="page-header">
          <div>
            <h1>Store Owner Dashboard</h1>
            <p className="page-subtitle">Average rating and users who rated your store</p>
          </div>
        </div>

        {error && <div className="alert-error">{error}</div>}

        <div className="stats-grid">
          <div className="stat-card">
            <h3>Average Rating</h3>
            <p className="stat-value">
              {loading
                ? '...'
                : data.averageRating != null
                ? `${Number(data.averageRating).toFixed(1)} / 5`
                : 'No ratings'}
            </p>
          </div>

          <div className="stat-card">
            <h3>Total Ratings</h3>
            <p className="stat-value">{loading ? '...' : data.totalRatings}</p>
          </div>

          <div className="stat-card">
            <h3>Your Store(s)</h3>
            {loading ? (
              <p className="stat-value">...</p>
            ) : data.stores.length === 0 ? (
              <p style={{ color: '#777', margin: 0 }}>No stores assigned</p>
            ) : (
              <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '14px' }}>
                {data.stores.map((store) => (
                  <li key={store.id} style={{ fontWeight: 'bold' }}>
                    {store.name}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <h2 style={{ fontSize: '18px', marginBottom: '12px' }}>Users Who Submitted Ratings</h2>

        <SortableTable
          columns={columns}
          rows={data.ratings}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={handleSort}
          loading={loading}
          emptyMessage="No ratings submitted for your store yet."
        />
      </div>
    </div>
  );
}
