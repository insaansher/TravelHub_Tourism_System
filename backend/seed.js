const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
require('dotenv').config();

const seedUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/traveldb');

    // Check if users already exist
    const existingUsers = await User.countDocuments();
    if (existingUsers > 0) {
      console.log('Users already seeded');
      return;
    }

    const hashedAdminPassword = await bcrypt.hash('Admin@123', 8);
    const hashedUserPassword = await bcrypt.hash('User@123', 8);

    const admin = new User({
      name: 'Admin User',
      email: 'admin@example.com',
      password: hashedAdminPassword,
      role: 'Admin'
    });

    const traveler = new User({
      name: 'Traveler User',
      email: 'user@example.com',
      password: hashedUserPassword,
      role: 'Traveler'
    });

    await admin.save();
    await traveler.save();

    console.log('Default users seeded successfully');
  } catch (e) {
    console.log(e);
  } finally {
    mongoose.connection.close();
  }
};

seedUsers();