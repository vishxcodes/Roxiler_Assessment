import { useCallback, useEffect, useState } from 'react';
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

  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState(INITIAL_USER_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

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
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'address', label: 'Address', sortable: true },
    {
      key: 'role',
      label: 'Role',
      sortable: true,
      render: (row) => (
        <span className={getRoleBadgeClass(row.role)}>{getRoleLabel(row.role)}</span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <button
          type="button"
          onClick={() => handleOpenDetails(row.id)}
          className="btn btn-secondary btn-sm"
        >
          View Details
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
            <h1>Users</h1>
            <p className="page-subtitle">Manage and filter platform users</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setForm(INITIAL_USER_FORM);
              setFormErrors({});
              setSubmitError('');
              setAddOpen(true);
            }}
            className="btn btn-primary"
          >
            + Add User
          </button>
        </div>

        <form onSubmit={handleApplyFilters} className="filter-bar">
          <input
            type="text"
            className="form-control"
            value={filters.name}
            onChange={(e) => setFilters({ ...filters, name: e.target.value })}
            placeholder="Filter by Name"
          />
          <input
            type="text"
            className="form-control"
            value={filters.email}
            onChange={(e) => setFilters({ ...filters, email: e.target.value })}
            placeholder="Filter by Email"
          />
          <input
            type="text"
            className="form-control"
            value={filters.address}
            onChange={(e) => setFilters({ ...filters, address: e.target.value })}
            placeholder="Filter by Address"
          />
          <select
            className="form-control"
            value={filters.role}
            onChange={(e) => setFilters({ ...filters, role: e.target.value })}
          >
            <option value="">All Roles</option>
            <option value={ROLES.NORMAL_USER}>Normal User</option>
            <option value={ROLES.SYSTEM_ADMIN}>System Admin</option>
            <option value={ROLES.STORE_OWNER}>Store Owner</option>
          </select>
          <div className="filter-actions">
            <button type="submit" className="btn btn-primary">
              Search
            </button>
            <button type="button" onClick={handleResetFilters} className="btn btn-secondary">
              Reset
            </button>
          </div>
        </form>

        {error && <div className="alert-error">{error}</div>}

        <SortableTable
          columns={columns}
          rows={users}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={handleSort}
          loading={loading}
          emptyMessage="No users found."
        />
      </div>

      <Modal isOpen={addOpen} onClose={() => setAddOpen(false)} title="Add New User">
        {submitError && <div className="alert-error">{submitError}</div>}
        <form onSubmit={handleCreateUser} noValidate>
          <div className="form-group">
            <div className="label-row">
              <label>Name</label>
              <span className="char-count">{form.name.trim().length}/60 (min 20)</span>
            </div>
            <input
              type="text"
              className="form-control"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="20 to 60 characters"
            />
            {formErrors.name && <div className="error-text">{formErrors.name}</div>}
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              className="form-control"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="user@example.com"
            />
            {formErrors.email && <div className="error-text">{formErrors.email}</div>}
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              className="form-control"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="8-16 chars, 1 uppercase, 1 special char"
            />
            {formErrors.password && <div className="error-text">{formErrors.password}</div>}
          </div>

          <div className="form-group">
            <div className="label-row">
              <label>Address</label>
              <span className="char-count">{form.address.trim().length}/400</span>
            </div>
            <textarea
              rows={2}
              className="form-control"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Max 400 characters"
            />
            {formErrors.address && <div className="error-text">{formErrors.address}</div>}
          </div>

          <div className="form-group">
            <label>Role</label>
            <select
              className="form-control"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              <option value={ROLES.NORMAL_USER}>Normal User</option>
              <option value={ROLES.SYSTEM_ADMIN}>System Admin</option>
              <option value={ROLES.STORE_OWNER}>Store Owner</option>
            </select>
          </div>

          <div className="modal-footer">
            <button type="button" onClick={() => setAddOpen(false)} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn btn-primary">
              {submitting ? 'Saving...' : 'Create User'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={detailsOpen} onClose={() => setDetailsOpen(false)} title="User Details">
        {detailsLoading ? (
          <div className="loading-center">Loading details...</div>
        ) : selectedUser?.error ? (
          <div className="alert-error">{selectedUser.error}</div>
        ) : selectedUser ? (
          <div>
            <div className="detail-row">
              <span className="detail-label">Name</span>
              {selectedUser.name}
            </div>
            <div className="detail-row">
              <span className="detail-label">Email</span>
              {selectedUser.email}
            </div>
            <div className="detail-row">
              <span className="detail-label">Address</span>
              {selectedUser.address}
            </div>
            <div className="detail-row">
              <span className="detail-label">Role</span>
              <span className={getRoleBadgeClass(selectedUser.role)}>
                {getRoleLabel(selectedUser.role)}
              </span>
            </div>

            {selectedUser.role === ROLES.STORE_OWNER && (
              <div className="sub-box" style={{ marginTop: '14px' }}>
                <p className="sub-box-title">Store Owner Rating</p>
                <StarDisplay
                  value={selectedUser.rating}
                  count={selectedUser.totalRatings}
                  emptyText="No ratings yet"
                />
                {selectedUser.stores?.length > 0 && (
                  <div style={{ marginTop: '10px', fontSize: '13px' }}>
                    <strong>Owned Stores:</strong>
                    <ul style={{ margin: '6px 0 0 18px', padding: 0 }}>
                      {selectedUser.stores.map((store) => (
                        <li key={store.id}>
                          {store.name} -{' '}
                          <StarDisplay value={store.averageRating} count={store.totalRatings} />
                        </li>
                      ))}
                    </ul>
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
