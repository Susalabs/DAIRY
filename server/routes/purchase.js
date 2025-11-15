const express = require('express');
const router = express.Router();
const purchaseCtrl = require('../controller/purchaseController');
const { requireAuth } = require('../middleware/auth');
// Vendor routes
router.post('/vendors',requireAuth, purchaseCtrl.createVendor);
router.get('/vendors',requireAuth, purchaseCtrl.getVendors);
router.put('/vendors/:id',requireAuth, purchaseCtrl.updateVendor);
router.delete('/vendors/:id',requireAuth, purchaseCtrl.deleteVendor);

// Purchase item routes
router.post('/items',requireAuth, purchaseCtrl.createPurchaseItem);
router.get('/items',requireAuth, purchaseCtrl.getPurchaseItems);

// Purchase order routes
router.post('/orders', requireAuth,purchaseCtrl.createPurchaseOrder);
router.get('/orders',requireAuth, purchaseCtrl.getPurchaseOrders);
router.get('/orders/:id',requireAuth, purchaseCtrl.getPurchaseOrder);
router.put('/orders/:id/status', purchaseCtrl.updatePurchaseOrderStatus);

// Statistics routes
router.get('/stats/monthly',requireAuth, purchaseCtrl.getMonthlyStats);
router.get('/stats/vendors', requireAuth, purchaseCtrl.getVendorStats);

module.exports = router;