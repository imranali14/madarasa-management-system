const express = require('express');
const router = express.Router();
const {
    createSchedule,
    getSchedules,
    deleteSchedule
} = require('../controllers/scheduleController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, authorize('admin'), createSchedule);
router.get('/', protect, authorize('admin', 'teacher'), getSchedules);
router.delete('/:id', protect, authorize('admin'), deleteSchedule);

module.exports = router;
