const fs = require('fs');
const path = require('path');
const User = require('../models/User');
const Donor = require('../models/Donor');
const NGO = require('../models/NGO');
const Volunteer = require('../models/Volunteer');
const FoodCategory = require('../models/FoodCategory');
const FoodLocation = require('../models/FoodLocation');
const FoodDonation = require('../models/FoodDonation');
const FoodRequest = require('../models/FoodRequest');
const FoodAllocation = require('../models/FoodAllocation');
const Notification = require('../models/Notification');

function ensureSampleImages() {
  const uploadDir = path.join(__dirname, '../../uploads');
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const samples = [
    { file: 'veg-meals.svg', bg: '#E7F5EA', accent: '#238636', title: 'Fresh Veg Meals', icon: '🥗' },
    { file: 'bakery-box.svg', bg: '#FEF3C7', accent: '#D97706', title: 'Artisan Bakery', icon: '🥐' },
    { file: 'fresh-fruits.svg', bg: '#ECFDF5', accent: '#059669', title: 'Seasonal Fruits', icon: '🍎' },
    { file: 'nonveg-biryani.svg', bg: '#FFF7ED', accent: '#EA580C', title: 'Prepared Feast', icon: '🍛' },
    { file: 'packaged-food.svg', bg: '#EFF6FF', accent: '#2563EB', title: 'Packaged Rations', icon: '📦' },
  ];

  samples.forEach((s) => {
    const filePath = path.join(uploadDir, s.file);
    if (!fs.existsSync(filePath)) {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="380" viewBox="0 0 600 380">
  <rect width="600" height="380" rx="20" fill="${s.bg}"/>
  <circle cx="300" cy="155" r="82" fill="#FFFFFF" stroke="${s.accent}" stroke-width="4"/>
  <text x="300" y="176" text-anchor="middle" font-size="68">${s.icon}</text>
  <text x="300" y="285" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="26" font-weight="700" fill="#162B1D">${s.title}</text>
  <text x="300" y="318" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="15" fill="#4B6353">Verified FoodLoop Donation</text>
</svg>`;
      fs.writeFileSync(filePath, svg, 'utf8');
    }
  });
}

async function seedIfEmpty() {
  const userCount = await User.countDocuments();
  if (userCount > 0) return false;

  ensureSampleImages();

  // 1. Food Categories
  const categories = await FoodCategory.insertMany([
    {
      name: 'Veg',
      description: 'Fresh vegetarian cooked meals, curries, rice, and salads',
      storageType: 'Hot',
      shelfLifeHours: 8,
      color: '#238636',
    },
    {
      name: 'Non-Veg',
      description: 'Freshly prepared non-vegetarian meals and protein dishes',
      storageType: 'Hot',
      shelfLifeHours: 6,
      color: '#DC2626',
    },
    {
      name: 'Fruits',
      description: 'Whole and cut fresh seasonal fruits and produce',
      storageType: 'Refrigerated',
      shelfLifeHours: 48,
      color: '#059669',
    },
    {
      name: 'Bakery',
      description: 'Bread loaves, buns, pastries, and baked items',
      storageType: 'Room Temperature',
      shelfLifeHours: 36,
      color: '#D97706',
    },
    {
      name: 'Packaged Food',
      description: 'Sealed dry rations, biscuits, grains, and packaged snacks',
      storageType: 'Room Temperature',
      shelfLifeHours: 720,
      color: '#2563EB',
    },
  ]);

  const catByName = {};
  categories.forEach((c) => {
    catByName[c.name] = c;
  });

  // 2. Food Locations
  const locations = await FoodLocation.insertMany([
    {
      city: 'Bengaluru',
      zone: 'Central Zone',
      areaName: 'Indiranagar',
      pincode: '560038',
      hubAddress: '100 Feet Road Community Hub, Indiranagar',
      contactPhone: '+91 98450 11223',
    },
    {
      city: 'Bengaluru',
      zone: 'South Zone',
      areaName: 'Koramangala',
      pincode: '560034',
      hubAddress: '4th Block Green Center, Koramangala',
      contactPhone: '+91 98450 22334',
    },
    {
      city: 'Bengaluru',
      zone: 'East Zone',
      areaName: 'Whitefield',
      pincode: '560066',
      hubAddress: 'ITPL Main Road Collection Point, Whitefield',
      contactPhone: '+91 98450 33445',
    },
    {
      city: 'Bengaluru',
      zone: 'North Zone',
      areaName: 'Hebbal',
      pincode: '560024',
      hubAddress: 'Ring Road Relief Hub, Hebbal',
      contactPhone: '+91 98450 44556',
    },
  ]);

  // 3. Users (All 4 Roles)
  const adminUser = await User.create({
    name: 'Aarav Sharma (Admin)',
    email: 'admin@foodloop.org',
    password: 'password123',
    role: 'Admin',
    phone: '+91 98000 00001',
    address: 'FoodLoop HQ, Indiranagar, Bengaluru',
  });

  const donorUser1 = await User.create({
    name: 'Priya Nair',
    email: 'donor@foodloop.org',
    password: 'password123',
    role: 'Donor',
    phone: '+91 98000 00002',
    address: 'Green Leaf Grand Hotel, Indiranagar',
  });

  const donorUser2 = await User.create({
    name: 'Rohan Mehta',
    email: 'bakery@foodloop.org',
    password: 'password123',
    role: 'Donor',
    phone: '+91 98000 00005',
    address: 'Harvest Oven Bakery, Koramangala',
  });

  const ngoUser1 = await User.create({
    name: 'Ananya Rao',
    email: 'ngo@foodloop.org',
    password: 'password123',
    role: 'NGO',
    phone: '+91 98000 00003',
    address: 'HopeHands Foundation, Koramangala',
  });

  const ngoUser2 = await User.create({
    name: 'Vikram Das',
    email: 'care@foodloop.org',
    password: 'password123',
    role: 'NGO',
    phone: '+91 98000 00006',
    address: 'NourishAll Trust, Whitefield',
  });

  const volunteerUser1 = await User.create({
    name: 'Karthik Reddy',
    email: 'volunteer@foodloop.org',
    password: 'password123',
    role: 'Volunteer',
    phone: '+91 98000 00004',
    address: 'Indiranagar, Bengaluru',
  });

  const volunteerUser2 = await User.create({
    name: 'Meera Iyer',
    email: 'meera.vol@foodloop.org',
    password: 'password123',
    role: 'Volunteer',
    phone: '+91 98000 00007',
    address: 'Koramangala, Bengaluru',
  });

  // 4. Donor Master Records
  const donors = await Donor.insertMany([
    {
      userId: donorUser1._id,
      donorName: 'Green Leaf Grand Hotel',
      donorType: 'Hotel',
      contactPerson: 'Priya Nair',
      email: donorUser1.email,
      phone: donorUser1.phone,
      address: '45, 100 Feet Road, Indiranagar, Bengaluru',
      city: 'Bengaluru',
      locationId: locations[0]._id,
      isVerified: true,
    },
    {
      userId: donorUser2._id,
      donorName: 'Harvest Oven Bakery & Cafe',
      donorType: 'Restaurant',
      contactPerson: 'Rohan Mehta',
      email: donorUser2.email,
      phone: donorUser2.phone,
      address: '12, 4th Block, Koramangala, Bengaluru',
      city: 'Bengaluru',
      locationId: locations[1]._id,
      isVerified: true,
    },
    {
      donorName: 'FreshMart Supermarket',
      donorType: 'Supermarket',
      contactPerson: 'Suresh Babu',
      email: 'freshmart@example.com',
      phone: '+91 98451 77889',
      address: '88 ITPL Main Road, Whitefield, Bengaluru',
      city: 'Bengaluru',
      locationId: locations[2]._id,
      isVerified: true,
    },
    {
      donorName: 'Royal Orchid Events',
      donorType: 'Event Organizer',
      contactPerson: 'Neha Kapoor',
      email: 'events@royalorchid.example.com',
      phone: '+91 98451 99001',
      address: '21 Ring Road, Hebbal, Bengaluru',
      city: 'Bengaluru',
      locationId: locations[3]._id,
      isVerified: true,
    },
  ]);

  // 5. NGO Master Records
  const ngos = await NGO.insertMany([
    {
      userId: ngoUser1._id,
      ngoName: 'HopeHands Foundation',
      registrationNumber: 'NGO-KA-2019-4412',
      contactPerson: 'Ananya Rao',
      email: ngoUser1.email,
      phone: ngoUser1.phone,
      address: '18, 6th Cross, Koramangala, Bengaluru',
      city: 'Bengaluru',
      locationId: locations[1]._id,
      servingCapacity: 350,
      focusArea: 'Shelter Homes & Daily Wage Families',
      isVerified: true,
    },
    {
      userId: ngoUser2._id,
      ngoName: 'NourishAll Community Trust',
      registrationNumber: 'NGO-KA-2021-8891',
      contactPerson: 'Vikram Das',
      email: ngoUser2.email,
      phone: ngoUser2.phone,
      address: '54, Hope Farm Junction, Whitefield, Bengaluru',
      city: 'Bengaluru',
      locationId: locations[2]._id,
      servingCapacity: 250,
      focusArea: 'School Children & Elderly Care',
      isVerified: true,
    },
    {
      ngoName: 'Asha Kiran Shelter',
      registrationNumber: 'NGO-KA-2017-1029',
      contactPerson: 'Father Thomas',
      email: 'ashakiran@example.org',
      phone: '+91 98452 33110',
      address: '9, CMH Road, Indiranagar, Bengaluru',
      city: 'Bengaluru',
      locationId: locations[0]._id,
      servingCapacity: 200,
      focusArea: 'Homeless Outreach',
      isVerified: true,
    },
  ]);

  // 6. Volunteer Master Records
  const volunteers = await Volunteer.insertMany([
    {
      userId: volunteerUser1._id,
      name: 'Karthik Reddy',
      email: volunteerUser1.email,
      phone: volunteerUser1.phone,
      vehicleType: 'Van',
      vehicleNumber: 'KA-03-FL-4421',
      locationId: locations[0]._id,
      serviceArea: 'Indiranagar & Koramangala',
      availabilityStatus: 'Available',
    },
    {
      userId: volunteerUser2._id,
      name: 'Meera Iyer',
      email: volunteerUser2.email,
      phone: volunteerUser2.phone,
      vehicleType: 'Scooter',
      vehicleNumber: 'KA-01-FL-8812',
      locationId: locations[1]._id,
      serviceArea: 'Koramangala & Whitefield',
      availabilityStatus: 'Available',
    },
    {
      name: 'Arjun Verma',
      email: 'arjun.vol@example.org',
      phone: '+91 98455 66778',
      vehicleType: 'Car',
      vehicleNumber: 'KA-04-FL-1190',
      locationId: locations[3]._id,
      serviceArea: 'Hebbal & Central',
      availabilityStatus: 'Available',
    },
  ]);

  // Helper dates relative to now
  const now = new Date();
  const hoursFromNow = (h) => new Date(now.getTime() + h * 3600 * 1000);
  const daysAgo = (d) => new Date(now.getTime() - d * 24 * 3600 * 1000);

  // 7. Food Donations (Spread across statuses & past months for charts/reports)
  const d1 = await FoodDonation.create({
    donationId: 'FD-2026-0001',
    donorId: donors[0]._id,
    donorUserId: donorUser1._id,
    donorName: donors[0].donorName,
    foodName: 'Vegetable Pulao & Paneer Curry',
    foodCategory: 'Veg',
    categoryId: catByName['Veg']._id,
    quantity: 45,
    unit: 'kg',
    remainingQuantity: 30,
    peopleServed: 120,
    preparationDate: hoursFromNow(-2),
    expiryDate: hoursFromNow(18),
    pickupAddress: donors[0].address,
    locationId: locations[0]._id,
    availablePickupTime: '04:00 PM - 08:30 PM',
    description: 'Freshly prepared buffet surplus packed in food-grade stainless/foil containers.',
    foodImage: '/uploads/veg-meals.svg',
    status: 'Approved',
    approvedBy: adminUser._id,
    approvedAt: hoursFromNow(-1),
  });

  const d2 = await FoodDonation.create({
    donationId: 'FD-2026-0002',
    donorId: donors[1]._id,
    donorUserId: donorUser2._id,
    donorName: donors[1].donorName,
    foodName: 'Whole Wheat Bread Loaves & Croissants',
    foodCategory: 'Bakery',
    categoryId: catByName['Bakery']._id,
    quantity: 28,
    unit: 'kg',
    remainingQuantity: 28,
    peopleServed: 85,
    preparationDate: hoursFromNow(-4),
    expiryDate: hoursFromNow(30),
    pickupAddress: donors[1].address,
    locationId: locations[1]._id,
    availablePickupTime: '06:00 PM - 09:00 PM',
    description: 'Same-day baked artisanal loaves, multigrain rolls, and plain buns.',
    foodImage: '/uploads/bakery-box.svg',
    status: 'Approved',
    approvedBy: adminUser._id,
    approvedAt: hoursFromNow(-2),
  });

  const d3 = await FoodDonation.create({
    donationId: 'FD-2026-0003',
    donorId: donors[2]._id,
    donorUserId: donorUser1._id,
    donorName: donors[2].donorName,
    foodName: 'Assorted Apples, Bananas & Oranges',
    foodCategory: 'Fruits',
    categoryId: catByName['Fruits']._id,
    quantity: 60,
    unit: 'kg',
    remainingQuantity: 60,
    peopleServed: 150,
    preparationDate: hoursFromNow(-6),
    expiryDate: hoursFromNow(48),
    pickupAddress: donors[2].address,
    locationId: locations[2]._id,
    availablePickupTime: '02:00 PM - 07:00 PM',
    description: 'Grade-A fresh seasonal produce crates ready for distribution.',
    foodImage: '/uploads/fresh-fruits.svg',
    status: 'Approved',
    approvedBy: adminUser._id,
    approvedAt: hoursFromNow(-3),
  });

  const d4 = await FoodDonation.create({
    donationId: 'FD-2026-0004',
    donorId: donors[3]._id,
    donorUserId: donorUser1._id,
    donorName: donors[3].donorName,
    foodName: 'Packaged Biscuit & Rice Ration Kits',
    foodCategory: 'Packaged Food',
    categoryId: catByName['Packaged Food']._id,
    quantity: 80,
    unit: 'kg',
    remainingQuantity: 80,
    peopleServed: 200,
    preparationDate: daysAgo(1),
    expiryDate: hoursFromNow(360),
    pickupAddress: donors[3].address,
    locationId: locations[3]._id,
    availablePickupTime: '10:00 AM - 06:00 PM',
    description: 'Unopened sealed dry food packets from corporate summit surplus.',
    foodImage: '/uploads/packaged-food.svg',
    status: 'Pending',
  });

  const d5 = await FoodDonation.create({
    donationId: 'FD-2026-0005',
    donorId: donors[0]._id,
    donorUserId: donorUser1._id,
    donorName: donors[0].donorName,
    foodName: 'Chicken Biryani & Raita Packs',
    foodCategory: 'Non-Veg',
    categoryId: catByName['Non-Veg']._id,
    quantity: 50,
    unit: 'kg',
    remainingQuantity: 0,
    peopleServed: 140,
    preparationDate: daysAgo(3),
    expiryDate: daysAgo(2),
    pickupAddress: donors[0].address,
    locationId: locations[0]._id,
    availablePickupTime: '07:00 PM - 09:30 PM',
    description: 'Hygiene-packed event dinner boxes.',
    foodImage: '/uploads/nonveg-biryani.svg',
    status: 'Completed',
    approvedBy: adminUser._id,
    approvedAt: daysAgo(3),
    createdAt: daysAgo(3),
  });

  const d6 = await FoodDonation.create({
    donationId: 'FD-2026-0006',
    donorId: donors[1]._id,
    donorUserId: donorUser2._id,
    donorName: donors[1].donorName,
    foodName: 'South Indian Breakfast Meals',
    foodCategory: 'Veg',
    categoryId: catByName['Veg']._id,
    quantity: 35,
    unit: 'kg',
    remainingQuantity: 0,
    peopleServed: 95,
    preparationDate: daysAgo(18),
    expiryDate: daysAgo(17),
    pickupAddress: donors[1].address,
    locationId: locations[1]._id,
    availablePickupTime: '11:00 AM - 02:00 PM',
    description: 'Idli, sambar, and pongal containers.',
    foodImage: '/uploads/veg-meals.svg',
    status: 'Completed',
    approvedBy: adminUser._id,
    approvedAt: daysAgo(18),
    createdAt: daysAgo(18),
  });

  // Historical records in earlier months so Monthly Donation Chart looks rich
  await FoodDonation.create({
    donationId: 'FD-2026-0007',
    donorId: donors[2]._id,
    donorUserId: donorUser1._id,
    donorName: donors[2].donorName,
    foodName: 'Fresh Produce & Grains Basket',
    foodCategory: 'Fruits',
    categoryId: catByName['Fruits']._id,
    quantity: 72,
    unit: 'kg',
    remainingQuantity: 0,
    peopleServed: 180,
    preparationDate: daysAgo(40),
    expiryDate: daysAgo(38),
    pickupAddress: donors[2].address,
    locationId: locations[2]._id,
    availablePickupTime: '03:00 PM - 06:00 PM',
    foodImage: '/uploads/fresh-fruits.svg',
    status: 'Completed',
    approvedBy: adminUser._id,
    approvedAt: daysAgo(40),
    createdAt: daysAgo(40),
  });

  await FoodDonation.create({
    donationId: 'FD-2026-0008',
    donorId: donors[3]._id,
    donorUserId: donorUser1._id,
    donorName: donors[3].donorName,
    foodName: 'Conference Buffet Veg Thali',
    foodCategory: 'Veg',
    categoryId: catByName['Veg']._id,
    quantity: 55,
    unit: 'kg',
    remainingQuantity: 0,
    peopleServed: 150,
    preparationDate: daysAgo(70),
    expiryDate: daysAgo(69),
    pickupAddress: donors[3].address,
    locationId: locations[3]._id,
    availablePickupTime: '08:00 PM - 10:00 PM',
    foodImage: '/uploads/veg-meals.svg',
    status: 'Completed',
    approvedBy: adminUser._id,
    approvedAt: daysAgo(70),
    createdAt: daysAgo(70),
  });

  // Expired Approved donation (to demonstrate automatic filtering of expired food)
  await FoodDonation.create({
    donationId: 'FD-2026-0009',
    donorId: donors[0]._id,
    donorUserId: donorUser1._id,
    donorName: donors[0].donorName,
    foodName: 'Yesterday Evening Snacks (Expired)',
    foodCategory: 'Bakery',
    categoryId: catByName['Bakery']._id,
    quantity: 12,
    unit: 'kg',
    remainingQuantity: 12,
    peopleServed: 30,
    preparationDate: daysAgo(2),
    expiryDate: hoursFromNow(-4),
    pickupAddress: donors[0].address,
    locationId: locations[0]._id,
    availablePickupTime: '05:00 PM - 07:00 PM',
    foodImage: '/uploads/bakery-box.svg',
    status: 'Approved',
    approvedBy: adminUser._id,
    approvedAt: daysAgo(2),
  });

  // 8. Food Requests
  const req1 = await FoodRequest.create({
    requestId: 'REQ-2026-0001',
    donationId: d1._id,
    ngoId: ngos[0]._id,
    ngoUserId: ngoUser1._id,
    ngoName: ngos[0].ngoName,
    requestedQuantity: 15,
    peopleCount: 40,
    urgency: 'High',
    notes: 'Needed for evening community dinner at Koramangala shelter.',
    status: 'Allocated',
  });

  await FoodRequest.create({
    requestId: 'REQ-2026-0002',
    donationId: d2._id,
    ngoId: ngos[1]._id,
    ngoUserId: ngoUser2._id,
    ngoName: ngos[1].ngoName,
    requestedQuantity: 20,
    peopleCount: 60,
    urgency: 'Medium',
    notes: 'For morning breakfast distribution at Whitefield school program.',
    status: 'Pending',
  });

  // 9. Food Allocations (1 active for Volunteer pickup, 2 delivered for reports)
  await FoodAllocation.create({
    allocationId: 'AL-2026-0001',
    donationId: d1._id,
    requestId: req1._id,
    ngoId: ngos[0]._id,
    ngoName: ngos[0].ngoName,
    volunteerId: volunteers[0]._id,
    volunteerName: volunteers[0].name,
    allocatedQuantity: 15,
    peopleServed: 40,
    pickupStatus: 'Pending',
    deliveryStatus: 'Pending',
    allocatedBy: adminUser._id,
  });

  await FoodAllocation.create({
    allocationId: 'AL-2026-0002',
    donationId: d5._id,
    ngoId: ngos[0]._id,
    ngoName: ngos[0].ngoName,
    volunteerId: volunteers[0]._id,
    volunteerName: volunteers[0].name,
    allocatedQuantity: 50,
    peopleServed: 140,
    pickupStatus: 'Picked Up',
    deliveryStatus: 'Delivered',
    pickedUpAt: daysAgo(3),
    deliveredAt: daysAgo(3),
    pickupNotes: 'Collected in insulated containers.',
    deliveryNotes: 'Handed over to shelter coordinator.',
    allocatedBy: adminUser._id,
    createdAt: daysAgo(3),
  });

  await FoodAllocation.create({
    allocationId: 'AL-2026-0003',
    donationId: d6._id,
    ngoId: ngos[1]._id,
    ngoName: ngos[1].ngoName,
    volunteerId: volunteers[1]._id,
    volunteerName: volunteers[1].name,
    allocatedQuantity: 35,
    peopleServed: 95,
    pickupStatus: 'Picked Up',
    deliveryStatus: 'Delivered',
    pickedUpAt: daysAgo(18),
    deliveredAt: daysAgo(18),
    deliveryNotes: 'Delivered on schedule.',
    allocatedBy: adminUser._id,
    createdAt: daysAgo(18),
  });

  // 10. Notifications
  await Notification.insertMany([
    {
      targetRole: 'Admin',
      title: 'New Food Donation Pending Approval',
      message: `${d4.donorName} submitted "${d4.foodName}" (${d4.quantity} ${d4.unit}) for review.`,
      type: 'submission',
      relatedDonationId: d4.donationId,
    },
    {
      userId: donorUser1._id,
      targetRole: 'Donor',
      title: 'Donation Approved',
      message: `Your donation ${d1.donationId} (${d1.foodName}) has been approved and listed for NGOs.`,
      type: 'approval',
      relatedDonationId: d1.donationId,
    },
    {
      userId: ngoUser1._id,
      targetRole: 'NGO',
      title: 'Food Allocated to HopeHands Foundation',
      message: `15 kg of "${d1.foodName}" has been allocated and assigned to volunteer Karthik Reddy.`,
      type: 'allocation',
      relatedDonationId: d1.donationId,
    },
    {
      userId: volunteerUser1._id,
      targetRole: 'Volunteer',
      title: 'New Pickup Assignment',
      message: `Pickup "${d1.foodName}" from ${d1.pickupAddress} and deliver to HopeHands Foundation.`,
      type: 'allocation',
      relatedDonationId: d1.donationId,
    },
  ]);

  console.log('Seed data populated successfully.');
  return true;
}

if (require.main === module) {
  require('dotenv').config({ path: path.join(__dirname, '../../.env') });
  const { connectDB, disconnectDB } = require('../config/db');
  connectDB()
    .then(() => seedIfEmpty())
    .then(() => disconnectDB())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}

module.exports = { seedIfEmpty };
