// routes/adminRoutes.js
const express = require('express');
const router = express.Router();
const adminCtrl = require('../controller/adminController');
const { requireAuth } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.post('/register', validate(['name', 'email', 'password']), adminCtrl.registerAdmin);
router.post('/login', validate(['email', 'password']), adminCtrl.loginAdmin);
router.post('/refresh', adminCtrl.refresh);
router.post('/logout', adminCtrl.logout);
router.get('/me', requireAuth, adminCtrl.me);

module.exports = router;
