import { useCallback, useEffect, useState } from 'react';
import { Eye, Plus, RotateCcw, Search } from 'lucide-react';
import Navbar from '../../components/Navbar';
import SortableTable from '../../components/SortableTable';
import Modal from '../../components/Modal';
import { StarDisplay } from '../../components/StarRating';
import { createAdminUser, getAdminUserDetails, getAdminUsers } from '../../api/adminApi';
import {
  extractApiError,
  getRoleBadgeClass,
  getRoleLabel,
  ROLES,
} from '../../utils/formatters';
import {
  validateAddress,
  validateEmail,
  validatePassword,
  validateUserName,
} from '../../utils/validators';

const INITIAL_USER_FORM = {
  name: '',
  email: '',
  password: '',
  address: '',
  role: ROLES.NORMAL_USER,
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [appliedFilters, setAppliedFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  // Add User Modal state
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState(INITIAL_USER_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // User Details Modal state
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        ...(appliedFilters.name ? { name: appliedFilters.name } : {}),
        ...(appliedFilters.email ? { email: appliedFilters.email } : {}),
        ...(appliedFilters.address ? { address: appliedFilters.address } : {}),
        ...(appliedFilters.role ? { role: appliedFilters.role } : {}),
        sortBy,
        sortOrder,
      };
      const data = await getAdminUsers(params);
      setUsers(data);
    } catch (err) {
      setError(extractApiError(err, 'Failed to fetch users.'));
    } finally {
      setLoading(false);
    }
  }, [appliedFilters, sortBy, sortOrder]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleApplyFilters = (e) => {
    e.preventDefault();
    setAppliedFilters({ ...filters });
  };

  const handleResetFilters = () => {
    const empty = { name: '', email: '', address: '', role: '' };
    setFilters(empty);
    setAppliedFilters(empty);
  };

  const handleSort = (field, order) => {
    setSortBy(field);
    setSortOrder(order);
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setSubmitError('');

    const nextErrors = {
      name: validateUserName(form.name),
      email: validateEmail(form.email),
      password: validatePassword(form.password),
      address: validateAddress(form.address),
    };
    setFormErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    setSubmitting(true);
    try {
      await createAdminUser({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        address: form.address.trim(),
        role: form.role,
      });
      setAddOpen(false);
      setForm(INITIAL_USER_FORM);
      setFormErrors({});
      await loadUsers();
    } catch (err) {
      setSubmitError(extractApiError(err, 'Failed to create user.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenDetails = async (userId) => {
    setDetailsOpen(true);
    setDetailsLoading(true);
    setSelectedUser(null);
    try {
      const details = await getAdminUserDetails(userId);
      setSelectedUser(details);
    } catch (err) {
      setSelectedUser({ error: extractApiError(err, 'Failed to load user details.') });
    } finally {
      setDetailsLoading(false);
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
      key: 'role',
      label: 'Role',
      sortable: true,
      render: (row) => (
        <span
          className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getRoleBadgeClass(
            row.role
          )}`}
        >
          {getRoleLabel(row.role)}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Details',
      render: (row) => (
        <button
          type="button"
          onClick={() => handleOpenDetails(row.id)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-100 cursor-pointer"
        >
          <Eye className="h-3.5 w-3.5" />
          <span>View</span>
        </button>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Users Management</h1>
            <p className="mt-1 text-sm text-slate-500">
              Filter, sort, inspect details, and add Normal, Admin, or Store Owner accounts
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setForm(INITIAL_USER_FORM);
              setFormErrors({});
              setSubmitError('');
              setAddOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add New User</span>
          </button>
        </div>

        <form
          onSubmit={handleApplyFilters}
          className="mb-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-5"
        >
          <input
            type="text"
            value={filters.name}
            onChange={(e) => setFilters({ ...filters, name: e.target.value })}
            placeholder="Filter by Name"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
          <input
            type="text"
            value={filters.email}
            onChange={(e) => setFilters({ ...filters, email: e.target.value })}
            placeholder="Filter by Email"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
          <input
            type="text"
            value={filters.address}
            onChange={(e) => setFilters({ ...filters, address: e.target.value })}
            placeholder="Filter by Address"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
          />
          <select
            value={filters.role}
            onChange={(e) => setFilters({ ...filters, role: e.target.value })}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
          >
            <option value="">All Roles</option>
            <option value={ROLES.NORMAL_USER}>Normal User</option>
            <option value={ROLES.SYSTEM_ADMIN}>System Admin</option>
            <option value={ROLES.STORE_OWNER}>Store Owner</option>
          </select>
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
          rows={users}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={handleSort}
          loading={loading}
          emptyMessage="No users match the selected filters."
        />
      </main>

      {/* Add User Modal */}
      <Modal isOpen={addOpen} onClose={() => setAddOpen(false)} title="Add New User">
        {submitError && (
          <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            {submitError}
          </div>
        )}
        <form onSubmit={handleCreateUser} className="space-y-4" noValidate>
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-sm font-medium text-slate-700">Name</label>
              <span className="text-xs text-slate-400">{form.name.trim().length}/60 (min 20)</span>
            </div>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="20 to 60 characters"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
            {formErrors.name && <p className="mt-1 text-xs text-rose-600">{formErrors.name}</p>}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="user@example.com"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
            {formErrors.email && <p className="mt-1 text-xs text-rose-600">{formErrors.email}</p>}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Password</label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="8-16 chars, 1 uppercase & 1 special char"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
            {formErrors.password && <p className="mt-1 text-xs text-rose-600">{formErrors.password}</p>}
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-sm font-medium text-slate-700">Address</label>
              <span className="text-xs text-slate-400">{form.address.trim().length}/400</span>
            </div>
            <textarea
              rows={2}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Max 400 characters"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
            {formErrors.address && <p className="mt-1 text-xs text-rose-600">{formErrors.address}</p>}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Role</label>
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
            >
              <option value={ROLES.NORMAL_USER}>Normal User</option>
              <option value={ROLES.SYSTEM_ADMIN}>System Admin</option>
              <option value={ROLES.STORE_OWNER}>Store Owner</option>
            </select>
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
              {submitting ? 'Creating...' : 'Create User'}
            </button>
          </div>
        </form>
      </Modal>

      {/* User Details Modal */}
      <Modal isOpen={detailsOpen} onClose={() => setDetailsOpen(false)} title="User Details">
        {detailsLoading ? (
          <div className="py-8 text-center text-sm text-slate-500">Loading details...</div>
        ) : selectedUser?.error ? (
          <div className="rounded-lg bg-rose-50 p-4 text-sm text-rose-700">{selectedUser.error}</div>
        ) : selectedUser ? (
          <div className="space-y-4 text-sm">
            <div>
              <p className="text-xs font-medium uppercase text-slate-400">Name</p>
              <p className="mt-0.5 font-semibold text-slate-900">{selectedUser.name}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase text-slate-400">Email</p>
              <p className="mt-0.5 text-slate-700">{selectedUser.email}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase text-slate-400">Address</p>
              <p className="mt-0.5 text-slate-700">{selectedUser.address}</p>
            </div>
            <div>
              <p className="text-xs font-medium uppercase text-slate-400">Role</p>
              <span
                className={`mt-1 inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getRoleBadgeClass(
                  selectedUser.role
                )}`}
              >
                {getRoleLabel(selectedUser.role)}
              </span>
            </div>

            {selectedUser.role === ROLES.STORE_OWNER && (
              <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">
                  Store Owner Rating
                </p>
                <div className="mt-2">
                  <StarDisplay
                    value={selectedUser.rating}
                    count={selectedUser.totalRatings}
                    emptyText="No ratings submitted yet"
                  />
                </div>
                {selectedUser.stores?.length > 0 && (
                  <div className="mt-3 space-y-1.5 border-t border-amber-200/80 pt-3">
                    <p className="text-xs font-medium text-amber-900">Owned Stores:</p>
                    {selectedUser.stores.map((store) => (
                      <div key={store.id} className="flex items-center justify-between text-xs text-slate-700">
                        <span className="font-medium">{store.name}</span>
                        <StarDisplay value={store.averageRating} count={store.totalRatings} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
