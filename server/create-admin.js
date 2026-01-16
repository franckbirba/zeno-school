import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './src/models/User.js';

dotenv.config();

const createAdminUser = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB connected');

    const email = 'franck1.birba@epitech.eu'; // The Microsoft email from .env

    // Check if user exists
    let user = await User.findOne({ email });

    if (user) {
      // Update existing user to admin
      user.role = 'admin';
      user.permissions = ['all'];
      user.status = 'active';
      await user.save();
      console.log(`✅ Updated existing user ${email} to admin role`);
    } else {
      // Create new admin user
      user = new User({
        email,
        firstName: 'Franck',
        lastName: 'Birba',
        role: 'admin',
        authMethod: 'microsoft',
        status: 'active',
        permissions: ['all'],
      });
      await user.save();
      console.log(`✅ Created new admin user: ${email}`);
    }

    console.log(`\nUser details:`);
    console.log(`  Email: ${user.email}`);
    console.log(`  Role: ${user.role}`);
    console.log(`  Permissions: ${user.permissions}`);
    console.log(`\nNow logout and login again with Microsoft OAuth using ${email}`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating admin user:', error);
    process.exit(1);
  }
};

createAdminUser();
