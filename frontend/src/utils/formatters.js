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
      return 'bg-purple-100 text-purple-800 border-purple-200';
    case ROLES.STORE_OWNER:
      return 'bg-amber-100 text-amber-800 border-amber-200';
    case ROLES.NORMAL_USER:
      return 'bg-sky-100 text-sky-800 border-sky-200';
    default:
      return 'bg-slate-100 text-slate-800 border-slate-200';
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
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function extractApiError(err, fallback = 'Something went wrong. Please try again.') {
  const data = err?.response?.data;
  if (data?.errors && Array.isArray(data.errors) && data.errors.length > 0) {
    return data.errors.map((e) => e.message).join('. ');
  }
  return data?.message || err?.message || fallback;
}
