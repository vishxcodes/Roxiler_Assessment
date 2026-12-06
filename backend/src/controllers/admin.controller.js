const adminService = require('../services/admin.service');
const AppError = require('../utils/appError');

async function getDashboard(req, res, next) {
  try {
    const stats = await adminService.getDashboardStats();
    res.status(200).json({ success: true, data: stats });
  } catch (err) {
    next(err);
  }
}

async function createUser(req, res, next) {
  try {
    const user = await adminService.createUser(req.body);
    res.status(201).json({
      success: true,
      message: 'User created successfully.',
      data: { user },
    });
  } catch (err) {
    next(err);
  }
}

async function listUsers(req, res, next) {
  try {
    const users = await adminService.listUsers(req.query);
    res.status(200).json({ success: true, data: { users } });
  } catch (err) {
    next(err);
  }
}

async function getUserDetails(req, res, next) {
  try {
    const userId = Number(req.params.id);
    if (!Number.isInteger(userId) || userId <= 0) {
      throw new AppError('Invalid user ID.', 400);
    }
    const user = await adminService.getUserDetails(userId);
    res.status(200).json({ success: true, data: { user } });
  } catch (err) {
    next(err);
  }
}

async function createStore(req, res, next) {
  try {
    const store = await adminService.createStore(req.body);
    res.status(201).json({
      success: true,
      message: 'Store created successfully.',
      data: { store },
    });
  } catch (err) {
    next(err);
  }
}

async function listStores(req, res, next) {
  try {
    const stores = await adminService.listStores(req.query);
    res.status(200).json({ success: true, data: { stores } });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getDashboard,
  createUser,
  listUsers,
  getUserDetails,
  createStore,
  listStores,
};
