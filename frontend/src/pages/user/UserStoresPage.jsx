import { useCallback, useEffect, useState } from 'react';
import Navbar from '../../components/Navbar';
import SortableTable from '../../components/SortableTable';
import Modal from '../../components/Modal';
import { StarDisplay, StarSelector } from '../../components/StarRating';
import { getUserStores, submitStoreRating } from '../../api/storeApi';
import { extractApiError } from '../../utils/formatters';

export default function UserStoresPage() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filters, setFilters] = useState({ name: '', address: '' });
  const [appliedFilters, setAppliedFilters] = useState({ name: '', address: '' });
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');

  const [ratingTarget, setRatingTarget] = useState(null);
  const [selectedRating, setSelectedRating] = useState(0);
  const [ratingError, setRatingError] = useState('');
  const [submittingRating, setSubmittingRating] = useState(false);

  const loadStores = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        ...(appliedFilters.name ? { name: appliedFilters.name } : {}),
        ...(appliedFilters.address ? { address: appliedFilters.address } : {}),
        sortBy,
        sortOrder,
      };
      const data = await getUserStores(params);
      setStores(data);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load stores.'));
    } finally {
      setLoading(false);
    }
  }, [appliedFilters, sortBy, sortOrder]);

  useEffect(() => {
    loadStores();
  }, [loadStores]);

  const handleSearch = (e) => {
    e.preventDefault();
    setAppliedFilters({ ...filters });
  };

  const handleReset = () => {
    const empty = { name: '', address: '' };
    setFilters(empty);
    setAppliedFilters(empty);
  };

  const handleSort = (field, order) => {
    setSortBy(field);
    setSortOrder(order);
  };

  const openRatingModal = (store) => {
    setRatingTarget(store);
    setSelectedRating(store.userRating || 0);
    setRatingError('');
  };

  const handleSubmitRating = async (e) => {
    e.preventDefault();
    if (!selectedRating || selectedRating < 1 || selectedRating > 5) {
      setRatingError('Please select a rating between 1 and 5.');
      return;
    }

    setSubmittingRating(true);
    setRatingError('');
    try {
      const updated = await submitStoreRating(ratingTarget.id, selectedRating);
      setStores((prev) =>
        prev.map((store) =>
          store.id === ratingTarget.id
            ? {
                ...store,
                userRating: updated.userRating,
                overallRating: updated.overallRating,
                totalRatings: updated.totalRatings,
              }
            : store
        )
      );
      setRatingTarget(null);
    } catch (err) {
      setRatingError(extractApiError(err, 'Failed to save rating.'));
    } finally {
      setSubmittingRating(false);
    }
  };

  const columns = [
    { key: 'name', label: 'Store Name', sortable: true },
    { key: 'address', label: 'Address', sortable: true },
    {
      key: 'overallRating',
      label: 'Overall Rating',
      sortable: true,
      render: (row) => <StarDisplay value={row.overallRating} count={row.totalRatings} />,
    },
    {
      key: 'userRating',
      label: "User's Submitted Rating",
      sortable: true,
      render: (row) =>
        row.userRating != null ? (
          <strong>{row.userRating} / 5</strong>
        ) : (
          <span style={{ color: '#888' }}>Not rated</span>
        ),
    },
    {
      key: 'action',
      label: 'Action',
      render: (row) =>
        row.userRating != null ? (
          <button
            type="button"
            onClick={() => openRatingModal(row)}
            className="btn btn-secondary btn-sm"
          >
            Modify Rating
          </button>
        ) : (
          <button
            type="button"
            onClick={() => openRatingModal(row)}
            className="btn btn-primary btn-sm"
          >
            Submit Rating
          </button>
        ),
    },
  ];

  return (
    <div>
      <Navbar />
      <div className="page-container">
        <div className="page-header">
          <div>
            <h1>Registered Stores</h1>
            <p className="page-subtitle">Search stores and submit or modify your rating (1 to 5)</p>
          </div>
        </div>

        <form onSubmit={handleSearch} className="filter-bar">
          <input
            type="text"
            className="form-control"
            value={filters.name}
            onChange={(e) => setFilters({ ...filters, name: e.target.value })}
            placeholder="Search by Store Name"
          />
          <input
            type="text"
            className="form-control"
            value={filters.address}
            onChange={(e) => setFilters({ ...filters, address: e.target.value })}
            placeholder="Search by Address"
          />
          <div className="filter-actions">
            <button type="submit" className="btn btn-primary">
              Search
            </button>
            <button type="button" onClick={handleReset} className="btn btn-secondary">
              Reset
            </button>
          </div>
        </form>

        {error && <div className="alert-error">{error}</div>}

        <SortableTable
          columns={columns}
          rows={stores}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={handleSort}
          loading={loading}
          emptyMessage="No stores found."
        />
      </div>

      <Modal
        isOpen={Boolean(ratingTarget)}
        onClose={() => setRatingTarget(null)}
        title={ratingTarget?.userRating != null ? 'Modify Rating' : 'Submit Rating'}
      >
        {ratingTarget && (
          <form onSubmit={handleSubmitRating}>
            <p style={{ marginTop: 0, marginBottom: '4px', fontWeight: 'bold' }}>
              {ratingTarget.name}
            </p>
            <p style={{ marginTop: 0, marginBottom: '14px', fontSize: '13px', color: '#666' }}>
              {ratingTarget.address}
            </p>

            {ratingError && <div className="alert-error">{ratingError}</div>}

            <div className="form-group">
              <label>Select Rating (1 to 5)</label>
              <StarSelector value={selectedRating} onChange={setSelectedRating} />
            </div>

            <div className="modal-footer">
              <button
                type="button"
                onClick={() => setRatingTarget(null)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button type="submit" disabled={submittingRating} className="btn btn-primary">
                {submittingRating
                  ? 'Saving...'
                  : ratingTarget.userRating != null
                  ? 'Update Rating'
                  : 'Submit Rating'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
