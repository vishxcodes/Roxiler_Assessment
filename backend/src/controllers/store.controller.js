const storeService = require('../services/store.service');
const AppError = require('../utils/appError');

async function listStores(req, res, next) {
  try {
    const stores = await storeService.listStoresForUser(req.user.id, req.query);
    res.status(200).json({ success: true, data: { stores } });
  } catch (err) {
    next(err);
  }
}

async function upsertRating(req, res, next) {
  try {
    const storeId = Number(req.params.storeId);
    if (!Number.isInteger(storeId) || storeId <= 0) {
      throw new AppError('Invalid store ID.', 400);
    }
    const result = await storeService.upsertStoreRating(req.user.id, storeId, req.body.rating);
    res.status(200).json({
      success: true,
      message: 'Rating saved successfully.',
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listStores,
  upsertRating,
};
