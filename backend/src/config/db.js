const mongoose = require('mongoose');
const { seedDB } = require('./seed');

async function connectDB() {
  const production = process.env.NODE_ENV === 'production';
  const configured = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (production && !configured) throw new Error('MongoDB connection configuration is required in production.');
  await mongoose.connect(configured || 'mongodb://127.0.0.1:27017/prepnex');
  console.log('MongoDB connected.');
  if (!production) await seedDB();
}

module.exports = { connectDB };
