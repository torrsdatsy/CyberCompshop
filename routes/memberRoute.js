const express = require('express');
const router = express.Router();

const memberCtrl = require('../controllers/memberControllers');

// CRUD Members
router.get('/', memberCtrl.getAllMembers);
router.post('/', memberCtrl.createMembers);
router.post('/login', memberCtrl.login);
router.put('/:id', memberCtrl.updateMembers);
router.delete('/:id', memberCtrl.deleteMembers);

module.exports = router;