const Driver = require('../models/Driver');
const Vehicle = require('../models/Vehicle');

// @desc    Get all drivers
// @route   GET /api/drivers
// @access  Private
exports.getDrivers = async (req, res, next) => {
  try {
    let query = {};

    if (req.user.role !== 'admin') {
      query.operator = req.user.id;
    }

    if (req.query.status) query.status = req.query.status;
    if (req.query.isActive !== undefined) query.isActive = req.query.isActive === 'true';

    const drivers = await Driver.find(query)
      .populate('assignedVehicle', 'registrationNumber make model')
      .populate('operator', 'name email')
      .sort('-createdAt');

    res.json({ success: true, count: drivers.length, data: drivers });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single driver
// @route   GET /api/drivers/:id
// @access  Private
exports.getDriver = async (req, res, next) => {
  try {
    const driver = await Driver.findById(req.params.id)
      .populate('assignedVehicle', 'registrationNumber make model status')
      .populate('operator', 'name email');

    if (!driver) {
      return res.status(404).json({ success: false, message: 'Driver not found' });
    }

    res.json({ success: true, data: driver });
  } catch (error) {
    next(error);
  }
};

// @desc    Create driver
// @route   POST /api/drivers
// @access  Private
exports.createDriver = async (req, res, next) => {
  try {
    req.body.operator = req.user.id;
    const driver = await Driver.create(req.body);
    res.status(201).json({ success: true, data: driver, message: 'Driver added successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Update driver
// @route   PUT /api/drivers/:id
// @access  Private
exports.updateDriver = async (req, res, next) => {
  try {
    let driver = await Driver.findById(req.params.id);
    if (!driver) {
      return res.status(404).json({ success: false, message: 'Driver not found' });
    }

    if (req.user.role !== 'admin' && driver.operator.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    driver = await Driver.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('assignedVehicle', 'registrationNumber make model');

    res.json({ success: true, data: driver, message: 'Driver updated successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete driver
// @route   DELETE /api/drivers/:id
// @access  Private
exports.deleteDriver = async (req, res, next) => {
  try {
    const driver = await Driver.findById(req.params.id);
    if (!driver) {
      return res.status(404).json({ success: false, message: 'Driver not found' });
    }

    if (req.user.role !== 'admin' && driver.operator.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    if (driver.status === 'On Trip') {
      return res.status(400).json({ success: false, message: 'Cannot delete a driver currently on a trip' });
    }

    await driver.deleteOne();
    res.json({ success: true, message: 'Driver deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Assign vehicle to driver
// @route   PUT /api/drivers/:id/assign-vehicle
// @access  Private
exports.assignVehicle = async (req, res, next) => {
  try {
    const { vehicleId } = req.body;
    const driver = await Driver.findById(req.params.id);

    if (!driver) {
      return res.status(404).json({ success: false, message: 'Driver not found' });
    }

    // Unassign old vehicle if any
    if (driver.assignedVehicle) {
      await Vehicle.findByIdAndUpdate(driver.assignedVehicle, { assignedDriver: null });
    }

    if (vehicleId) {
      const vehicle = await Vehicle.findById(vehicleId);
      if (!vehicle) {
        return res.status(404).json({ success: false, message: 'Vehicle not found' });
      }

      // Unassign vehicle's old driver
      if (vehicle.assignedDriver && vehicle.assignedDriver.toString() !== req.params.id) {
        await Driver.findByIdAndUpdate(vehicle.assignedDriver, { assignedVehicle: null });
      }

      await Vehicle.findByIdAndUpdate(vehicleId, { assignedDriver: req.params.id });
      driver.assignedVehicle = vehicleId;
    } else {
      driver.assignedVehicle = null;
    }

    await driver.save();

    const updatedDriver = await Driver.findById(req.params.id)
      .populate('assignedVehicle', 'registrationNumber make model');

    res.json({ success: true, data: updatedDriver, message: 'Vehicle assignment updated' });
  } catch (error) {
    next(error);
  }
};
