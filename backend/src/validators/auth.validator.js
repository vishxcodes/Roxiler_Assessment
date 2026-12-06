const { z } = require('zod');
const {
  userNameSchema,
  emailSchema,
  addressSchema,
  passwordSchema,
} = require('./common.validator');

const registerSchema = z.object({
  name: userNameSchema,
  email: emailSchema,
  address: addressSchema,
  password: passwordSchema,
});

const loginSchema = z.object({
  email: emailSchema,
  password: z.string({ required_error: 'Password is required' }).min(1, 'Password is required'),
});

const updatePasswordSchema = z.object({
  currentPassword: z
    .string({ required_error: 'Current password is required' })
    .min(1, 'Current password is required'),
  newPassword: passwordSchema,
});

module.exports = {
  registerSchema,
  loginSchema,
  updatePasswordSchema,
};
