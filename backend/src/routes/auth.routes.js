const express = require('express');
const authController = require('../controllers/auth.controller');
const { authenticate } = require('../middlewares/auth.middleware');
const { validateBody } = require('../middlewares/validate.middleware');
const {
  registerSchema,
  loginSchema,
  updatePasswordSchema,
} = require('../validators/auth.validator');

const router = express.Router();

router.post('/register', validateBody(registerSchema), authController.register);
router.post('/login', validateBody(loginSchema), authController.login);
router.get('/me', authenticate, authController.getMe);
router.patch('/password', authenticate, validateBody(updatePasswordSchema), authController.updatePassword);
router.post('/logout', authenticate, authController.logout);

module.exports = router;
