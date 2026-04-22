const express = require('express');
const router = express.Router();
const {
    createAnnouncement,
    getAnnouncements,
    deleteAnnouncement
} = require('../controllers/announcementController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
    .post(protect, authorize('admin', 'teacher'), createAnnouncement)
    .get(protect, getAnnouncements);

router.route('/:id')
    .delete(protect, authorize('admin'), deleteAnnouncement);

module.exports = router;
