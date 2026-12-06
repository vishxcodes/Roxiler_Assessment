const express = require('express');
const { Role } = require('@prisma/client');
const storeController = require('../controllers/store.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const { validateBody, validateQuery } = require('../middlewares/validate.middleware');
const { userStoresQuerySchema, upsertRatingSchema } = require('../validators/store.validator');

const router = express.Router();

router.use(authenticate, authorize(Role.NORMAL_USER));

router.get('/', validateQuery(userStoresQuerySchema), storeController.listStores);
router.put('/:storeId/rating', validateBody(upsertRatingSchema), storeController.upsertRating);

module.exports = router;
