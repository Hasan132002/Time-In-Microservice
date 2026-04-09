require('dotenv').config();
const mongoose = require('mongoose');
const config = require('../src/config');
const { User, LeaveBalance } = require('../src/models');

const users = [
  {
    email: 'hasanraza132002@gmail.com',
    password: 'password123',
    name: 'Hasan Raza',
    role: 'admin',
  },
  {
    email: 'manager@example.com',
    password: 'password123',
    name: 'Manager User',
    role: 'manager',
  },
  {
    email: 'employee@example.com',
    password: 'password123',
    name: 'Employee User',
    role: 'employee',
  },
];

const seed = async () => {
  await mongoose.connect(config.mongoUri);
  console.log('Connected to MongoDB');

  await User.deleteMany({});
  await LeaveBalance.deleteMany({});
  console.log('Cleared existing data');

  for (const userData of users) {
    const user = await User.create(userData);
    await LeaveBalance.create({
      user: user._id,
      totalDays: config.defaultLeaveBalance,
      usedDays: 0,
      year: new Date().getFullYear(),
    });
    console.log(`Created: ${user.name} (${user.role})`);
  }

  console.log('\nSeed completed. Login credentials:');
  users.forEach((u) => {
    console.log(`  ${u.role.padEnd(10)} | ${u.email} | ${u.password}`);
  });

  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
