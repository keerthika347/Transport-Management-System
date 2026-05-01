const Vehicle = require('../models/Vehicle');
const Driver = require('../models/Driver');
const Trip = require('../models/Trip');
const Payment = require('../models/Payment');
const User = require('../models/User');

// @desc    Get dashboard stats
// @route   GET /api/dashboard/stats
exports.getDashboardStats = async (req, res, next) => {
  try {
    let vehicleFilter = {};
    let driverFilter = {};
    let tripFilter = {};
    let paymentFilter = {};

    if (req.user.role !== 'admin') {
      vehicleFilter.operator = req.user.id;
      driverFilter.operator = req.user.id;
      tripFilter.operator = req.user.id;
      paymentFilter.operator = req.user.id;
    }

    // Basic counts
    const [
      totalVehicles,
      availableVehicles,
      vehiclesInTrip,
      vehiclesMaintenance,
      totalDrivers,
      activeDrivers,
      totalTrips,
      scheduledTrips,
      ongoingTrips,
      completedTrips,
      payments
    ] = await Promise.all([
      Vehicle.countDocuments(vehicleFilter),
      Vehicle.countDocuments({ ...vehicleFilter, status: 'Available' }),
      Vehicle.countDocuments({ ...vehicleFilter, status: 'In Trip' }),
      Vehicle.countDocuments({ ...vehicleFilter, status: 'Maintenance' }),
      Driver.countDocuments(driverFilter),
      Driver.countDocuments({ ...driverFilter, status: 'Available' }),
      Trip.countDocuments(tripFilter),
      Trip.countDocuments({ ...tripFilter, status: 'Scheduled' }),
      Trip.countDocuments({ ...tripFilter, status: 'Ongoing' }),
      Trip.countDocuments({ ...tripFilter, status: 'Completed' }),
      Payment.find(paymentFilter).select('totalAmount status createdAt')
    ]);

    const totalRevenue = payments
      .filter(p => p.status === 'Paid')
      .reduce((sum, p) => sum + p.totalAmount, 0);

    const pendingRevenue = payments
      .filter(p => p.status === 'Pending')
      .reduce((sum, p) => sum + p.totalAmount, 0);

    // Monthly revenue for last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyRevenue = await Payment.aggregate([
      {
        $match: {
          ...paymentFilter,
          status: 'Paid',
          createdAt: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          revenue: { $sum: '$totalAmount' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // Trip status breakdown for chart
    const tripStatusData = [
      { name: 'Scheduled', value: scheduledTrips, color: '#3B82F6' },
      { name: 'Ongoing', value: ongoingTrips, color: '#F59E0B' },
      { name: 'Completed', value: completedTrips, color: '#10B981' }
    ];

    // Vehicle status breakdown
    const vehicleStatusData = [
      { name: 'Available', value: availableVehicles, color: '#10B981' },
      { name: 'In Trip', value: vehiclesInTrip, color: '#F59E0B' },
      { name: 'Maintenance', value: vehiclesMaintenance, color: '#EF4444' }
    ];

    // Recent trips
    const recentTrips = await Trip.find(tripFilter)
      .populate('vehicle', 'registrationNumber make model')
      .populate('driver', 'name')
      .sort('-createdAt')
      .limit(5);

    // Admin extras
    let adminData = {};
    if (req.user.role === 'admin') {
      adminData.totalOperators = await User.countDocuments({ role: 'operator' });
      adminData.totalUsers = await User.countDocuments();
    }

    res.json({
      success: true,
      data: {
        vehicles: { total: totalVehicles, available: availableVehicles, inTrip: vehiclesInTrip, maintenance: vehiclesMaintenance },
        drivers: { total: totalDrivers, active: activeDrivers },
        trips: { total: totalTrips, scheduled: scheduledTrips, ongoing: ongoingTrips, completed: completedTrips },
        revenue: { total: +totalRevenue.toFixed(2), pending: +pendingRevenue.toFixed(2) },
        monthlyRevenue,
        tripStatusData,
        vehicleStatusData,
        recentTrips,
        ...adminData
      }
    });
  } catch (error) {
    next(error);
  }
};
