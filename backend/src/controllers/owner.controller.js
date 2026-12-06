const ownerService = require('../services/owner.service');

async function getDashboard(req, res, next) {
  try {
    const dashboard = await ownerService.getOwnerDashboard(req.user.id, req.query);
    res.status(200).json({ success: true, data: dashboard });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getDashboard,
};
