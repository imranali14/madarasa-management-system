const express = require('express');
const router = express.Router();
const { createResult, getResults, getResultById } = require('../controllers/resultController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
    .post(protect, authorize('admin', 'teacher'), createResult)
    .get(protect, getResults);

router.route('/:id')
    .get(protect, getResultById);

module.exports = router;
