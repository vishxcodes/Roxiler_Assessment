const { z } = require('zod');

const userNameSchema = z
  .string({ required_error: 'Name is required' })
  .trim()
  .min(20, 'Name must be at least 20 characters')
  .max(60, 'Name must be at most 60 characters');

const storeNameSchema = z
  .string({ required_error: 'Store name is required' })
  .trim()
  .min(2, 'Store name must be at least 2 characters')
  .max(60, 'Store name must be at most 60 characters');

const emailSchema = z
  .string({ required_error: 'Email is required' })
  .trim()
  .toLowerCase()
  .email('Please provide a valid email address')
  .max(255, 'Email must be at most 255 characters');

const addressSchema = z
  .string({ required_error: 'Address is required' })
  .trim()
  .min(1, 'Address is required')
  .max(400, 'Address must be at most 400 characters');

const passwordSchema = z
  .string({ required_error: 'Password is required' })
  .min(8, 'Password must be between 8 and 16 characters')
  .max(16, 'Password must be between 8 and 16 characters')
  .regex(/[A-Z]/, 'Password must include at least one uppercase letter')
  .regex(/[^A-Za-z0-9]/, 'Password must include at least one special character');

const ratingSchema = z.coerce
  .number({ invalid_type_error: 'Rating must be a number' })
  .int('Rating must be a whole number')
  .min(1, 'Rating must be between 1 and 5')
  .max(5, 'Rating must be between 1 and 5');

module.exports = {
  userNameSchema,
  storeNameSchema,
  emailSchema,
  addressSchema,
  passwordSchema,
  ratingSchema,
};
