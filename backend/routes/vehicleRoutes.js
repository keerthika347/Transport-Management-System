const express = require('express');
const router = express.Router();
const {
  getVehicles, getVehicle, createVehicle,
  updateVehicle, deleteVehicle, updateLocation
} = require('../controllers/vehicleController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(getVehicles)
  .post(authorize('admin', 'operator'), createVehicle);

router.route('/:id')
  .get(getVehicle)
  .put(authorize('admin', 'operator'), updateVehicle)
  .delete(authorize('admin', 'operator'), deleteVehicle);

router.put('/:id/location', updateLocation);

module.exports = router;
