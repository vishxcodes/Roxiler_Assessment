import { useCallback, useEffect, useState } from 'react';
import { Edit3, RotateCcw, Search, Star } from 'lucide-react';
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
    {
      key: 'name',
      label: 'Store Name',
      sortable: true,
      render: (row) => <span className="font-semibold text-slate-900">{row.name}</span>,
    },
    {
      key: 'address',
      label: 'Address',
      sortable: true,
      cellClassName: 'max-w-sm',
    },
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
          <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
            <Star className="h-3.5 w-3.5 fill-indigo-600 text-indigo-600" />
            {row.userRating} / 5
          </span>
        ) : (
          <span className="text-xs text-slate-400">Not rated yet</span>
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
            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 cursor-pointer"
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>Modify Rating</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => openRatingModal(row)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700 cursor-pointer"
          >
            <Star className="h-3.5 w-3.5" />
            <span>Submit Rating</span>
          </button>
        ),
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Registered Stores</h1>
          <p className="mt-1 text-sm text-slate-500">
            Search stores by name or address and submit or update your ratings (1 to 5)
          </p>
        </div>

        <form
          onSubmit={handleSearch}
          className="mb-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-3"
        >
          <input
            type="text"
            value={filters.name}
            onChange={(e) => setFilters({ ...filters, name: e.target.value })}
            placeholder="Search by Store Name"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
          <input
            type="text"
            value={filters.address}
            onChange={(e) => setFilters({ ...filters, address: e.target.value })}
            placeholder="Search by Address"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800 cursor-pointer"
            >
              <Search className="h-4 w-4" />
              <span>Search</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 p-2 text-slate-600 hover:bg-slate-100 cursor-pointer"
              title="Reset Search"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </form>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <SortableTable
          columns={columns}
          rows={stores}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={handleSort}
          loading={loading}
          emptyMessage="No registered stores found."
        />
      </main>

      <Modal
        isOpen={Boolean(ratingTarget)}
        onClose={() => setRatingTarget(null)}
        title={ratingTarget?.userRating != null ? 'Modify Your Rating' : 'Submit a Rating'}
      >
        {ratingTarget && (
          <form onSubmit={handleSubmitRating} className="space-y-5">
            <div>
              <p className="text-sm font-semibold text-slate-900">{ratingTarget.name}</p>
              <p className="mt-0.5 text-xs text-slate-500">{ratingTarget.address}</p>
            </div>

            {ratingError && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {ratingError}
              </div>
            )}

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Choose a rating (1 to 5)
              </label>
              <StarSelector value={selectedRating} onChange={setSelectedRating} />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRatingTarget(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingRating}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
              >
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
