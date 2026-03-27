const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/attendance_db';

const userSchema = new mongoose.Schema({
  name: String, email: { type: String, unique: true }, password: String,
  role: String, department: String, phone: String, isActive: { type: Boolean, default: true },
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

const seedData = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const salt = await bcrypt.genSalt(12);
    const hash = await bcrypt.hash('password123', salt);

    await User.deleteMany({});
    console.log('Cleared existing users');

    const users = await User.insertMany([
      { name: 'Admin User', email: 'admin@demo.com', password: hash, role: 'admin', department: 'IT', phone: '+1 555 0001' },
      { name: 'Manager Jane', email: 'manager@demo.com', password: hash, role: 'manager', department: 'HR', phone: '+1 555 0002' },
      { name: 'Staff John', email: 'staff@demo.com', password: hash, role: 'staff', department: 'Engineering', phone: '+1 555 0003' },
      { name: 'Alice Smith', email: 'alice@demo.com', password: hash, role: 'staff', department: 'Engineering', phone: '+1 555 0004' },
      { name: 'Bob Johnson', email: 'bob@demo.com', password: hash, role: 'staff', department: 'Sales', phone: '+1 555 0005' },
    ]);

    console.log(`✅ Seeded ${users.length} users:`);
    users.forEach(u => console.log(`   ${u.role.padEnd(8)} - ${u.email}`));
    console.log('\n🔑 All accounts use password: password123');

    await mongoose.disconnect();
    console.log('\n✅ Seeding complete!');
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
};

seedData();
