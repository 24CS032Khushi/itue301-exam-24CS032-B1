const router = require('express').Router();
const { book, listMine, cancel, updateStatus } = require('../controllers/appointmentController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');

router.post('/', authGuard, authorize('patient'), validateAppointment, book);
router.get('/my', authGuard, authorize('patient'), listMine);
router.patch('/:id/cancel', authGuard, cancel);
router.patch('/:id/status', authGuard, authorize('doctor'), updateStatus);

module.exports = router;
