const mongoose = require('mongoose');

async function connectDatabase() {
  if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI in server/.env before starting the API.');
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB.');
}

module.exports = { connectDatabase };
