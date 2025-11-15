const express = require('express');
const router = express.Router();
const productionCtrl = require('../controller/productionController');
const { requireAuth } = require('../middleware/auth');
// Animal routes
router.post('/animals',requireAuth , productionCtrl.createAnimal);
router.get('/animals',requireAuth , productionCtrl.getAnimals);
router.get('/animals/:id', requireAuth ,productionCtrl.getAnimal);
router.put('/animals/:id',requireAuth , productionCtrl.updateAnimal);
router.delete('/animals/:id',requireAuth , productionCtrl.deleteAnimal);

// Production entry routes
router.post('/entries',requireAuth , productionCtrl.addProduction);
router.put('/entries/:id',requireAuth , productionCtrl.updateProduction);
router.get('/entries',requireAuth , productionCtrl.getProduction);

// Statistics routes
router.get('/stats',requireAuth , productionCtrl.getProductionStats);
router.get('/summary/monthly',requireAuth , productionCtrl.getMonthlySummary);

module.exports = router;