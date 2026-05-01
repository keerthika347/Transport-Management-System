const express = require('express');
const router = express.Router();
const { getVehicleLocations, getTripLocations, logLocation } = require('../controllers/locationController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/vehicle/:vehicleId', getVehicleLocations);
router.get('/trip/:tripId', getTripLocations);
router.post('/', logLocation);

module.exports = router;
