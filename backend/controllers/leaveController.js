const { Leave, User } = require('../models');

// @desc    Apply for Leave
// @route   POST /api/leaves
// @access  Private/Student
const applyLeave = async (req, res) => {
    const { reason, startDate, endDate } = req.body;

    // Only student applies for now, or parent? Requirement says Student submits.
    const studentId = req.user.id;

    try {
        const leave = await Leave.create({
            studentId,
            reason,
            startDate,
            endDate,
            status: 'pending'
        });
        res.status(201).json(leave);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Get Leaves
// @route   GET /api/leaves
// @access  Private
const getLeaves = async (req, res) => {
    const { status, studentId } = req.query;
    const whereClause = {};

    if (status) whereClause.status = status;

    if (req.user.role === 'student') {
        whereClause.studentId = req.user.id;
    } else if (req.user.role === 'parent') {
        if (req.user.relatedId) whereClause.studentId = req.user.relatedId;
        else return res.json([]);
    } else {
        // Teacher/Admin
        if (studentId) whereClause.studentId = studentId;
    }

    try {
        const leaves = await Leave.findAll({
            where: whereClause,
            include: [{ model: User, as: 'student', attributes: ['name', 'className', 'section'] }],
            order: [['createdAt', 'DESC']]
        });
        res.json(leaves);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Update Leave Status (Approve/Reject)
// @route   PUT /api/leaves/:id
// @access  Private/Teacher/Admin
const updateLeaveStatus = async (req, res) => {
    const { status, teacherRemarks } = req.body;

    try {
        const leave = await Leave.findByPk(req.params.id);
        if (!leave) return res.status(404).json({ message: 'Leave not found' });

        if (status) leave.status = status;
        if (teacherRemarks) leave.teacherRemarks = teacherRemarks;

        await leave.save();
        res.json(leave);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

module.exports = {
    applyLeave,
    getLeaves,
    updateLeaveStatus
};
