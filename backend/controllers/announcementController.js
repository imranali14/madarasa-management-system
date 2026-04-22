const { Announcement, User } = require('../models');
const { Op } = require('sequelize');

// @desc    Create Announcement
// @route   POST /api/announcements
// @access  Private/Admin/Teacher
const createAnnouncement = async (req, res) => {
    const { title, content, audience } = req.body;

    // Teachers can only post to ALL (as per initial req? or maybe students/teachers?)
    // User said: "Any announcement made by a teacher should be visible to everyone."
    // User said for Admin: "options to choose the audience"

    // Let's allow passing audience, but if teacher defaults to 'all' or similar?
    // "Any announcement made by a teacher should be visible to everyone" -> audience='all'.

    let finalAudience = audience;
    if (req.user.role === 'teacher') {
        finalAudience = 'all';
    }

    try {
        const announcement = await Announcement.create({
            title,
            content,
            audience: finalAudience,
            authorId: req.user.id
        });
        res.status(201).json(announcement);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Get Announcements
// @route   GET /api/announcements
// @access  Private
const getAnnouncements = async (req, res) => {
    try {
        const role = req.user.role;
        let whereClause = {};

        if (role !== 'admin') {
            // Filter based on audience
            // Audience types: 'all', 'teachers', 'students', 'parents', 'students_teachers'
            const roleMap = {
                'teacher': ['all', 'teachers', 'students_teachers'],
                'student': ['all', 'students', 'students_teachers'],
                'parent': ['all', 'parents']
            };

            const allowedAudiences = roleMap[role] || ['all'];
            whereClause.audience = { [Op.in]: allowedAudiences };
        }

        const announcements = await Announcement.findAll({
            where: whereClause,
            include: [{ model: User, as: 'author', attributes: ['name', 'role'] }],
            order: [['createdAt', 'DESC']]
        });
        res.json(announcements);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Delete Announcement
// @route   DELETE /api/announcements/:id
// @access  Private/Admin
const deleteAnnouncement = async (req, res) => {
    try {
        const announcement = await Announcement.findByPk(req.params.id);
        if (announcement) {
            await announcement.destroy();
            res.json({ message: 'Announcement removed' });
        } else {
            res.status(404).json({ message: 'Not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
    createAnnouncement,
    getAnnouncements,
    deleteAnnouncement
};
