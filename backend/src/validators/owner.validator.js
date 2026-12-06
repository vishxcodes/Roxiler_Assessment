const { z } = require('zod');

const ownerDashboardQuerySchema = z.object({
  sortBy: z.enum(['userName', 'userEmail', 'userAddress', 'storeName', 'rating', 'updatedAt']).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
});

module.exports = {
  ownerDashboardQuerySchema,
};
