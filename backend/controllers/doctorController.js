const Doctor = require('../models/Doctor');

exports.list = async (req, res) => {
  const doctors = await Doctor.find();
  res.json({ success: true, doctors });
};

exports.toggleAvailability = async (req, res) => {
  const doctor = await Doctor.findByIdAndUpdate(req.params.id, [
    { $set: { isAvailable: { $not: ['$isAvailable'] } } }
  ], { returnDocument: 'after', updatePipeline: true });
  if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found.' });
  res.json({ success: true, doctor });
};
