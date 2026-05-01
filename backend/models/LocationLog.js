const mongoose = require('mongoose');

const locationLogSchema = new mongoose.Schema({
  vehicle: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vehicle',
    required: true
  },
  trip: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Trip',
    default: null
  },
  driver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Driver',
    default: null
  },
  latitude: {
    type: Number,
    required: true
  },
  longitude: {
    type: Number,
    required: true
  },
  address: {
    type: String,
    default: ''
  },
  speed: {
    type: Number,
    default: 0  // km/h
  },
  heading: {
    type: Number,
    default: 0  // degrees
  },
  altitude: {
    type: Number,
    default: 0
  },
  accuracy: {
    type: Number,
    default: 0
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

// Index for efficient queries
locationLogSchema.index({ vehicle: 1, timestamp: -1 });
locationLogSchema.index({ trip: 1, timestamp: 1 });

module.exports = mongoose.model('LocationLog', locationLogSchema);
