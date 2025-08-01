// scripts/init-mongo.js - MongoDB Initialization
db = db.getSiblingDB('offerspy');

// Create collections with validation
db.createCollection('users', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['email', 'password', 'name'],
      properties: {
        email: {
          bsonType: 'string',
          pattern: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
        },
        trustScore: {
          bsonType: 'number',
          minimum: 0,
          maximum: 1000
        },
        points: {
          bsonType: 'number',
          minimum: 0
        }
      }
    }
  }
});

db.createCollection('offersubmissions', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['user', 'productName', 'storeName', 'offerType', 'offerText', 'location'],
      properties: {
        location: {
          bsonType: 'object',
          required: ['type', 'coordinates'],
          properties: {
            type: {
              enum: ['Point']
            },
            coordinates: {
              bsonType: 'array',
              minItems: 2,
              maxItems: 2
            }
          }
        }
      }
    }
  }
});

// Create indexes for better performance
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ trustScore: -1 });
db.users.createIndex({ createdAt: -1 });

db.offersubmissions.createIndex({ location: '2dsphere' });
db.offersubmissions.createIndex({ 'verification.status': 1 });
db.offersubmissions.createIndex({ user: 1 });
db.offersubmissions.createIndex({ createdAt: -1 });
db.offersubmissions.createIndex({ storeName: 1 });
db.offersubmissions.createIndex({ offerType: 1 });

db.rewardlogs.createIndex({ user: 1, createdAt: -1 });

// Insert initial admin user
db.users.insertOne({
  name: 'Admin User',
  email: 'admin@offerspy.com',
  password: '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/lewfBMtUBgC0LJNuW', // password: admin123
  role: 'admin',
  trustScore: 1000,
  points: 0,
  submissionCount: 0,
  verifiedSubmissions: 0,
  rejectedSubmissions: 0,
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date()
});

print('Database initialized successfully!');
