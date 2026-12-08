const mongoose = require('mongoose');
const { timeSlots, visitTypes } = require('../config/appointmentRules');

module.exports = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body || {};
  const parsedDate = typeof date === 'string' && /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2}))?$/.test(date)
    ? new Date(date) : new Date(NaN);
  if (!mongoose.isObjectIdOrHexString(doctorId) || !Number.isFinite(parsedDate.getTime()) ||
      new Date(date.slice(0, 10)).toISOString().slice(0, 10) !== date.slice(0, 10) ||
      !timeSlots.includes(timeSlot) || !visitTypes.includes(visitType)) {
    return res.status(400).json({ success: false, message: 'Valid doctorId, date, timeSlot and visitType are required.' });
  }

  parsedDate.setUTCHours(0, 0, 0, 0);
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  if (parsedDate < today) {
    return res.status(400).json({ success: false, message: 'Appointment date cannot be in the past.' });
  }

  req.appointment = { doctorId, date: parsedDate, timeSlot, visitType };
  next();
};
