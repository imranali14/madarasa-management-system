const express = require('express');
const router = express.Router();
const { getAllUsers, getUserById, updateUser, deleteUser, getAssignedStudents } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
    .get(protect, authorize('admin'), getAllUsers)
    .post(protect, authorize('admin'), require('../controllers/authController').registerUser);

router.get('/assigned', protect, authorize('teacher'), getAssignedStudents);

router.route('/:id')
    .get(protect, getUserById)
    .put(protect, authorize('admin'), updateUser)
    .delete(protect, authorize('admin'), deleteUser);

module.exports = router;
