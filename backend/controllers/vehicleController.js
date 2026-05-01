const Vehicle = require('../models/Vehicle');
const Driver = require('../models/Driver');

// @desc    Get all vehicles
// @route   GET /api/vehicles
// @access  Private
exports.getVehicles = async (req, res, next) => {
  try {
    let query = {};

    // Non-admin users only see their vehicles
    if (req.user.role !== 'admin') {
      query.operator = req.user.id;
    }

    // Filter by status
    if (req.query.status) query.status = req.query.status;
    if (req.query.type) query.type = req.query.type;

    const vehicles = await Vehicle.find(query)
      .populate('assignedDriver', 'name phone licenseNumber')
      .populate('operator', 'name email')
      .sort('-createdAt');

    res.json({ success: true, count: vehicles.length, data: vehicles });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single vehicle
// @route   GET /api/vehicles/:id
// @access  Private
exports.getVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id)
      .populate('assignedDriver', 'name phone licenseNumber status')
      .populate('operator', 'name email');

    if (!vehicle) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }

    res.json({ success: true, data: vehicle });
  } catch (error) {
    next(error);
  }
};

// @desc    Create vehicle
// @route   POST /api/vehicles
// @access  Private (Admin, Operator)
exports.createVehicle = async (req, res, next) => {
  try {
    req.body.operator = req.user.id;
    const vehicle = await Vehicle.create(req.body);
    res.status(201).json({ success: true, data: vehicle, message: 'Vehicle added successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Update vehicle
// @route   PUT /api/vehicles/:id
// @access  Private
exports.updateVehicle = async (req, res, next) => {
  try {
    let vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }

    // Check ownership
    if (req.user.role !== 'admin' && vehicle.operator.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this vehicle' });
    }

    vehicle = await Vehicle.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('assignedDriver', 'name phone');

    res.json({ success: true, data: vehicle, message: 'Vehicle updated successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete vehicle
// @route   DELETE /api/vehicles/:id
// @access  Private
exports.deleteVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }

    if (req.user.role !== 'admin' && vehicle.operator.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (vehicle.status === 'In Trip') {
      return res.status(400).json({ success: false, message: 'Cannot delete a vehicle currently on a trip' });
    }

    await vehicle.deleteOne();
    res.json({ success: true, message: 'Vehicle deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Update vehicle location
// @route   PUT /api/vehicles/:id/location
// @access  Private
exports.updateLocation = async (req, res, next) => {
  try {
    const { latitude, longitude, address } = req.body;

    const vehicle = await Vehicle.findByIdAndUpdate(
      req.params.id,
      {
        currentLocation: {
          latitude,
          longitude,
          address: address || '',
          updatedAt: Date.now()
        }
      },
      { new: true }
    );

    if (!vehicle) {
      return res.status(404).json({ success: false, message: 'Vehicle not found' });
    }

    // Also create a location log
    const LocationLog = require('../models/LocationLog');
    await LocationLog.create({
      vehicle: req.params.id,
      latitude,
      longitude,
      address: address || '',
      speed: req.body.speed || 0
    });

    res.json({ success: true, data: vehicle.currentLocation });
  } catch (error) {
    next(error);
  }
};
