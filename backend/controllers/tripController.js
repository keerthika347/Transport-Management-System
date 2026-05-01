const Trip = require('../models/Trip');
const Vehicle = require('../models/Vehicle');
const Driver = require('../models/Driver');
const Payment = require('../models/Payment');

// Basic route optimization: simulate shortest path calculation
const optimizeRoute = (distance) => {
  const optimizedDistance = +(distance * 0.92).toFixed(2); // 8% savings
  const duration = Math.round((optimizedDistance / 60) * 60); // ~60 km/h avg
  const savings = +(distance - optimizedDistance).toFixed(2);
  return {
    distance: optimizedDistance,
    duration,
    savings,
    waypoints: ['Via Highway', 'Optimized Path']
  };
};

// @desc    Get all trips
// @route   GET /api/trips
exports.getTrips = async (req, res, next) => {
  try {
    let query = {};

    if (req.user.role !== 'admin') {
      query.operator = req.user.id;
    }

    if (req.query.status) query.status = req.query.status;

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const total = await Trip.countDocuments(query);
    const trips = await Trip.find(query)
      .populate('vehicle', 'registrationNumber make model type')
      .populate('driver', 'name phone licenseNumber')
      .populate('payment', 'status totalAmount transactionId')
      .sort('-createdAt')
      .skip(skip)
      .limit(limit);

    res.json({
      success: true,
      count: trips.length,
      total,
      pages: Math.ceil(total / limit),
      currentPage: page,
      data: trips
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single trip
// @route   GET /api/trips/:id
exports.getTrip = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id)
      .populate('vehicle', 'registrationNumber make model type currentLocation')
      .populate('driver', 'name phone licenseNumber rating')
      .populate('payment');

    if (!trip) {
      return res.status(404).json({ success: false, message: 'Trip not found' });
    }

    res.json({ success: true, data: trip });
  } catch (error) {
    next(error);
  }
};

// @desc    Create trip
// @route   POST /api/trips
exports.createTrip = async (req, res, next) => {
  try {
    req.body.operator = req.user.id;

    // Validate vehicle availability
    const vehicle = await Vehicle.findById(req.body.vehicle);
    if (!vehicle) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }
    if (vehicle.status === 'In Trip') {
      return res.status(400).json({ success: false, message: 'Vehicle is already on a trip' });
    }

    // Validate driver availability
    const driver = await Driver.findById(req.body.driver);
    if (!driver) {
      return res.status(404).json({ success: false, message: 'Driver not found' });
    }
    if (driver.status === 'On Trip') {
      return res.status(400).json({ success: false, message: 'Driver is already on a trip' });
    }

    // Calculate optimized route
    if (req.body.distance) {
      req.body.optimizedRoute = optimizeRoute(req.body.distance);
      req.body.estimatedDuration = req.body.optimizedRoute.duration;
    }

    // Calculate fare: base 500 + 15 per km
    req.body.fare = +(500 + (req.body.distance || 0) * 15).toFixed(2);

    const trip = await Trip.create(req.body);

    // Create associated payment
    const payment = await Payment.create({
      trip: trip._id,
      operator: req.user.id,
      baseFare: 500,
      distanceCharge: +((req.body.distance || 0) * 15).toFixed(2),
      totalAmount: req.body.fare,
      status: 'Pending',
      clientName: req.body.clientName,
      clientContact: req.body.clientContact,
      dueDate: req.body.scheduledEnd || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    });

    // Link payment to trip
    await Trip.findByIdAndUpdate(trip._id, { payment: payment._id });

    const populatedTrip = await Trip.findById(trip._id)
      .populate('vehicle', 'registrationNumber make model')
      .populate('driver', 'name phone')
      .populate('payment');

    res.status(201).json({ success: true, data: populatedTrip, message: 'Trip created successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Update trip
// @route   PUT /api/trips/:id
exports.updateTrip = async (req, res, next) => {
  try {
    let trip = await Trip.findById(req.params.id);
    if (!trip) {
      return res.status(404).json({ success: false, message: 'Trip not found' });
    }

    // Handle status transitions
    if (req.body.status) {
      if (req.body.status === 'Ongoing' && trip.status === 'Scheduled') {
        req.body.actualStart = Date.now();
        await Vehicle.findByIdAndUpdate(trip.vehicle, { status: 'In Trip' });
        await Driver.findByIdAndUpdate(trip.driver, { status: 'On Trip' });
      }

      if (req.body.status === 'Completed' && trip.status === 'Ongoing') {
        req.body.actualEnd = Date.now();
        await Vehicle.findByIdAndUpdate(trip.vehicle, { status: 'Available' });
        await Driver.findByIdAndUpdate(trip.driver, {
          status: 'Available',
          $inc: { totalTrips: 1 }
        });
      }

      if (req.body.status === 'Cancelled') {
        await Vehicle.findByIdAndUpdate(trip.vehicle, { status: 'Available' });
        await Driver.findByIdAndUpdate(trip.driver, { status: 'Available' });
      }
    }

    trip = await Trip.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('vehicle', 'registrationNumber make model')
      .populate('driver', 'name phone')
      .populate('payment');

    res.json({ success: true, data: trip, message: 'Trip updated successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete trip
// @route   DELETE /api/trips/:id
exports.deleteTrip = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) {
      return res.status(404).json({ success: false, message: 'Trip not found' });
    }

    if (trip.status === 'Ongoing') {
      return res.status(400).json({ success: false, message: 'Cannot delete an ongoing trip' });
    }

    // Delete associated payment
    if (trip.payment) {
      await Payment.findByIdAndDelete(trip.payment);
    }

    await trip.deleteOne();
    res.json({ success: true, message: 'Trip deleted successfully' });
  } catch (error) {
    next(error);
  }
};
