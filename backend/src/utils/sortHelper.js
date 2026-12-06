/**
 * Validates sortBy and sortOrder against an allowlist to prevent arbitrary field injection.
 */
function resolveSort(sortBy, sortOrder, allowedFields, defaultField = 'createdAt', defaultOrder = 'desc') {
  const field = allowedFields.includes(sortBy) ? sortBy : defaultField;
  const normalizedOrder = String(sortOrder || defaultOrder).toLowerCase();
  const order = normalizedOrder === 'asc' || normalizedOrder === 'desc' ? normalizedOrder : defaultOrder;
  return { field, order };
}

/**
 * Sorts an array of DTO objects in memory by a resolved field and order.
 * Useful when sorting by computed aggregates such as average rating.
 */
function sortItems(items, field, order = 'asc') {
  const direction = order === 'desc' ? -1 : 1;
  return [...items].sort((a, b) => {
    const valA = a[field];
    const valB = b[field];

    if (valA == null && valB == null) return 0;
    if (valA == null) return 1;
    if (valB == null) return -1;

    if (typeof valA === 'number' && typeof valB === 'number') {
      return (valA - valB) * direction;
    }

    if (valA instanceof Date && valB instanceof Date) {
      return (valA.getTime() - valB.getTime()) * direction;
    }

    return String(valA).localeCompare(String(valB), undefined, { sensitivity: 'base' }) * direction;
  });
}

module.exports = {
  resolveSort,
  sortItems,
};
