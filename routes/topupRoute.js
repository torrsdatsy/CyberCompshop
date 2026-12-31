const express = require('express');
const router = express.Router();

const topupCtrl = require('../controllers/topupController');

router.get('/', topupCtrl.getTopupHistory);
router.post('/create-checkout-session', topupCtrl.initiateTopUp);
router.post('/verify/:sessionId', topupCtrl.verifyStripeSession);
router.put('/:id', topupCtrl.updateTopup);
router.delete('/member/:memberId', topupCtrl.deleteMemberTopups);
router.delete('/:id', topupCtrl.deleteTopup);


module.exports = router;