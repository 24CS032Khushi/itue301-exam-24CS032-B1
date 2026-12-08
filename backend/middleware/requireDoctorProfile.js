const User = require('../models/User');

module.exports = async (req, res, next) => {
  const user = await User.findOne({ _id: req.user.id, role: 'doctor' })
    .select('doctorId').populate('doctorId');
  if (!user?.doctorId) {
    return res.status(403).json({ success: false, message: 'This login is not linked to a doctor profile.' });
  }
  req.doctor = user.doctorId;
  next();
};
