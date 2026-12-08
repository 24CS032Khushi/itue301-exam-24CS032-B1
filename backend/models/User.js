const mongoose = require('mongoose');

const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  phone: { type: String, match: /^\d{10}$/ },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor' },
  role: { type: String, enum: ['patient', 'doctor', 'admin'], default: 'patient' }
}, { timestamps: true, collection: 'User' });

module.exports = mongoose.model('User', schema);
