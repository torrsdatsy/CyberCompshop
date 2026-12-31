/*const express = require('express');
const router = express.Router();

const stationCtrl = require('../controllers/stationControllers');
const memberCtrl = require('../controllers/memberControllers');
const sessionCtrl = require('../controllers/sessionController');
const gameCtrl = require('../controllers/gameController');
const topupCtrl = require('../controllers/topupController');

// CRUD Stations
router.get('/stations', stationCtrl.getAllStations);
router.post('/stations', stationCtrl.createStations);
router.put('/stations/:id', stationCtrl.updateStations);
router.delete('stations/:id', stationCtrl.deleteStations); 

// CRUD Members
router.get('/members', memberCtrl.getAllMembers);
router.post('/members', memberCtrl.createMembers);
router.put('/members/:id', memberCtrl.updateMembers);
router.delete('/members/:id', memberCtrl.deleteMembers);

// CRUD Sessions
router.get('/sessions', sessionCtrl.getAllSessions);
router.post('/sessions', sessionCtrl.startSessions);
router.put('/sessions/:id', sessionCtrl.completeSessions);

// Game Catalog + RAWG Integration
router.get('/games/search-external', gameCtrl.searchExternalGames);
router.post('/games', gameCtrl.addGameToShop);

router.post('topup/checkout', topupCtrl.initiateTopUp);
router.post('webhooks/paymongo', topupCtrl.handlePayMongoWebhook);

module.exports = router;*/