const express = require('express');
const router = express.Router();
const dashboardCtrl = require('../controller/dashboardController');
const { requireAuth } = require('../middleware/auth');
// Dashboard statistics routes
router.get('/stats',requireAuth , dashboardCtrl.getDashboardStats);
router.get('/quick-stats',requireAuth , dashboardCtrl.getQuickStats);

module.exports = router;