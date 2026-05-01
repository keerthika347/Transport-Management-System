const express = require('express');
const router = express.Router();
const {
  getDrivers, getDriver, createDriver,
  updateDriver, deleteDriver, assignVehicle
} = require('../controllers/driverController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(getDrivers)
  .post(authorize('admin', 'operator'), createDriver);

router.route('/:id')
  .get(getDriver)
  .put(authorize('admin', 'operator'), updateDriver)
  .delete(authorize('admin', 'operator'), deleteDriver);

router.put('/:id/assign-vehicle', authorize('admin', 'operator'), assignVehicle);

module.exports = router;
