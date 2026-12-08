const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

function publicUser(user) {
  const { id, name, email, phone, role } = user;
  return { id, name, email, phone, role };
}

exports.register = async (req, res) => {
  const { name, email, password, phone } = req.body || {};
  if (typeof password !== 'string' || !password.trim() || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ success: false, message: 'Password must be non-blank and at most 72 bytes.' });
  }

  const user = await User.create({ name, email, password: await bcrypt.hash(password, 12), phone, role: 'patient' });
  res.status(201).json({ success: true, user: publicUser(user) });
};

exports.login = async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ success: false, message: 'Enter a valid email and password.' });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ success: false, message: 'Invalid email or password.' });
  }

  const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
  res.json({ success: true, token, user: publicUser(user) });
};
