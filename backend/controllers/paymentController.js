const Payment = require('../models/Payment');
const Trip = require('../models/Trip');

// @desc    Get all payments
// @route   GET /api/payments
exports.getPayments = async (req, res, next) => {
  try {
    let query = {};

    if (req.user.role !== 'admin') {
      query.operator = req.user.id;
    }

    if (req.query.status) query.status = req.query.status;

    const payments = await Payment.find(query)
      .populate({
        path: 'trip',
        select: 'tripNumber startLocation endLocation distance status scheduledStart',
        populate: [
          { path: 'vehicle', select: 'registrationNumber make model' },
          { path: 'driver', select: 'name phone' }
        ]
      })
      .sort('-createdAt');

    // Calculate totals
    const totalRevenue = payments
      .filter(p => p.status === 'Paid')
      .reduce((sum, p) => sum + p.totalAmount, 0);

    const pendingAmount = payments
      .filter(p => p.status === 'Pending')
      .reduce((sum, p) => sum + p.totalAmount, 0);

    res.json({
      success: true,
      count: payments.length,
      totalRevenue: +totalRevenue.toFixed(2),
      pendingAmount: +pendingAmount.toFixed(2),
      data: payments
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single payment
// @route   GET /api/payments/:id
exports.getPayment = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate({
        path: 'trip',
        populate: [
          { path: 'vehicle', select: 'registrationNumber make model' },
          { path: 'driver', select: 'name phone' }
        ]
      });

    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment not found' });
    }

    res.json({ success: true, data: payment });
  } catch (error) {
    next(error);
  }
};

// @desc    Update payment status
// @route   PUT /api/payments/:id
exports.updatePayment = async (req, res, next) => {
  try {
    let payment = await Payment.findById(req.params.id);
    if (!payment) {
      return res.status(404).json({ success: false, message: 'Payment not found' });
    }

    if (req.body.status === 'Paid' && payment.status !== 'Paid') {
      req.body.paidAt = Date.now();
    }

    payment = await Payment.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.json({ success: true, data: payment, message: 'Payment updated successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get revenue stats
// @route   GET /api/payments/stats
exports.getPaymentStats = async (req, res, next) => {
  try {
    let matchQuery = {};
    if (req.user.role !== 'admin') {
      matchQuery.operator = req.user._id;
    }

    const stats = await Payment.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: { $month: '$createdAt' },
          totalAmount: { $sum: '$totalAmount' },
          paidAmount: {
            $sum: { $cond: [{ $eq: ['$status', 'Paid'] }, '$totalAmount', 0] }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id': 1 } }
    ]);

    res.json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
};
