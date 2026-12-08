require('dotenv').config({ quiet: true });
const mongoose = require('mongoose');
const connectDatabase = require('./config/database');
const app = require('./app');
require('./listeners/reminderListener');
const models = [require('./models/User'), require('./models/Doctor'), require('./models/Appointment')];

async function start() {
  if (!process.env.MONGO_URI || !process.env.JWT_SECRET || process.env.JWT_SECRET === 'replace-with-a-random-secret') {
    console.error('Set MONGO_URI and a generated JWT_SECRET in backend/.env.');
    process.exitCode = 1;
    return;
  }

  const port = process.env.PORT || 5000;
  await connectDatabase();
  await Promise.all(models.map(model => model.init()));
  console.log('MongoDB connected.');
  const server = app.listen(port, () => console.log('MediSlot API listening on port ' + port));
  server.on('error', async error => {
    console.error('Server could not listen (' + error.code + ').');
    process.exitCode = 1;
    await mongoose.disconnect();
  });
}

start().catch(async error => {
  console.error('MongoDB startup failed (' + error.name + '). Check MONGO_URI and the local MongoDB server.');
  process.exitCode = 1;
  await mongoose.disconnect();
});
