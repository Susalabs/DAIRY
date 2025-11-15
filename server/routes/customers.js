// routes/customers.js
const express = require('express');
const router = express.Router();
const customerCtrl = require('../controller/customerController');
const simpleAutoCtrl = require('../controller/simpleAutoController');
const { requireAuth } = require('../middleware/auth');

router.post('/', requireAuth ,customerCtrl.createCustomer);
router.get('/', requireAuth ,customerCtrl.listCustomers);
router.get('/:id', requireAuth ,customerCtrl.getCustomer);
router.put('/:id', requireAuth ,customerCtrl.updateCustomer);
router.delete('/:id',requireAuth , customerCtrl.deleteCustomer);
router.patch('/:id/status', requireAuth ,customerCtrl.toggleCustomerStatus);

// Simple auto entry routes
router.post('/:customerId/auto/start',requireAuth , simpleAutoCtrl.startAutoEntry);
router.post('/:customerId/auto/stop', requireAuth ,simpleAutoCtrl.stopAutoEntry);
router.get('/:customerId/auto/status', requireAuth ,simpleAutoCtrl.getAutoStatus);
router.post('/:customerId/auto/absent', requireAuth ,simpleAutoCtrl.markAbsentToday);
router.get('/:customerId/auto/calendar', requireAuth ,simpleAutoCtrl.getCalendarData);
router.get('/:customerId/auto/reports',requireAuth , simpleAutoCtrl.getMonthlyReports);

module.exports = router;
