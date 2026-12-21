const mongoose = require('mongoose');

const connectDB = async (uri) => {
  if (!uri) throw new Error('MongoDB connection string is missing. Check your .env file.');
  await mongoose.connect(uri);
  console.log('MongoDB connected');
};

module.exports = connectDB;
