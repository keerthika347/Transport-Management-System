const express = require('express');
const router = express.Router();
const { getPayments, getPayment, updatePayment, getPaymentStats } = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/stats', getPaymentStats);
router.get('/', getPayments);
router.get('/:id', getPayment);
router.put('/:id', authorize('admin', 'operator'), updatePayment);

module.exports = router;
