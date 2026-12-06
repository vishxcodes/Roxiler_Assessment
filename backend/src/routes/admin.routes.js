const express = require('express');
const { Role } = require('@prisma/client');
const adminController = require('../controllers/admin.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const { validateBody, validateQuery } = require('../middlewares/validate.middleware');
const {
  createUserSchema,
  listUsersQuerySchema,
  createStoreSchema,
  listStoresQuerySchema,
} = require('../validators/admin.validator');

const router = express.Router();

router.use(authenticate, authorize(Role.SYSTEM_ADMIN));

router.get('/dashboard', adminController.getDashboard);
router.post('/users', validateBody(createUserSchema), adminController.createUser);
router.get('/users', validateQuery(listUsersQuerySchema), adminController.listUsers);
router.get('/users/:id', adminController.getUserDetails);
router.post('/stores', validateBody(createStoreSchema), adminController.createStore);
router.get('/stores', validateQuery(listStoresQuerySchema), adminController.listStores);

module.exports = router;
