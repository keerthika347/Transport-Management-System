const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  transactionId: {
    type: String,
    unique: true
  },
  trip: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Trip',
    required: true
  },
  operator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  baseFare: {
    type: Number,
    required: true,
    min: 0
  },
  distanceCharge: {
    type: Number,
    default: 0
  },
  additionalCharges: {
    type: Number,
    default: 0
  },
  discount: {
    type: Number,
    default: 0
  },
  tax: {
    type: Number,
    default: 0
  },
  totalAmount: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    enum: ['Pending', 'Paid', 'Failed', 'Refunded', 'Partially Paid'],
    default: 'Pending'
  },
  paymentMethod: {
    type: String,
    enum: ['Cash', 'Card', 'Bank Transfer', 'Online', 'Cheque'],
    default: 'Cash'
  },
  paidAt: {
    type: Date
  },
  dueDate: {
    type: Date
  },
  invoiceNumber: {
    type: String,
    unique: true
  },
  notes: String,
  clientName: String,
  clientContact: String
}, { timestamps: true });

paymentSchema.pre('save', async function(next) {
  if (!this.transactionId) {
    const count = await mongoose.model('Payment').countDocuments();
    this.transactionId = `TXN-${Date.now()}-${String(count + 1).padStart(4, '0')}`;
    this.invoiceNumber = `INV-${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Payment', paymentSchema);
