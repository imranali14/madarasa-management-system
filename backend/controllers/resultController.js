const { Result, User } = require('../models');

// @desc    Create or Update Result
// @route   POST /api/results
// @access  Private/Teacher/Admin
const createResult = async (req, res) => {
    const { studentId, examSession, subjects } = req.body;

    try {
        // Check if result already exists for this session
        let result = await Result.findOne({ where: { studentId, examSession } });

        if (result) {
            // Update
            result.subjects = subjects;
            result.generatedDate = new Date(); // Update date
            await result.save();
            res.json(result);
        } else {
            // Create
            result = await Result.create({
                studentId,
                examSession,
                subjects
            });
            res.status(201).json(result);
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Get Results
// @route   GET /api/results
// @access  Private
const getResults = async (req, res) => {
    const { studentId, examSession } = req.query;
    const whereClause = {};

    if (examSession) whereClause.examSession = examSession;

    // Role restrictions
    if (req.user.role === 'student') {
        whereClause.studentId = req.user.id;
    } else if (req.user.role === 'parent') {
        if (req.user.relatedId) {
            whereClause.studentId = req.user.relatedId;
        } else {
            return res.json([]);
        }
    } else {
        if (studentId) whereClause.studentId = studentId;
    }

    try {
        const results = await Result.findAll({
            where: whereClause,
            include: [{ model: User, as: 'student', attributes: ['name', 'className', 'section'] }]
        });
        res.json(results);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Get Single Result
// @route   GET /api/results/:id
// @access  Private
const getResultById = async (req, res) => {
    try {
        const result = await Result.findByPk(req.params.id, {
            include: [{ model: User, as: 'student', attributes: ['name', 'className', 'section'] }]
        });

        if (!result) return res.status(404).json({ message: 'Result not found' });

        // Authorization check
        if (req.user.role === 'student' && result.studentId !== req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }
        if (req.user.role === 'parent' && result.studentId !== req.user.relatedId) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        res.json(result);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

module.exports = {
    createResult,
    getResults,
    getResultById
};
