const mongoose = require('mongoose');
const { timeSlots, visitTypes, visitProgress } = require('../config/appointmentRules');
const { ObjectId } = mongoose.Schema.Types;

const schema = new mongoose.Schema({
  appointmentNo: { type: String, required: true, unique: true },
  patientId: { type: ObjectId, ref: 'User', required: true },
  doctorId: { type: ObjectId, ref: 'Doctor', required: true },
  date: { type: Date, required: true },
  timeSlot: { type: String, required: true, enum: timeSlots },
  visitType: { type: String, enum: visitTypes, default: 'in-person' },
  fee: { type: Number, min: 0 },
  status: { type: String, enum: [...visitProgress, 'cancelled'], default: 'booked' }
}, { timestamps: true, collection: 'Appointment' });

schema.index({ doctorId: 1, date: 1, timeSlot: 1 });
schema.index({ patientId: 1, date: -1 });

module.exports = mongoose.model('Appointment', schema);
