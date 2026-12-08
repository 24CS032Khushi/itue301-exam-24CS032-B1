const { randomUUID } = require('node:crypto');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const { visitProgress } = require('../config/appointmentRules');
const appointmentEvents = require('../events/appointmentEvents');

exports.book = async (req, res) => {
  const { doctorId, date, timeSlot, visitType } = req.appointment;
  const doctor = await Doctor.findById(doctorId);
  if (!doctor?.isAvailable) {
    return res.status(400).json({ success: false, message: 'Doctor does not exist or is unavailable.' });
  }

  const clash = await Appointment.findOne({ doctorId, date, timeSlot, status: { $ne: 'cancelled' } });
  if (clash) return res.status(409).json({ success: false, message: 'This time slot is already booked.' });

  const fee = visitType === 'video' ? Math.round(doctor.consultationFee * 0.8) : doctor.consultationFee;
  const appointment = await Appointment.create({
    appointmentNo: 'MS-' + randomUUID(),
    patientId: req.user.id,
    doctorId, date, timeSlot, visitType, fee
  });
  res.status(201).json({ success: true, appointment });
  appointmentEvents.booked({ appointmentNo: appointment.appointmentNo, doctorName: doctor.name, date, timeSlot });
};

exports.listMine = async (req, res) => {
  const appointments = await Appointment.find({ patientId: req.user.id })
    .sort({ date: -1 }).populate('doctorId', 'name specialization');
  res.json({ success: true, appointments });
};

exports.listForDoctor = async (req, res) => {
  const appointments = await Appointment.find({ doctorId: req.doctor._id })
    .select('appointmentNo patientId date timeSlot visitType fee status')
    .sort({ date: 1, timeSlot: 1 })
    .populate('patientId', 'name');
  res.json({ success: true, doctor: req.doctor, appointments });
};

exports.cancel = async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found.' });
  if (!appointment.patientId.equals(req.user.id)) {
    return res.status(403).json({ success: false, message: 'You can only cancel your own appointments.' });
  }

  const updated = await Appointment.findOneAndUpdate(
    { _id: appointment.id, patientId: req.user.id, status: 'booked' },
    { status: 'cancelled' }, { returnDocument: 'after' }
  ).populate('doctorId', 'name specialization');
  if (!updated) return res.status(400).json({ success: false, message: 'Only booked appointments can be cancelled.' });
  res.json({ success: true, appointment: updated });
};

exports.updateStatus = async (req, res) => {
  const { status } = req.body || {};
  const appointment = await Appointment.findOne({ _id: req.params.id, doctorId: req.doctor._id });
  if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found.' });

  const currentIndex = visitProgress.indexOf(appointment.status);
  if (currentIndex < 0 || !status || status !== visitProgress[currentIndex + 1]) {
    return res.status(400).json({ success: false, message: 'Select the next status in the visit sequence.' });
  }
  const updated = await Appointment.findOneAndUpdate(
    { _id: appointment.id, doctorId: req.doctor._id, status: appointment.status },
    { status }, { returnDocument: 'after' }
  );
  if (!updated) return res.status(400).json({ success: false, message: 'Appointment status has already changed.' });
  res.json({ success: true, appointment: updated });
};
