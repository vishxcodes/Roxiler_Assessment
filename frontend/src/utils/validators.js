const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateUserName(value) {
  const trimmed = (value || '').trim();
  if (!trimmed) return 'Name is required';
  if (trimmed.length < 20) return `Name must be at least 20 characters (currently ${trimmed.length})`;
  if (trimmed.length > 60) return `Name must be at most 60 characters (currently ${trimmed.length})`;
  return '';
}

export function validateStoreName(value) {
  const trimmed = (value || '').trim();
  if (!trimmed) return 'Store name is required';
  if (trimmed.length < 2) return 'Store name must be at least 2 characters';
  if (trimmed.length > 60) return `Store name must be at most 60 characters (currently ${trimmed.length})`;
  return '';
}

export function validateEmail(value) {
  const trimmed = (value || '').trim();
  if (!trimmed) return 'Email is required';
  if (!EMAIL_REGEX.test(trimmed)) return 'Please enter a valid email address';
  if (trimmed.length > 255) return 'Email must be at most 255 characters';
  return '';
}

export function validateAddress(value) {
  const trimmed = (value || '').trim();
  if (!trimmed) return 'Address is required';
  if (trimmed.length > 400) return `Address must be at most 400 characters (currently ${trimmed.length})`;
  return '';
}

export function validatePassword(value) {
  const pwd = value || '';
  if (!pwd) return 'Password is required';
  if (pwd.length < 8 || pwd.length > 16) {
    return 'Password must be between 8 and 16 characters';
  }
  if (!/[A-Z]/.test(pwd)) {
    return 'Password must include at least one uppercase letter';
  }
  if (!/[^A-Za-z0-9]/.test(pwd)) {
    return 'Password must include at least one special character';
  }
  return '';
}
