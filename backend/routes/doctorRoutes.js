const router = require('express').Router();
const { list, toggleAvailability } = require('../controllers/doctorController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

router.get('/', list);
router.patch('/:id', authGuard, authorize('doctor'), toggleAvailability);

module.exports = router;
