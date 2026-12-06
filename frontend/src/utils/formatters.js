export const ROLES = {
  SYSTEM_ADMIN: 'SYSTEM_ADMIN',
  NORMAL_USER: 'NORMAL_USER',
  STORE_OWNER: 'STORE_OWNER',
};

export function getRoleLabel(role) {
  switch (role) {
    case ROLES.SYSTEM_ADMIN:
      return 'System Admin';
    case ROLES.STORE_OWNER:
      return 'Store Owner';
    case ROLES.NORMAL_USER:
      return 'Normal User';
    default:
      return role;
  }
}

export function getRoleBadgeClass(role) {
  switch (role) {
    case ROLES.SYSTEM_ADMIN:
      return 'badge badge-admin';
    case ROLES.STORE_OWNER:
      return 'badge badge-owner';
    case ROLES.NORMAL_USER:
      return 'badge badge-user';
    default:
      return 'badge';
  }
}

export function getDefaultRouteForRole(role) {
  switch (role) {
    case ROLES.SYSTEM_ADMIN:
      return '/admin/dashboard';
    case ROLES.STORE_OWNER:
      return '/owner/dashboard';
    case ROLES.NORMAL_USER:
    default:
      return '/stores';
  }
}

export function formatDate(dateString) {
  if (!dateString) return '-';
  return new Date(dateString).toLocaleDateString();
}

export function extractApiError(err, fallback = 'Something went wrong. Please try again.') {
  const data = err?.response?.data;
  if (data?.errors && Array.isArray(data.errors) && data.errors.length > 0) {
    return data.errors.map((e) => e.message).join('. ');
  }
  return data?.message || err?.message || fallback;
}
