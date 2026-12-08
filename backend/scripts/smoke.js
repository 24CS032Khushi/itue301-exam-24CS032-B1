const assert = require('node:assert/strict');
const { randomUUID, randomBytes } = require('node:crypto');
const { spawnSync } = require('node:child_process');
const { once } = require('node:events');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const connectDatabase = require('../config/database');
const app = require('../app');
const models = [require('../models/User'), require('../models/Doctor'), require('../models/Appointment')];

const dbName = 'medislot_smoke_' + randomUUID().replaceAll('-', '');
process.env.MONGO_URI = 'mongodb://127.0.0.1:27017/' + dbName;
process.env.JWT_SECRET = randomBytes(48).toString('hex');
const password = randomBytes(24).toString('hex');

async function smoke() {
  let server;
  try {
    await connectDatabase();
    await Promise.all(models.map(model => model.init()));
    const seed = spawnSync(process.execPath, ['scripts/seed.js'], {
      env: { ...process.env, SEED_PASSWORD: password }, stdio: 'inherit'
    });
    assert.equal(seed.status, 0, 'Seed script');

    server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const base = 'http://127.0.0.1:' + server.address().port + '/api/v1';

    async function request(method, path, expected, body, token) {
      const headers = {};
      if (body !== undefined) headers['Content-Type'] = 'application/json';
      if (token) headers.Authorization = 'Bearer ' + token;
      const response = await fetch(base + path, { method, headers, body: JSON.stringify(body) });
      assert.equal(response.status, expected, method + ' ' + path);
      const data = await response.json();
      assert.equal(data.success, expected < 400);
      assert.doesNotMatch(JSON.stringify(data), /"password"\s*:/);
      return data;
    }

    async function measureDirectory(expectedCache) {
      const start = performance.now();
      const response = await fetch(base + '/doctors');
      const { doctors } = await response.json();
      const ms = performance.now() - start;
      assert.equal(response.status, 200);
      assert.equal(response.headers.get('X-Cache'), expectedCache);
      return { doctors, ms };
    }

    await request('GET', '/appointments/unknown', 404);
    await request('GET', '/appointments/my', 401);
    const accounts = { name: 'Smoke Patient', email: 'smoke@medislot.test', password, phone: '1234567890', role: 'admin' };
    const { user } = await request('POST', '/auth/register', 201, accounts);
    assert.equal(user.role, 'patient');
    await request('POST', '/auth/register', 409, accounts);
    const validation = await request('POST', '/auth/register', 400, { ...accounts, phone: 'bad' });
    assert.ok(validation.errors.length);
    await request('POST', '/auth/login', 401, { email: accounts.email, password: 'wrong-password' });

    const { token } = await request('POST', '/auth/login', 200, accounts);
    const claims = jwt.verify(token, process.env.JWT_SECRET);
    assert.equal(claims.id, user.id);
    assert.equal(claims.role, 'patient');
    assert.equal(claims.exp - claims.iat, 3600);
    const expired = jwt.sign({ id: user.id, role: 'patient' }, process.env.JWT_SECRET, { expiresIn: -1 });
    await request('GET', '/appointments/my', 401, undefined, expired);
    const { token: doctorToken } = await request('POST', '/auth/login', 200, { email: 'asha@medislot.test', password });
    const { token: devToken } = await request('POST', '/auth/login', 200, { email: 'dev@medislot.test', password });
    const { token: miraToken } = await request('POST', '/auth/login', 200, { email: 'mira@medislot.test', password });
    const { token: otherToken } = await request('POST', '/auth/login', 200, { email: 'patient@medislot.test', password });
    const firstMiss = await measureDirectory('MISS');
    const { doctors } = firstMiss;
    assert.equal(doctors.length, 3);
    const doctor = doctors.find(item => item.name === 'Dr. Asha Shah');
    const unavailable = doctors.find(item => !item.isAvailable);
    assert.ok(unavailable);
    const availabilityPath = '/doctors/' + doctor._id;
    await request('PATCH', availabilityPath, 403, undefined, token);
    await request('PATCH', availabilityPath, 403, undefined, devToken);
    await request('GET', '/appointments/doctor', 401);
    await request('GET', '/appointments/doctor', 403, undefined, token);
    assert.equal((await request('GET', '/appointments/doctor', 200, undefined, miraToken)).doctor._id, unavailable._id);
    const firstHit = await measureDirectory('HIT');
    assert.deepEqual(firstHit.doctors, doctors);
    const misses = [firstMiss.ms];
    const hits = [firstHit.ms];
    for (const available of [false, true]) {
      assert.equal((await request('PATCH', availabilityPath, 200, undefined, doctorToken)).doctor.isAvailable, available);
      const miss = await measureDirectory('MISS');
      const hit = await measureDirectory('HIT');
      assert.equal(miss.doctors.find(item => item._id === doctor._id).isAvailable, available);
      assert.deepEqual(hit.doctors, miss.doctors);
      misses.push(miss.ms);
      hits.push(hit.ms);
    }
    for (const [cache, samples] of [['MISS', misses], ['HIT', hits]]) {
      const average = samples.reduce((total, sample) => total + sample, 0) / samples.length;
      console.log(`Cache ${cache} (ms): ${samples.map(sample => sample.toFixed(2)).join(', ')} | average ${average.toFixed(2)}`);
    }

    const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    const body = { doctorId: doctor._id, date: tomorrow, timeSlot: '09:00', visitType: 'video', fee: 1 };
    for (const invalid of [{ doctorId: 'bad' }, { date: '2000-01-01' }, { date: '2099-02-30' }, { timeSlot: '09:15' }, { visitType: 'phone' }, { doctorId: unavailable._id }, { doctorId: '000000000000000000000000' }]) {
      await request('POST', '/appointments', 400, { ...body, ...invalid }, token);
    }

    const { appointment } = await request('POST', '/appointments', 201, body, token);
    assert.equal(appointment.fee, Math.round(doctor.consultationFee * 0.8));
    assert.equal(appointment.date, tomorrow + 'T00:00:00.000Z');
    const inbox = await request('GET', '/appointments/doctor', 200, undefined, doctorToken);
    assert.equal(inbox.doctor._id, doctor._id);
    assert.equal(inbox.appointments[0].patientId.name, accounts.name);
    assert.equal(inbox.appointments[0].appointmentNo, appointment.appointmentNo);
    assert.equal(inbox.appointments[0].patientId.email, undefined);
    assert.equal((await request('GET', '/appointments/doctor', 200, undefined, devToken)).appointments.length, 0);
    await request('PATCH', '/appointments/' + appointment._id + '/status', 404, { status: 'checked-in' }, devToken);
    await request('POST', '/appointments', 409, { ...body, date: tomorrow + 'T18:00:00Z' }, otherToken);
    assert.equal((await request('GET', '/appointments/my', 200, undefined, otherToken)).appointments.length, 0);
    const { appointments } = await request('GET', '/appointments/my', 200, undefined, token);
    assert.equal(appointments[0].doctorId.name, doctor.name);
    assert.equal(appointments[0].doctorId.specialization, doctor.specialization);

    const cancel = '/appointments/' + appointment._id + '/cancel';
    await request('PATCH', '/appointments/bad/cancel', 400, undefined, token);
    await request('PATCH', cancel, 403, undefined, otherToken);
    assert.equal((await request('PATCH', cancel, 200, undefined, token)).appointment.status, 'cancelled');
    await request('PATCH', cancel, 400, undefined, token);

    const reuse = await request('POST', '/appointments', 201, { ...body, visitType: 'in-person' }, otherToken);
    assert.equal(reuse.appointment.fee, doctor.consultationFee);
    assert.notEqual(reuse.appointment.appointmentNo, appointment.appointmentNo);
    const path = '/appointments/' + reuse.appointment._id + '/status';
    await request('PATCH', path, 403, { status: 'checked-in' }, otherToken);
    await request('PATCH', path, 400, { status: 'completed' }, doctorToken);
    for (const status of ['checked-in', 'in-consultation', 'completed']) {
      assert.equal((await request('PATCH', path, 200, { status }, doctorToken)).appointment.status, status);
      const patientView = await request('GET', '/appointments/my', 200, undefined, otherToken);
      assert.equal(patientView.appointments.find(item => item._id === reuse.appointment._id).status, status);
    }
    await request('PATCH', path, 400, { status: 'checked-in' }, doctorToken);
    console.log('MongoDB-backed API smoke checks passed.');
  } finally {
    if (server?.listening) await new Promise(resolve => server.close(resolve));
    try {
      if (mongoose.connection.readyState === 1) await mongoose.connection.dropDatabase();
    } finally {
      await mongoose.disconnect();
    }
  }
}

smoke().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
