import { useCallback, useEffect, useState } from 'react';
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
  ownerMode: 'new',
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
      const owners = await getAdminUsers({
        role: ROLES.STORE_OWNER,
        sortBy: 'name',
        sortOrder: 'asc',
      });
      setStoreOwners(owners);
    } catch {
      // ignore silently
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
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'address', label: 'Address', sortable: true },
    {
      key: 'rating',
      label: 'Rating',
      sortable: true,
      render: (row) => <StarDisplay value={row.rating} count={row.totalRatings} />,
    },
    {
      key: 'owner',
      label: 'Owner',
      render: (row) => row.owner?.name || '-',
    },
  ];

  return (
    <div>
      <Navbar />
      <div className="page-container">
        <div className="page-header">
          <div>
            <h1>Stores</h1>
            <p className="page-subtitle">View and add registered stores</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setForm(INITIAL_STORE_FORM);
              setFormErrors({});
              setSubmitError('');
              setAddOpen(true);
            }}
            className="btn btn-primary"
          >
            + Add Store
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
          rows={stores}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={handleSort}
          loading={loading}
          emptyMessage="No stores found."
        />
      </div>

      <Modal isOpen={addOpen} onClose={() => setAddOpen(false)} title="Add New Store">
        {submitError && <div className="alert-error">{submitError}</div>}
        <form onSubmit={handleCreateStore} noValidate>
          <div className="sub-box">
            <p className="sub-box-title">Store Details</p>

            <div className="form-group">
              <label>Store Name</label>
              <input
                type="text"
                className="form-control"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="2 to 60 characters"
              />
              {formErrors.name && <div className="error-text">{formErrors.name}</div>}
            </div>

            <div className="form-group">
              <label>Store Email</label>
              <input
                type="email"
                className="form-control"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="store@example.com"
              />
              {formErrors.email && <div className="error-text">{formErrors.email}</div>}
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Store Address</label>
              <textarea
                rows={2}
                className="form-control"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Max 400 characters"
              />
              {formErrors.address && <div className="error-text">{formErrors.address}</div>}
            </div>
          </div>

          <div className="sub-box">
            <p className="sub-box-title">Store Owner</p>
            <div style={{ display: 'flex', gap: '12px', marginBottom: '12px', fontSize: '14px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <input
                  type="radio"
                  name="ownerMode"
                  checked={form.ownerMode === 'new'}
                  onChange={() => setForm({ ...form, ownerMode: 'new' })}
                />
                Create New Owner
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <input
                  type="radio"
                  name="ownerMode"
                  checked={form.ownerMode === 'existing'}
                  onChange={() => setForm({ ...form, ownerMode: 'existing' })}
                />
                Select Existing Owner
              </label>
            </div>

            {form.ownerMode === 'existing' ? (
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Existing Store Owner</label>
                <select
                  className="form-control"
                  value={form.ownerId}
                  onChange={(e) => setForm({ ...form, ownerId: e.target.value })}
                >
                  <option value="">-- Select Store Owner --</option>
                  {storeOwners.map((owner) => (
                    <option key={owner.id} value={owner.id}>
                      {owner.name} ({owner.email})
                    </option>
                  ))}
                </select>
                {formErrors.ownerId && <div className="error-text">{formErrors.ownerId}</div>}
              </div>
            ) : (
              <div>
                <div className="form-group">
                  <div className="label-row">
                    <label>Owner Name</label>
                    <span className="char-count">{form.ownerName.trim().length}/60 (min 20)</span>
                  </div>
                  <input
                    type="text"
                    className="form-control"
                    value={form.ownerName}
                    onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
                    placeholder="20 to 60 characters"
                  />
                  {formErrors.ownerName && <div className="error-text">{formErrors.ownerName}</div>}
                </div>

                <div className="form-group">
                  <label>Owner Email</label>
                  <input
                    type="email"
                    className="form-control"
                    value={form.ownerEmail}
                    onChange={(e) => setForm({ ...form, ownerEmail: e.target.value })}
                    placeholder="owner@example.com"
                  />
                  {formErrors.ownerEmail && <div className="error-text">{formErrors.ownerEmail}</div>}
                </div>

                <div className="form-group">
                  <label>Owner Password</label>
                  <input
                    type="password"
                    className="form-control"
                    value={form.ownerPassword}
                    onChange={(e) => setForm({ ...form, ownerPassword: e.target.value })}
                    placeholder="8-16 chars, 1 uppercase, 1 special char"
                  />
                  {formErrors.ownerPassword && (
                    <div className="error-text">{formErrors.ownerPassword}</div>
                  )}
                </div>

                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Owner Address</label>
                  <textarea
                    rows={2}
                    className="form-control"
                    value={form.ownerAddress}
                    onChange={(e) => setForm({ ...form, ownerAddress: e.target.value })}
                    placeholder="Max 400 characters"
                  />
                  {formErrors.ownerAddress && (
                    <div className="error-text">{formErrors.ownerAddress}</div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="modal-footer">
            <button type="button" onClick={() => setAddOpen(false)} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn btn-primary">
              {submitting ? 'Saving...' : 'Create Store'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
