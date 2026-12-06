const { z } = require('zod');
const { ratingSchema } = require('./common.validator');

const userStoresQuerySchema = z.object({
  name: z.string().trim().optional(),
  address: z.string().trim().optional(),
  sortBy: z.enum(['name', 'address', 'overallRating', 'userRating', 'createdAt']).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
});

const upsertRatingSchema = z.object({
  rating: ratingSchema,
});

module.exports = {
  userStoresQuerySchema,
  upsertRatingSchema,
};
