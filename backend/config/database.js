const mongoose = require('mongoose');

module.exports = function connectDatabase() {
  return mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });
};
