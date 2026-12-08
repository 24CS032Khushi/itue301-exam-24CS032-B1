require('dotenv').config({ quiet: true });
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDatabase = require('../config/database');
const Doctor = require('../models/Doctor');
const User = require('../models/User');

async function seed() {
  const password = process.env.SEED_PASSWORD;
  if (!password || !password.trim() || Buffer.byteLength(password) > 72) {
    throw new Error('Set SEED_PASSWORD to a local test password of at most 72 bytes.');
  }

  await connectDatabase();
  await User.init();
  const doctors = [
    { name: 'Dr. Asha Shah', specialization: 'General Medicine', consultationFee: 500, isAvailable: true },
    { name: 'Dr. Dev Mehta', specialization: 'Dermatology', consultationFee: 750, isAvailable: true },
    { name: 'Dr. Mira Patel', specialization: 'Pediatrics', consultationFee: 600, isAvailable: false }
  ];
  for (const doctor of doctors) {
    await Doctor.updateOne({ name: doctor.name, specialization: doctor.specialization }, { $setOnInsert: doctor }, { upsert: true, runValidators: true });
  }

  const hash = await bcrypt.hash(password, 12);
  for (const role of ['patient', 'doctor']) {
    const email = role + '@medislot.test';
    const account = await User.findOne({ email });
    if (account && account.role !== role) throw new Error('Seed account has an unexpected role.');
    if (account) {
      account.password = hash;
      await account.save();
    } else {
      await User.create({ email, name: 'Demo ' + role, role, password: hash });
    }
  }
  console.log('Seeded three doctors and the two demo accounts.');
}

seed().catch(error => {
  console.error('Seed failed (' + error.name + '). Check MongoDB and the seed configuration.');
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());
