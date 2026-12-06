const express = require('express');
const { Role } = require('@prisma/client');
const ownerController = require('../controllers/owner.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const { validateQuery } = require('../middlewares/validate.middleware');
const { ownerDashboardQuerySchema } = require('../validators/owner.validator');

const router = express.Router();

router.use(authenticate, authorize(Role.STORE_OWNER));

router.get('/dashboard', validateQuery(ownerDashboardQuerySchema), ownerController.getDashboard);

module.exports = router;
