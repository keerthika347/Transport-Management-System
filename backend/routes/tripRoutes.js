const express = require('express');
const router = express.Router();
const { getTrips, getTrip, createTrip, updateTrip, deleteTrip } = require('../controllers/tripController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(getTrips)
  .post(authorize('admin', 'operator'), createTrip);

router.route('/:id')
  .get(getTrip)
  .put(updateTrip)
  .delete(authorize('admin', 'operator'), deleteTrip);

module.exports = router;
