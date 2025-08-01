// scripts/migrate-db.js - Database Migration Script
const mongoose = require('mongoose');
require('dotenv').config();

const migrations = [
  {
    version: '1.0.0',
    description: 'Add imageHash field to existing offers',
    up: async () => {
      const OfferSubmission = mongoose.model('OfferSubmission');
      await OfferSubmission.updateMany(
        { 'verification.imageHash': { $exists: false } },
        { $set: { 'verification.imageHash': '' } }
      );
      console.log('✅ Added imageHash field to offers');
    }
  },
  {
    version: '1.1.0',
    description: 'Add trust score to existing users',
    up: async () => {
      const User = mongoose.model('User');
      await User.updateMany(
        { trustScore: { $exists: false } },
        { $set: { trustScore: 75 } }
      );
      console.log('✅ Added trust score to users');
    }
  },
  {
    version: '1.2.0',
    description: 'Add verification metadata to offers',
    up: async () => {
      const OfferSubmission = mongoose.model('OfferSubmission');
      await OfferSubmission.updateMany(
        { 'verification.timestampVerified': { $exists: false } },
        { 
          $set: { 
            'verification.timestampVerified': true,
            'verification.locationVerified': true,
            'verification.duplicateCheck': true
          } 
        }
      );
      console.log('✅ Added verification metadata to offers');
    }
  }
];

const runMigrations = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/offerspy');
    console.log('Connected to MongoDB for migrations');

    // Create migrations collection if it doesn't exist
    const db = mongoose.connection.db;
    const migrationsCollection = db.collection('migrations');

    for (const migration of migrations) {
      // Check if migration has already been run
      const existingMigration = await migrationsCollection.findOne({ version: migration.version });
      
      if (!existingMigration) {
        console.log(Running migration ${migration.version}: ${migration.description});
        
        // Run the migration
        await migration.up();
        
        // Record that migration has been run
        await migrationsCollection.insertOne({
          version: migration.version,
          description: migration.description,
          runAt: new Date()
        });
        
        console.log(✅ Migration ${migration.version} completed);
      } else {
        console.log(⏭️  Migration ${migration.version} already run, skipping);
      }
    }

    console.log('🎉 All migrations completed!');
    process.exit(0);

  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
};

// Run migrations if called directly
if (require.main === module) {
  runMigrations();
}

module.exports = { runMigrations };
