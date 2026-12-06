import { useState } from 'react';
import Navbar from '../../components/Navbar';
import { updatePassword } from '../../api/authApi';
import { validatePassword } from '../../utils/validators';
import { extractApiError } from '../../utils/formatters';

export default function UpdatePasswordPage() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setSuccessMessage('');

    const nextErrors = {
      currentPassword: currentPassword ? '' : 'Current password is required',
      newPassword: validatePassword(newPassword),
      confirmPassword: confirmPassword === newPassword ? '' : 'Passwords do not match',
    };
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    setSubmitting(true);
    try {
      await updatePassword({ currentPassword, newPassword });
      setSuccessMessage('Password updated successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setServerError(extractApiError(err, 'Failed to update password.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <Navbar />
      <div className="page-container" style={{ maxWidth: '500px' }}>
        <div className="card">
          <h1 style={{ marginTop: 0, fontSize: '22px' }}>Update Password</h1>

          {serverError && <div className="alert-error">{serverError}</div>}
          {successMessage && <div className="alert-success">{successMessage}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label>Current Password</label>
              <input
                type="password"
                className="form-control"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
              {errors.currentPassword && (
                <div className="error-text">{errors.currentPassword}</div>
              )}
            </div>

            <div className="form-group">
              <label>New Password</label>
              <input
                type="password"
                className="form-control"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="8-16 chars, 1 uppercase, 1 special char"
              />
              {errors.newPassword && <div className="error-text">{errors.newPassword}</div>}
            </div>

            <div className="form-group">
              <label>Confirm New Password</label>
              <input
                type="password"
                className="form-control"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              {errors.confirmPassword && (
                <div className="error-text">{errors.confirmPassword}</div>
              )}
            </div>

            <button type="submit" disabled={submitting} className="btn btn-primary btn-full">
              {submitting ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
