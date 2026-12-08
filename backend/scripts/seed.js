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
    { email: 'asha@medislot.test', name: 'Dr. Asha Shah', specialization: 'General Medicine', consultationFee: 500, isAvailable: true },
    { email: 'dev@medislot.test', name: 'Dr. Dev Mehta', specialization: 'Dermatology', consultationFee: 750, isAvailable: true },
    { email: 'mira@medislot.test', name: 'Dr. Mira Patel', specialization: 'Pediatrics', consultationFee: 600, isAvailable: false }
  ];
  const hash = await bcrypt.hash(password, 12);

  async function saveAccount(email, name, role, doctorId) {
    const account = await User.findOne({ email }) || new User({ email, name, role });
    if (account.role !== role || (account.doctorId && !account.doctorId.equals(doctorId))) {
      throw new Error('Seed account has an unexpected role or doctor link.');
    }
    account.password = hash;
    if (doctorId) account.doctorId = doctorId;
    await account.save();
  }

  await saveAccount('patient@medislot.test', 'Demo patient', 'patient');
  for (const { email, ...profile } of doctors) {
    const doctor = await Doctor.findOneAndUpdate(
      { name: profile.name, specialization: profile.specialization },
      { $setOnInsert: profile },
      { upsert: true, runValidators: true, returnDocument: 'after' }
    );
    await saveAccount(email, doctor.name, 'doctor', doctor._id);
  }
  console.log('Seeded three linked doctor logins and the demo patient.');
}

seed().catch(error => {
  console.error('Seed failed (' + error.name + '). Check MongoDB and the seed configuration.');
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());
