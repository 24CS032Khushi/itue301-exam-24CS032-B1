const router = require('express').Router();
const { list, toggleAvailability } = require('../controllers/doctorController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const requireDoctorProfile = require('../middleware/requireDoctorProfile');

router.get('/', list);
router.patch('/:id', authGuard, authorize('doctor'), requireDoctorProfile, toggleAvailability);

module.exports = router;
