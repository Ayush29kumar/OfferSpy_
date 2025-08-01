// scripts/db-manager.js - Database Management Utility
const mongoose = require('mongoose');
const { program } = require('commander');
require('dotenv').config();

// Import models
const User = require('../server/models/User');
const OfferSubmission = require('../server/models/OfferSubmission');
const RewardLog = require('../server/models/RewardLog');

// Database connection
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/offerspy');
    console.log('✅ Connected to MongoDB');
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error);
    process.exit(1);
  }
};

// Get database statistics
const getStats = async () => {
  await connectDB();
  
  const userCount = await User.countDocuments();
  const offerCount = await OfferSubmission.countDocuments();
  const verifiedOffers = await OfferSubmission.countDocuments({ 'verification.status': 'verified' });
  const pendingOffers = await OfferSubmission.countDocuments({ 'verification.status': 'pending' });
  const rejectedOffers = await OfferSubmission.countDocuments({ 'verification.status': 'rejected' });
  const rewardCount = await RewardLog.countDocuments();
  
  // Top users by points
  const topUsers = await User.find({})
    .sort({ points: -1 })
    .limit(5)
    .select('name email points trustScore');
  
  // Recent offers
  const recentOffers = await OfferSubmission.find({})
    .sort({ createdAt: -1 })
    .limit(5)
    .populate('user', 'name email')
    .select('productName storeName verification.status createdAt');

  console.log('\n📊 Database Statistics:');
  console.log('========================');
  console.log(Total Users: ${userCount});
  console.log(Total Offers: ${offerCount});
  console.log(  - Verified: ${verifiedOffers});
  console.log(  - Pending: ${pendingOffers});
  console.log(  - Rejected: ${rejectedOffers});
  console.log(Total Reward Logs: ${rewardCount});
  
  console.log('\n🏆 Top Users by Points:');
  console.log('========================');
  topUsers.forEach((user, index) => {
    console.log(${index + 1}. ${user.name} (${user.email}) - ${user.points} points (Trust: ${user.trustScore}));
  });
  
  console.log('\n📱 Recent Offers:');
  console.log('==================');
  recentOffers.forEach((offer, index) => {
    const status = offer.verification?.status || 'unknown';
    console.log(${index + 1}. ${offer.productName} at ${offer.storeName} [${status.toUpperCase()}] - ${offer.user?.name});
  });
  
  mongoose.disconnect();
};

// Clean up old data
const cleanup = async (days = 30) => {
  await connectDB();
  
  const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  
  // Remove expired offers
  const expiredOffers = await OfferSubmission.deleteMany({
    expiryDate: { $lt: new Date() },
    'verification.status': { $ne: 'verified' }
  });
  
  // Remove old reward logs
  const oldRewards = await RewardLog.deleteMany({
    createdAt: { $lt: cutoffDate }
  });
  
  console.log(🧹 Cleanup completed:);
  console.log(  - Removed ${expiredOffers.deletedCount} expired offers);
  console.log(  - Removed ${oldRewards.deletedCount} old reward logs);
  
  mongoose.disconnect();
};

// Reset user points
const resetPoints = async (email) => {
  await connectDB();
  
  if (email) {
    const user = await User.findOneAndUpdate(
      { email },
      { points: 0, trustScore: 75 },
      { new: true }
    );
    
    if (user) {
      console.log(✅ Reset points for user: ${user.name} (${user.email}));
    } else {
      console.log(❌ User not found: ${email});
    }
  } else {
    const result = await User.updateMany({}, { points: 0, trustScore: 75 });
    console.log(✅ Reset points for ${result.modifiedCount} users);
  }
  
  mongoose.disconnect();
};

// Export unverified offers
const exportUnverified = async () => {
  await connectDB();
  
  const unverifiedOffers = await OfferSubmission.find({
    'verification.status': { $in: ['pending', 'flagged'] }
  })
  .populate('user', 'name email')
  .select('productName storeName offerText verification user createdAt');
  
  console.log(\n📋 Unverified Offers (${unverifiedOffers.length}):);
  console.log('=====================================');
  
  unverifiedOffers.forEach((offer, index) => {
    console.log(${index + 1}. ${offer.productName} at ${offer.storeName});
    console.log(   Offer: ${offer.offerText});
    console.log(   Status: ${offer.verification?.status || 'unknown'});
    console.log(   User: ${offer.user?.name} (${offer.user?.email}));
    console.log(   Date: ${offer.createdAt.toLocaleDateString()});
    console.log('');
  });
  
  mongoose.disconnect();
};

// Command line interface
program
  .name('db-manager')
  .description('OfferSpy Database Management Utility')
  .version('1.0.0');

program
  .command('stats')
  .description('Show database statistics')
  .action(getStats);

program
  .command('cleanup')
  .description('Clean up old data')
  .option('-d, --days <days>', 'Days to keep data', '30')
  .action((options) => cleanup(parseInt(options.days)));

program
  .command('reset-points')
  .description('Reset user points')
  .option('-e, --email <email>', 'Specific user email')
  .action((options) => resetPoints(options.email));

program
  .command('export-unverified')
  .description('Export unverified offers')
  .action(exportUnverified);

// Parse command line arguments
if (require.main === module) {
  program.parse();
}

module.exports = {
  getStats,
  cleanup,
  resetPoints,
  exportUnverified
};
