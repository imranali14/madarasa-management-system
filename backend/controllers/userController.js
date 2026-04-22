const { User } = require('../models');
const bcrypt = require('bcrypt');

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
const getAllUsers = async (req, res) => {
    try {
        const users = await User.findAll({ attributes: { exclude: ['password'] } });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Get single user
// @route   GET /api/users/:id
// @access  Private (Admin or Self)
const getUserById = async (req, res) => {
    try {
        const user = await User.findByPk(req.params.id, { attributes: { exclude: ['password'] } });
        if (user) {
            res.json(user);
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private/Admin
const updateUser = async (req, res) => {
    try {
        const user = await User.findByPk(req.params.id);

        if (user) {
            user.name = req.body.name || user.name;
            user.email = req.body.email || user.email;
            user.role = req.body.role || user.role;
            user.className = req.body.className || user.className;
            user.section = req.body.section || user.section;
            user.relatedId = req.body.relatedId || user.relatedId;
            user.relatedId = req.body.relatedId || user.relatedId;
            user.meetingLink = req.body.meetingLink || user.meetingLink;
            user.classTime = req.body.classTime || user.classTime;

            if (req.body.password) {
                const salt = await bcrypt.genSalt(10);
                user.password = await bcrypt.hash(req.body.password, salt);
            }

            const updatedUser = await user.save();

            // Return user without password
            const responseUser = updatedUser.toJSON();
            delete responseUser.password;

            res.json(responseUser);
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
    try {
        const user = await User.findByPk(req.params.id);

        if (user) {
            await user.destroy();
            res.json({ message: 'User removed' });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

const getAssignedStudents = async (req, res) => {
    try {
        const teacher = await User.findByPk(req.user.id);
        if (teacher.role !== 'teacher') {
            return res.status(403).json({ message: 'Not authorized' });
        }

        const students = await User.findAll({
            where: {
                role: 'student',
                className: teacher.className,
                section: teacher.section
            },
            attributes: { exclude: ['password'] }
        });

        res.json(students);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser,
    getAssignedStudents
};
