const express = require('express');
const router = express.Router();
const { markAttendance, getAttendance, joinClass, getClassInfo } = require('../controllers/attendanceController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, authorize('admin', 'teacher'), markAttendance);
router.get('/', protect, getAttendance);
router.post('/join', protect, authorize('student'), joinClass);
router.get(
    '/class-info',
    protect,
    authorize('student', 'teacher'),
    getClassInfo
);
module.exports = router;
