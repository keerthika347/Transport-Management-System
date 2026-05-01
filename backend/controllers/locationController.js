const LocationLog = require('../models/LocationLog');

// @desc    Get location history for a vehicle
// @route   GET /api/locations/vehicle/:vehicleId
exports.getVehicleLocations = async (req, res, next) => {
  try {
    const { limit = 50 } = req.query;

    const logs = await LocationLog.find({ vehicle: req.params.vehicleId })
      .sort('-timestamp')
      .limit(parseInt(limit));

    res.json({ success: true, count: logs.length, data: logs });
  } catch (error) {
    next(error);
  }
};

// @desc    Get location history for a trip
// @route   GET /api/locations/trip/:tripId
exports.getTripLocations = async (req, res, next) => {
  try {
    const logs = await LocationLog.find({ trip: req.params.tripId })
      .sort('timestamp');

    res.json({ success: true, count: logs.length, data: logs });
  } catch (error) {
    next(error);
  }
};

// @desc    Log location
// @route   POST /api/locations
exports.logLocation = async (req, res, next) => {
  try {
    const log = await LocationLog.create(req.body);
    res.status(201).json({ success: true, data: log });
  } catch (error) {
    next(error);
  }
};
