import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  validateAddress,
  validateEmail,
  validatePassword,
  validateUserName,
} from '../../utils/validators';
import { extractApiError, getDefaultRouteForRole } from '../../utils/formatters';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const nextErrors = {
      name: validateUserName(name),
      email: validateEmail(email),
      address: validateAddress(address),
      password: validatePassword(password),
    };
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    setSubmitting(true);
    try {
      const user = await register({
        name: name.trim(),
        email: email.trim(),
        address: address.trim(),
        password,
      });
      navigate(getDefaultRouteForRole(user.role), { replace: true });
    } catch (err) {
      setServerError(extractApiError(err, 'Registration failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card" style={{ maxWidth: '460px' }}>
        <h1>Register</h1>
        <p className="auth-subtitle">Create a Normal User Account</p>

        {serverError && <div className="alert-error">{serverError}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <div className="label-row">
              <label>Name</label>
              <span className="char-count">{name.trim().length}/60 (min 20)</span>
            </div>
            <input
              type="text"
              className="form-control"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter full name (20-60 characters)"
            />
            {errors.name && <div className="error-text">{errors.name}</div>}
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              className="form-control"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email"
            />
            {errors.email && <div className="error-text">{errors.email}</div>}
          </div>

          <div className="form-group">
            <div className="label-row">
              <label>Address</label>
              <span className="char-count">{address.trim().length}/400</span>
            </div>
            <textarea
              rows={3}
              className="form-control"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Enter address (max 400 characters)"
            />
            {errors.address && <div className="error-text">{errors.address}</div>}
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type={showPassword ? 'text' : 'password'}
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="8-16 chars, 1 uppercase, 1 special char"
            />
            <label className="checkbox-row" style={{ fontWeight: 'normal' }}>
              <input
                type="checkbox"
                checked={showPassword}
                onChange={(e) => setShowPassword(e.target.checked)}
              />
              Show password
            </label>
            <div className="helper-text">
              Must be 8-16 characters with at least 1 uppercase letter and 1 special character.
            </div>
            {errors.password && <div className="error-text">{errors.password}</div>}
          </div>

          <button type="submit" disabled={submitting} className="btn btn-primary btn-full">
            {submitting ? 'Registering...' : 'Sign Up'}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account? <Link to="/login">Login here</Link>
        </div>
      </div>
    </div>
  );
}
