const { z } = require('zod');
const { Role } = require('@prisma/client');
const {
  userNameSchema,
  storeNameSchema,
  emailSchema,
  addressSchema,
  passwordSchema,
} = require('./common.validator');

const createUserSchema = z.object({
  name: userNameSchema,
  email: emailSchema,
  password: passwordSchema,
  address: addressSchema,
  role: z.enum([Role.NORMAL_USER, Role.SYSTEM_ADMIN, Role.STORE_OWNER], {
    errorMap: () => ({ message: 'Role must be NORMAL_USER, SYSTEM_ADMIN, or STORE_OWNER' }),
  }),
});

const listUsersQuerySchema = z.object({
  name: z.string().trim().optional(),
  email: z.string().trim().optional(),
  address: z.string().trim().optional(),
  role: z
    .union([
      z.enum([Role.NORMAL_USER, Role.SYSTEM_ADMIN, Role.STORE_OWNER]),
      z.literal(''),
    ])
    .optional(),
  sortBy: z.enum(['name', 'email', 'address', 'role', 'createdAt']).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
});

const createStoreSchema = z
  .object({
    name: storeNameSchema,
    email: emailSchema,
    address: addressSchema,
    ownerId: z.coerce.number().int().positive().optional(),
    owner: z
      .object({
        name: userNameSchema,
        email: emailSchema,
        password: passwordSchema,
        address: addressSchema,
      })
      .optional(),
  })
  .refine((data) => Boolean(data.ownerId) !== Boolean(data.owner), {
    message: 'Provide either an existing ownerId or new owner details (not both).',
    path: ['ownerId'],
  });

const listStoresQuerySchema = z.object({
  name: z.string().trim().optional(),
  email: z.string().trim().optional(),
  address: z.string().trim().optional(),
  sortBy: z.enum(['name', 'email', 'address', 'rating', 'createdAt']).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
});

module.exports = {
  createUserSchema,
  listUsersQuerySchema,
  createStoreSchema,
  listStoresQuerySchema,
};
