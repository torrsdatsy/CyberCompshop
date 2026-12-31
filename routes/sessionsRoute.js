const express = require('express');
const router = express.Router();

const sessionCtrl = require('../controllers/sessionController');

// CRUD Sessions
router.get('/', sessionCtrl.getAllSessions);
router.post('/', sessionCtrl.startSessions);
router.put('/:id', sessionCtrl.completeSessions);

module.exports = router;