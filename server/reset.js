// Script to completely reset the buses collection
require('dotenv').config();
const mongoose = require('mongoose');

async function resetBusCollection() {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    
    console.log('✅ Connected to MongoDB');
    
    const db = mongoose.connection.db;
    
    // Drop the entire buses collection to start fresh
    try {
      await db.collection('buses').drop();
      console.log('✅ Dropped buses collection');
    } catch (error) {
      console.log('ℹ️  Buses collection doesn\'t exist or already dropped');
    }
    
    // The collection will be recreated automatically when we insert the first document
    console.log('🎉 Buses collection reset completed!');
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.disconnect();
  }
}

resetBusCollection();