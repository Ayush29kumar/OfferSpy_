// scripts/seed-data.js - Sample Data for Development
const mongoose = require('mongoose');
require('dotenv').config();

// Import models
const User = require('../server/models/User');
const OfferSubmission = require('../server/models/OfferSubmission');
const RewardLog = require('../server/models/RewardLog');

const sampleUsers = [
  {
    name: 'John Doe',
    email: 'john@example.com',
    password: 'password123',
    trustScore: 85,
    points: 150,
    submissionCount: 5,
    verifiedSubmissions: 4,
    rejectedSubmissions: 1
  },
  {
    name: 'Jane Smith',
    email: 'jane@example.com',
    password: 'password123',
    trustScore: 92,
    points: 280,
    submissionCount: 8,
    verifiedSubmissions: 7,
    rejectedSubmissions: 1
  },
  {
    name: 'Mike Johnson',
    email: 'mike@example.com',
    password: 'password123',
    trustScore: 76,
    points: 95,
    submissionCount: 3,
    verifiedSubmissions: 2,
    rejectedSubmissions: 1
  }
];

const sampleOffers = [
  {
    productName: 'iPhone 15 Pro',
    storeName: 'Best Buy',
    offerType: 'percentage_off',
    offerText: '20% off iPhone 15 Pro',
    originalPrice: 999,
    discountedPrice: 799,
    expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
    location: {
      type: 'Point',
      coordinates: [-74.0059, 40.7128], // NYC coordinates
      address: 'Times Square, New York, NY'
    },
    verification: {
      status: 'verified',
      ocrText: '20% OFF iPhone 15 Pro Limited Time Offer',
      ocrConfidence: 0.95,
      duplicateCheck: true,
      locationVerified: true,
      timestampVerified: true,
      aiConfidence: 0.92
    }
  },
  {
    productName: 'Samsung Galaxy S24',
    storeName: 'Target',
    offerType: 'buy_one_get_one',
    offerText: 'Buy 1 Get 1 50% Off',
    originalPrice: 799,
    discountedPrice: 599,
    location: {
      type: 'Point',
      coordinates: [-118.2437, 34.0522], // LA coordinates
      address: 'Hollywood, Los Angeles, CA'
    },
    verification: {
      status: 'verified',
      ocrText: 'BUY 1 GET 1 50% OFF Samsung Galaxy',
      ocrConfidence: 0.88,
      duplicateCheck: true,
      locationVerified: true,
      timestampVerified: true,
      aiConfidence: 0.87
    }
  },
  {
    productName: 'Nike Air Max',
    storeName: 'Foot Locker',
    offerType: 'flat_discount',
    offerText: 'Flat $50 off',
    originalPrice: 150,
    discountedPrice: 100,
    location: {
      type: 'Point',
      coordinates: [-87.6298, 41.8781], // Chicago coordinates
      address: 'Michigan Avenue, Chicago, IL'
    },
    verification: {
      status: 'pending',
      ocrText: 'FLAT $50 OFF Nike Air Max',
      ocrConfidence: 0.79,
      duplicateCheck: true,
      locationVerified: true,
      timestampVerified: true,
      aiConfidence: 0.72
    }
  }
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/offerspy');
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({ email: { $ne: 'admin@offerspy.com' } });
    await OfferSubmission.deleteMany({});
    await RewardLog.deleteMany({});

    console.log('Cleared existing data');

    // Create sample users
    const createdUsers = await User.create(sampleUsers);
    console.log(Created ${createdUsers.length} sample users);

    // Create sample offers with user references
    const offersWithUsers = sampleOffers.map((offer, index) => ({
      ...offer,
      user: createdUsers[index % createdUsers.length]._id
    }));

    const createdOffers = await OfferSubmission.create(offersWithUsers);
    console.log(Created ${createdOffers.length} sample offers);

    // Create sample reward logs
    const rewardLogs = [];
    createdUsers.forEach((user, userIndex) => {
      // Add some reward history for each user
      for (let i = 0; i < 3; i++) {
        rewardLogs.push({
          user: user._id,
          offer: createdOffers[userIndex] ? createdOffers[userIndex]._id : null,
          action: 'offer_verified',
          pointsAwarded: 10,
          description: 'Earned 10 points for verified offer'
        });
      }
    });

    await RewardLog.create(rewardLogs);
    console.log(Created ${rewardLogs.length} reward log entries);

    console.log('✅ Database seeded successfully!');
    process.exit(0);

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
