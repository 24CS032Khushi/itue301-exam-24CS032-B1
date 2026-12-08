const Doctor = require('../models/Doctor');
const NodeCache = require('node-cache');

const cache = new NodeCache({ stdTTL: 60, useClones: false });
const cacheKey = 'doctors:all';
let directoryVersion = 0;

exports.list = async (req, res) => {
  const cached = cache.get(cacheKey);
  if (cached !== undefined) {
    return res.set('X-Cache', 'HIT').json({ success: true, doctors: cached });
  }

  const version = directoryVersion;
  const doctors = await Doctor.find().lean();
  // A read that overlaps an availability update must not refill the cache.
  if (version === directoryVersion) cache.set(cacheKey, doctors);
  res.set('X-Cache', 'MISS').json({ success: true, doctors });
};

exports.toggleAvailability = async (req, res) => {
  const doctor = await Doctor.findByIdAndUpdate(req.params.id, [
    { $set: { isAvailable: { $not: ['$isAvailable'] } } }
  ], { returnDocument: 'after', updatePipeline: true });
  if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found.' });
  directoryVersion++;
  cache.del(cacheKey);
  res.json({ success: true, doctor });
};
