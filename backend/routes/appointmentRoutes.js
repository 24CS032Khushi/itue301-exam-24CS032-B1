const router = require('express').Router();
const { book, listMine, listForDoctor, cancel, updateStatus } = require('../controllers/appointmentController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const requireDoctorProfile = require('../middleware/requireDoctorProfile');

router.post('/', authGuard, authorize('patient'), validateAppointment, book);
router.get('/my', authGuard, authorize('patient'), listMine);
router.get('/doctor', authGuard, authorize('doctor'), requireDoctorProfile, listForDoctor);
router.patch('/:id/cancel', authGuard, cancel);
router.patch('/:id/status', authGuard, authorize('doctor'), requireDoctorProfile, updateStatus);

module.exports = router;
