const express = require('express');
const router = express.Router();
const {
    createHomework,
    getHomework,
    submitHomework,
    getSubmissions,
    gradeSubmission
} = require('../controllers/homeworkController');
const upload = require('../middleware/uploadMiddleware');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, authorize('teacher', 'admin'), upload.single('attachment'), createHomework);
router.get('/', protect, getHomework);

router.post('/:id/submit', protect, authorize('student'), submitHomework);
router.get('/:id/submissions', protect, authorize('teacher', 'admin'), getSubmissions);
router.put('/submissions/:id', protect, authorize('teacher', 'admin'), gradeSubmission);

module.exports = router;
