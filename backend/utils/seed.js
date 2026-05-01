const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

dotenv.config();

const User = require('../models/User');
const Vehicle = require('../models/Vehicle');
const Driver = require('../models/Driver');
const Trip = require('../models/Trip');
const Payment = require('../models/Payment');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB Connected for seeding...');
};

const seedData = async () => {
  await connectDB();

  // Clear existing data
  await Promise.all([
    User.deleteMany(),
    Vehicle.deleteMany(),
    Driver.deleteMany(),
    Trip.deleteMany(),
    Payment.deleteMany()
  ]);

  console.log('🗑️  Cleared existing data');

  // Create users
  const adminUser = await User.create({
    name: 'System Admin',
    email: 'admin@tms.com',
    password: 'Admin@1234',
    role: 'admin',
    phone: '+1-555-0100'
  });

  const operatorUser = await User.create({
    name: 'John Operator',
    email: 'operator@tms.com',
    password: 'Operator@1234',
    role: 'operator',
    phone: '+1-555-0101'
  });

  const driverUser = await User.create({
    name: 'Mike Driver',
    email: 'driver@tms.com',
    password: 'Driver@1234',
    role: 'driver',
    phone: '+1-555-0102'
  });

  console.log('✅ Users created');

  // Create vehicles
  const vehicles = await Vehicle.insertMany([
    {
      registrationNumber: 'TRK-001-XY',
      make: 'Volvo',
      model: 'FH16',
      year: 2022,
      type: 'Truck',
      capacity: 20000,
      status: 'Available',
      fuelType: 'Diesel',
      mileage: 45000,
      operator: operatorUser._id,
      currentLocation: { latitude: 40.7128, longitude: -74.0060, address: 'New York, NY' }
    },
    {
      registrationNumber: 'VAN-002-AB',
      make: 'Mercedes',
      model: 'Sprinter',
      year: 2021,
      type: 'Van',
      capacity: 2000,
      status: 'Available',
      fuelType: 'Diesel',
      mileage: 32000,
      operator: operatorUser._id,
      currentLocation: { latitude: 34.0522, longitude: -118.2437, address: 'Los Angeles, CA' }
    },
    {
      registrationNumber: 'BUS-003-CD',
      make: 'Scania',
      model: 'Touring',
      year: 2020,
      type: 'Bus',
      capacity: 50,
      status: 'Maintenance',
      fuelType: 'Diesel',
      mileage: 120000,
      operator: operatorUser._id,
      currentLocation: { latitude: 41.8781, longitude: -87.6298, address: 'Chicago, IL' }
    },
    {
      registrationNumber: 'TRK-004-EF',
      make: 'Peterbilt',
      model: '389',
      year: 2023,
      type: 'Truck',
      capacity: 25000,
      status: 'In Trip',
      fuelType: 'Diesel',
      mileage: 12000,
      operator: operatorUser._id,
      currentLocation: { latitude: 29.7604, longitude: -95.3698, address: 'Houston, TX' }
    }
  ]);

  console.log('✅ Vehicles created');

  // Create drivers
  const drivers = await Driver.insertMany([
    {
      name: 'James Wilson',
      email: 'james@tms.com',
      phone: '+1-555-0201',
      licenseNumber: 'DL-TX-456789',
      licenseExpiry: new Date('2026-06-30'),
      licenseType: 'CDL',
      status: 'Available',
      rating: 4.8,
      totalTrips: 145,
      operator: operatorUser._id,
      assignedVehicle: vehicles[0]._id,
      joiningDate: new Date('2021-03-15')
    },
    {
      name: 'Sarah Johnson',
      email: 'sarah@tms.com',
      phone: '+1-555-0202',
      licenseNumber: 'DL-CA-987654',
      licenseExpiry: new Date('2025-12-31'),
      licenseType: 'Commercial',
      status: 'Available',
      rating: 4.9,
      totalTrips: 203,
      operator: operatorUser._id,
      assignedVehicle: vehicles[1]._id,
      joiningDate: new Date('2020-07-01')
    },
    {
      name: 'Robert Brown',
      email: 'robert@tms.com',
      phone: '+1-555-0203',
      licenseNumber: 'DL-NY-112233',
      licenseExpiry: new Date('2027-03-31'),
      licenseType: 'CDL',
      status: 'On Trip',
      rating: 4.5,
      totalTrips: 89,
      operator: operatorUser._id,
      assignedVehicle: vehicles[3]._id,
      joiningDate: new Date('2022-01-10')
    },
    {
      name: 'Emily Davis',
      email: 'emily@tms.com',
      phone: '+1-555-0204',
      licenseNumber: 'DL-FL-445566',
      licenseExpiry: new Date('2026-09-30'),
      licenseType: 'Class B',
      status: 'Off Duty',
      rating: 4.7,
      totalTrips: 67,
      operator: operatorUser._id,
      joiningDate: new Date('2022-08-22')
    }
  ]);

  console.log('✅ Drivers created');

  // Update vehicle assigned drivers
  await Vehicle.findByIdAndUpdate(vehicles[0]._id, { assignedDriver: drivers[0]._id });
  await Vehicle.findByIdAndUpdate(vehicles[1]._id, { assignedDriver: drivers[1]._id });
  await Vehicle.findByIdAndUpdate(vehicles[3]._id, { assignedDriver: drivers[2]._id });

  // Create trips
  const now = new Date();
  const trips = await Trip.insertMany([
    {
      tripNumber: 'TRP-00001',
      operator: operatorUser._id,
      vehicle: vehicles[0]._id,
      driver: drivers[0]._id,
      startLocation: { address: 'New York, NY', latitude: 40.7128, longitude: -74.0060 },
      endLocation: { address: 'Boston, MA', latitude: 42.3601, longitude: -71.0589 },
      distance: 346,
      estimatedDuration: 270,
      status: 'Completed',
      scheduledStart: new Date(now - 5 * 24 * 60 * 60 * 1000),
      scheduledEnd: new Date(now - 4 * 24 * 60 * 60 * 1000),
      actualStart: new Date(now - 5 * 24 * 60 * 60 * 1000),
      actualEnd: new Date(now - 4 * 24 * 60 * 60 * 1000 + 4 * 60 * 60 * 1000),
      fare: 5690,
      cargoType: 'Electronics',
      cargoWeight: 5000,
      optimizedRoute: { distance: 318.5, duration: 248, savings: 27.5, waypoints: ['Via I-95 N', 'Optimized Path'] }
    },
    {
      tripNumber: 'TRP-00002',
      operator: operatorUser._id,
      vehicle: vehicles[3]._id,
      driver: drivers[2]._id,
      startLocation: { address: 'Houston, TX', latitude: 29.7604, longitude: -95.3698 },
      endLocation: { address: 'Dallas, TX', latitude: 32.7767, longitude: -96.7970 },
      distance: 386,
      estimatedDuration: 240,
      status: 'Ongoing',
      scheduledStart: new Date(now - 3 * 60 * 60 * 1000),
      actualStart: new Date(now - 3 * 60 * 60 * 1000),
      fare: 6290,
      cargoType: 'Machinery',
      cargoWeight: 15000,
      optimizedRoute: { distance: 355, duration: 221, savings: 31, waypoints: ['Via I-45 N', 'Optimized Path'] }
    },
    {
      tripNumber: 'TRP-00003',
      operator: operatorUser._id,
      vehicle: vehicles[1]._id,
      driver: drivers[1]._id,
      startLocation: { address: 'Los Angeles, CA', latitude: 34.0522, longitude: -118.2437 },
      endLocation: { address: 'San Francisco, CA', latitude: 37.7749, longitude: -122.4194 },
      distance: 614,
      estimatedDuration: 360,
      status: 'Scheduled',
      scheduledStart: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000),
      fare: 9710,
      cargoType: 'Furniture',
      cargoWeight: 1800,
      optimizedRoute: { distance: 565, duration: 331, savings: 49, waypoints: ['Via US-101 N', 'Optimized Path'] }
    }
  ]);

  console.log('✅ Trips created');

  // Create payments
  await Payment.insertMany([
    {
      transactionId: `TXN-${Date.now()}-0001`,
      invoiceNumber: 'INV-000001',
      trip: trips[0]._id,
      operator: operatorUser._id,
      baseFare: 500,
      distanceCharge: 5190,
      totalAmount: 5690,
      status: 'Paid',
      paymentMethod: 'Bank Transfer',
      paidAt: new Date(now - 3 * 24 * 60 * 60 * 1000),
      clientName: 'TechCorp Inc.',
      clientContact: '+1-555-8001'
    },
    {
      transactionId: `TXN-${Date.now()}-0002`,
      invoiceNumber: 'INV-000002',
      trip: trips[1]._id,
      operator: operatorUser._id,
      baseFare: 500,
      distanceCharge: 5790,
      totalAmount: 6290,
      status: 'Pending',
      paymentMethod: 'Cash',
      clientName: 'Heavy Industries Ltd.',
      clientContact: '+1-555-8002',
      dueDate: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
    },
    {
      transactionId: `TXN-${Date.now()}-0003`,
      invoiceNumber: 'INV-000003',
      trip: trips[2]._id,
      operator: operatorUser._id,
      baseFare: 500,
      distanceCharge: 9210,
      totalAmount: 9710,
      status: 'Pending',
      paymentMethod: 'Card',
      clientName: 'HomeStyle Furnishings',
      clientContact: '+1-555-8003',
      dueDate: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000)
    }
  ]);

  console.log('✅ Payments created');

  console.log('\n🎉 Database seeded successfully!');
  console.log('\n📋 Test Credentials:');
  console.log('   Admin:    admin@tms.com    / Admin@1234');
  console.log('   Operator: operator@tms.com / Operator@1234');
  console.log('   Driver:   driver@tms.com   / Driver@1234\n');

  process.exit(0);
};

seedData().catch(err => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
