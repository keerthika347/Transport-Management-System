const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema({
  tripNumber: {
    type: String,
    unique: true
  },
  operator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  vehicle: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vehicle',
    required: [true, 'Vehicle is required']
  },
  driver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Driver',
    required: [true, 'Driver is required']
  },
  // Route details
  startLocation: {
    address: { type: String, required: true },
    latitude: { type: Number, default: 0 },
    longitude: { type: Number, default: 0 }
  },
  endLocation: {
    address: { type: String, required: true },
    latitude: { type: Number, default: 0 },
    longitude: { type: Number, default: 0 }
  },
  distance: {
    type: Number, // in km
    required: [true, 'Distance is required'],
    min: 0
  },
  estimatedDuration: {
    type: Number, // in minutes
    default: 0
  },
  optimizedRoute: {
    distance: Number,
    duration: Number,
    waypoints: [String],
    savings: Number
  },
  // Timing
  scheduledStart: {
    type: Date,
    required: [true, 'Scheduled start time is required']
  },
  scheduledEnd: {
    type: Date
  },
  actualStart: {
    type: Date
  },
  actualEnd: {
    type: Date
  },
  // Status
  status: {
    type: String,
    enum: ['Scheduled', 'Ongoing', 'Completed', 'Cancelled', 'Delayed'],
    default: 'Scheduled'
  },
  // Cargo/Passenger info
  cargoType: {
    type: String,
    default: 'General'
  },
  cargoWeight: {
    type: Number,
    default: 0
  },
  passengerCount: {
    type: Number,
    default: 0
  },
  // Payment
  payment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Payment'
  },
  fare: {
    type: Number,
    default: 0
  },
  notes: String,
  cancellationReason: String,
  driverNotes: String
}, { timestamps: true });

// Auto-generate trip number
tripSchema.pre('save', async function(next) {
  if (!this.tripNumber) {
    const count = await mongoose.model('Trip').countDocuments();
    this.tripNumber = `TRP-${String(count + 1).padStart(5, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Trip', tripSchema);
