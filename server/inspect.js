// Script to inspect current bus documents
require('dotenv').config();
const mongoose = require('mongoose');

async function inspectBusData() {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    
    console.log('✅ Connected to MongoDB');
    
    const db = mongoose.connection.db;
    const busCollection = db.collection('buses');
    
    // Get all bus documents
    const buses = await busCollection.find({}).toArray();
    console.log('Current bus documents:');
    console.log(JSON.stringify(buses, null, 2));
    
    // Get indexes
    const indexes = await busCollection.indexes();
    console.log('\nCurrent indexes:');
    console.log(JSON.stringify(indexes, null, 2));
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.disconnect();
  }
}

inspectBusData();