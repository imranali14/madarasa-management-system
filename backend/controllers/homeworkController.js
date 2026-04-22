const { Homework, HomeworkSubmission, User } = require('../models');

// @desc    Create Homework
// @route   POST /api/homework
// @access  Private/Teacher
const createHomework = async (req, res) => {
    try {
        const { title, description, dueDate, targetClass } = req.body;
        const attachmentUrl = req.file ? `/uploads/${req.file.filename}` : null;

        const homework = await Homework.create({
            title,
            description,
            dueDate,
            targetClass,
            teacherId: req.user.id,
            attachmentUrl
        });

        res.status(201).json(homework);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get Homework
// @route   GET /api/homework
// @access  Private
const getHomework = async (req, res) => {
    const { targetClass, teacherId } = req.query;
    const whereClause = {};

    if (targetClass) whereClause.targetClass = targetClass;
    if (teacherId) whereClause.teacherId = teacherId;

    if (req.user.role === 'student') {
        // Filter by student's class
        if (req.user.className) whereClause.targetClass = req.user.className;
    }

    try {
        const homework = await Homework.findAll({
            where: whereClause,
            include: [{ model: User, as: 'teacher', attributes: ['name'] }],
            order: [['createdAt', 'DESC']]
        });
        res.json(homework);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Submit Homework
// @route   POST /api/homework/:id/submit
// @access  Private/Student
const submitHomework = async (req, res) => {
    const { content } = req.body;
    const homeworkId = req.params.id;
    const studentId = req.user.id;

    try {
        // Check if submission exists
        let submission = await HomeworkSubmission.findOne({ where: { homeworkId, studentId } });

        if (submission) {
            submission.content = content;
            submission.submittedAt = new Date();
            await submission.save();
            res.json(submission);
        } else {
            submission = await HomeworkSubmission.create({
                homeworkId,
                studentId,
                content
            });
            res.status(201).json(submission);
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    View Submissions for a specific homework
// @route   GET /api/homework/:id/submissions
// @access  Private/Teacher
const getSubmissions = async (req, res) => {
    try {
        const submissions = await HomeworkSubmission.findAll({
            where: { homeworkId: req.params.id },
            include: [{ model: User, as: 'student', attributes: ['name', 'className'] }]
        });
        res.json(submissions);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};


// @desc    Grade Submission
// @route   PUT /api/homework/submissions/:id
// @access  Private/Teacher
const gradeSubmission = async (req, res) => {
    const { remarks, grade } = req.body;

    try {
        const submission = await HomeworkSubmission.findByPk(req.params.id);
        if (!submission) return res.status(404).json({ message: 'Submission not found' });

        if (remarks) submission.remarks = remarks;
        if (grade) submission.grade = grade;
        submission.status = 'graded';

        await submission.save();
        res.json(submission);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

module.exports = {
    createHomework,
    getHomework,
    submitHomework,
    getSubmissions,
    gradeSubmission
};
