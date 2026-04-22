const express = require('express');
const router = express.Router();
const { applyLeave, getLeaves, updateLeaveStatus } = require('../controllers/leaveController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
    .post(protect, authorize('student'), applyLeave)
    .get(protect, getLeaves);

router.route('/:id')
    .put(protect, authorize('teacher', 'admin'), updateLeaveStatus);

module.exports = router;
