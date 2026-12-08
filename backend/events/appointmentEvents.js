const { EventEmitter } = require('node:events');

class AppointmentEvents extends EventEmitter {
  booked(details) {
    this.emit('appointment-booked', details);
  }
}

module.exports = new AppointmentEvents();
