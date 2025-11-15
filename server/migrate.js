// Database migration script to clean up old bus data and indexes
require('dotenv').config();
const mongoose = require('mongoose');

async function migrateBusData() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    
    console.log('✅ Connected to MongoDB');
    
    const db = mongoose.connection.db;
    const busCollection = db.collection('buses');
    
    // Step 1: Drop the old plateNumber index if it exists
    try {
      await busCollection.dropIndex('plateNumber_1');
      console.log('✅ Dropped old plateNumber index');
    } catch (error) {
      console.log('ℹ️  plateNumber index doesn\'t exist or already dropped');
    }
    
    // Step 2: Remove documents with old schema (plateNumber field)
    const deleteResult = await busCollection.deleteMany({
      plateNumber: { $exists: true }
    });
    console.log(`✅ Deleted ${deleteResult.deletedCount} old bus documents`);
    
    // Step 3: Remove any documents with null/invalid fields
    const cleanupResult = await busCollection.deleteMany({
      $or: [
        { busNumber: { $exists: false } },
        { busModel: { $exists: false } },
        { licensePlate: { $exists: false } },
        { createdBy: { $exists: false } }
      ]
    });
    console.log(`✅ Cleaned up ${cleanupResult.deletedCount} invalid documents`);
    
    // Step 4: Ensure new indexes exist
    await busCollection.createIndex({ busNumber: 1 }, { unique: true });
    await busCollection.createIndex({ licensePlate: 1 }, { unique: true });
    console.log('✅ Created new unique indexes for busNumber and licensePlate');
    
    // Step 5: List current documents
    const count = await busCollection.countDocuments();
    console.log(`✅ Current bus documents count: ${count}`);
    
    console.log('🎉 Migration completed successfully!');
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('✅ Disconnected from MongoDB');
  }
}

// Run the migration
migrateBusData();