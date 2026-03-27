const express = require('express');
const { checkIn, checkOut, getTodayStatus, getAttendance, getAttendanceReport } = require('../controllers/attendanceController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.post('/checkin', authorize('staff'), checkIn);
router.post('/checkout', authorize('staff'), checkOut);
router.get('/today', authorize('staff'), getTodayStatus);
router.get('/report', authorize('admin', 'manager'), getAttendanceReport);
router.get('/', getAttendance);

module.exports = router;
