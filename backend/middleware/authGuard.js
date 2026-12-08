const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

module.exports = (req, res, next) => {
  const bearer = req.get('Authorization')?.match(/^Bearer (\S+)$/i);
  try {
    if (!bearer) throw new Error('Missing token');
    const { id, role } = jwt.verify(bearer[1], process.env.JWT_SECRET, { algorithms: ['HS256'] });
    if (!mongoose.isObjectIdOrHexString(id) || !['patient', 'doctor', 'admin'].includes(role)) {
      throw new Error('Invalid claims');
    }
    req.user = { id, role };
  } catch {
    return res.status(401).json({ success: false, message: 'Valid authorization token required.' });
  }
  next();
};
