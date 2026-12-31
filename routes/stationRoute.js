const express = require('express');
const router = express.Router();

const stationCtrl = require('../controllers/stationControllers');

// CRUD Stations
router.get('/', stationCtrl.getAllStations);
router.post('/', stationCtrl.createStations);
router.put('/:id', stationCtrl.updateStations);
router.delete('/:id', stationCtrl.deleteStations);

module.exports = router;