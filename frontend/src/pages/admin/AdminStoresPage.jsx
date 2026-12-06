import { useCallback, useEffect, useState } from 'react';
import { Plus, RotateCcw, Search } from 'lucide-react';
import Navbar from '../../components/Navbar';
import SortableTable from '../../components/SortableTable';
import Modal from '../../components/Modal';
import { StarDisplay } from '../../components/StarRating';
import { createAdminStore, getAdminStores, getAdminUsers } from '../../api/adminApi';
import { extractApiError, ROLES } from '../../utils/formatters';
import {
  validateAddress,
  validateEmail,
  validatePassword,
  validateStoreName,
  validateUserName,
} from '../../utils/validators';

const INITIAL_STORE_FORM = {
  name: '',
  email: '',
  address: '',
  ownerMode: 'new', // 'new' | 'existing'
  ownerId: '',
  ownerName: '',
  ownerEmail: '',
  ownerPassword: '',
  ownerAddress: '',
};

export default function AdminStoresPage() {
  const [stores, setStores] = useState([]);
  const [storeOwners, setStoreOwners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const [appliedFilters, setAppliedFilters] = useState({ name: '', email: '', address: '' });
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState(INITIAL_STORE_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadStores = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        ...(appliedFilters.name ? { name: appliedFilters.name } : {}),
        ...(appliedFilters.email ? { email: appliedFilters.email } : {}),
        ...(appliedFilters.address ? { address: appliedFilters.address } : {}),
        sortBy,
        sortOrder,
      };
      const data = await getAdminStores(params);
      setStores(data);
    } catch (err) {
      setError(extractApiError(err, 'Failed to fetch stores.'));
    } finally {
      setLoading(false);
    }
  }, [appliedFilters, sortBy, sortOrder]);

  const loadStoreOwners = useCallback(async () => {
    try {
      const owners = await getAdminUsers({ role: ROLES.STORE_OWNER, sortBy: 'name', sortOrder: 'asc' });
      setStoreOwners(owners);
    } catch {
      // Handled silently; existing mode will show empty list if needed
    }
  }, []);

  useEffect(() => {
    loadStores();
  }, [loadStores]);

  useEffect(() => {
    loadStoreOwners();
  }, [loadStoreOwners]);

  const handleApplyFilters = (e) => {
    e.preventDefault();
    setAppliedFilters({ ...filters });
  };

  const handleResetFilters = () => {
    const empty = { name: '', email: '', address: '' };
    setFilters(empty);
    setAppliedFilters(empty);
  };

  const handleSort = (field, order) => {
    setSortBy(field);
    setSortOrder(order);
  };

  const handleCreateStore = async (e) => {
    e.preventDefault();
    setSubmitError('');

    const nextErrors = {
      name: validateStoreName(form.name),
      email: validateEmail(form.email),
      address: validateAddress(form.address),
    };

    if (form.ownerMode === 'existing') {
      nextErrors.ownerId = form.ownerId ? '' : 'Please select a Store Owner';
    } else {
      nextErrors.ownerName = validateUserName(form.ownerName);
      nextErrors.ownerEmail = validateEmail(form.ownerEmail);
      nextErrors.ownerPassword = validatePassword(form.ownerPassword);
      nextErrors.ownerAddress = validateAddress(form.ownerAddress);
    }

    setFormErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    setSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
      };

      if (form.ownerMode === 'existing') {
        payload.ownerId = Number(form.ownerId);
      } else {
        payload.owner = {
          name: form.ownerName.trim(),
          email: form.ownerEmail.trim(),
          password: form.ownerPassword,
          address: form.ownerAddress.trim(),
        };
      }

      await createAdminStore(payload);
      setAddOpen(false);
      setForm(INITIAL_STORE_FORM);
      setFormErrors({});
      await Promise.all([loadStores(), loadStoreOwners()]);
    } catch (err) {
      setSubmitError(extractApiError(err, 'Failed to create store.'));
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Name',
      sortable: true,
      render: (row) => <span className="font-medium text-slate-900">{row.name}</span>,
    },
    { key: 'email', label: 'Email', sortable: true },
    {
      key: 'address',
      label: 'Address',
      sortable: true,
      cellClassName: 'max-w-xs truncate',
    },
    {
      key: 'rating',
      label: 'Rating',
      sortable: true,
      render: (row) => <StarDisplay value={row.rating} count={row.totalRatings} />,
    },
    {
      key: 'owner',
      label: 'Owner',
      render: (row) => (
        <span className="text-xs text-slate-600">{row.owner?.name || '—'}</span>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Stores Management</h1>
            <p className="mt-1 text-sm text-slate-500">
              View registered stores, filter or sort listings, and onboard new stores
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setForm(INITIAL_STORE_FORM);
              setFormErrors({});
              setSubmitError('');
              setAddOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add New Store</span>
          </button>
        </div>

        <form
          onSubmit={handleApplyFilters}
          className="mb-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4"
        >
          <input
            type="text"
            value={filters.name}
            onChange={(e) => setFilters({ ...filters, name: e.target.value })}
            placeholder="Filter by Store Name"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
          <input
            type="text"
            value={filters.email}
            onChange={(e) => setFilters({ ...filters, email: e.target.value })}
            placeholder="Filter by Store Email"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
          <input
            type="text"
            value={filters.address}
            onChange={(e) => setFilters({ ...filters, address: e.target.value })}
            placeholder="Filter by Address"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800 cursor-pointer"
            >
              <Search className="h-4 w-4" />
              <span>Filter</span>
            </button>
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 p-2 text-slate-600 hover:bg-slate-100 cursor-pointer"
              title="Reset Filters"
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
          emptyMessage="No stores match the selected filters."
        />
      </main>

      {/* Add Store Modal */}
      <Modal
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add New Store"
        maxWidth="max-w-xl"
      >
        {submitError && (
          <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {submitError}
          </div>
        )}
        <form onSubmit={handleCreateStore} className="space-y-4" noValidate>
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Store Information
            </p>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Store Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="2 to 60 characters"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
              {formErrors.name && <p className="mt-1 text-xs text-rose-600">{formErrors.name}</p>}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Store Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="contact@store.com"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
              {formErrors.email && <p className="mt-1 text-xs text-rose-600">{formErrors.email}</p>}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Store Address</label>
              <textarea
                rows={2}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Max 400 characters"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
              {formErrors.address && <p className="mt-1 text-xs text-rose-600">{formErrors.address}</p>}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Store Owner Assignment
              </p>
              <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, ownerMode: 'new' })}
                  className={`rounded-md px-2.5 py-1 cursor-pointer ${
                    form.ownerMode === 'new' ? 'bg-indigo-600 text-white' : 'text-slate-600'
                  }`}
                >
                  Create New Owner
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, ownerMode: 'existing' })}
                  className={`rounded-md px-2.5 py-1 cursor-pointer ${
                    form.ownerMode === 'existing' ? 'bg-indigo-600 text-white' : 'text-slate-600'
                  }`}
                >
                  Existing Owner
                </button>
              </div>
            </div>

            {form.ownerMode === 'existing' ? (
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Select Store Owner
                </label>
                <select
                  value={form.ownerId}
                  onChange={(e) => setForm({ ...form, ownerId: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                >
                  <option value="">-- Choose a Store Owner --</option>
                  {storeOwners.map((owner) => (
                    <option key={owner.id} value={owner.id}>
                      {owner.name} ({owner.email})
                    </option>
                  ))}
                </select>
                {formErrors.ownerId && <p className="mt-1 text-xs text-rose-600">{formErrors.ownerId}</p>}
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label className="text-sm font-medium text-slate-700">Owner Name</label>
                    <span className="text-xs text-slate-400">
                      {form.ownerName.trim().length}/60 (min 20)
                    </span>
                  </div>
                  <input
                    type="text"
                    value={form.ownerName}
                    onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
                    placeholder="20 to 60 characters"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                  {formErrors.ownerName && (
                    <p className="mt-1 text-xs text-rose-600">{formErrors.ownerName}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Owner Email</label>
                  <input
                    type="email"
                    value={form.ownerEmail}
                    onChange={(e) => setForm({ ...form, ownerEmail: e.target.value })}
                    placeholder="owner@example.com"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                  {formErrors.ownerEmail && (
                    <p className="mt-1 text-xs text-rose-600">{formErrors.ownerEmail}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Owner Password
                  </label>
                  <input
                    type="password"
                    value={form.ownerPassword}
                    onChange={(e) => setForm({ ...form, ownerPassword: e.target.value })}
                    placeholder="8-16 chars, 1 uppercase & 1 special char"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                  {formErrors.ownerPassword && (
                    <p className="mt-1 text-xs text-rose-600">{formErrors.ownerPassword}</p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">
                    Owner Address
                  </label>
                  <textarea
                    rows={2}
                    value={form.ownerAddress}
                    onChange={(e) => setForm({ ...form, ownerAddress: e.target.value })}
                    placeholder="Max 400 characters"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                  />
                  {formErrors.ownerAddress && (
                    <p className="mt-1 text-xs text-rose-600">{formErrors.ownerAddress}</p>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Creating...' : 'Create Store'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
