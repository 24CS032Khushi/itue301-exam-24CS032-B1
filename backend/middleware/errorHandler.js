module.exports = (error, req, res, next) => {
  if (res.headersSent) return next(error);

  if (error.name === 'ValidationError') {
    const errors = Object.values(error.errors).map(({ path, kind }) => `${path} failed ${kind} validation.`);
    return res.status(400).json({ success: false, message: 'Validation failed.', errors });
  }
  if (error.name === 'CastError') {
    return res.status(400).json({ success: false, message: 'Invalid identifier or field value.' });
  }
  if (error.code === 11000) {
    const message = error.keyPattern?.email ? 'Email already registered.' : 'Duplicate record.';
    return res.status(409).json({ success: false, message });
  }
  if (error.status === 400 || error.status === 413) {
    return res.status(400).json({ success: false, message: 'Invalid request body.' });
  }

  console.error('Request failed:', error.name);
  res.status(500).json({ success: false, message: 'Internal server error.' });
};
