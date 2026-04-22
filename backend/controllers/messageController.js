const { Message, User } = require('../models');
const { Op } = require('sequelize');

// @desc    Get contacts (People to chat with)
// @route   GET /api/messages/contacts
// @access  Private
const getContacts = async (req, res) => {
    try {
        const currentUser = req.user;
        let whereClause = {};

        // Rules:
        // Admin: Everyone
        // Teacher: Students, Parents, Admin
        // Student: Teachers, Admin
        // Parent: Teachers, Admin

        if (currentUser.role === 'teacher') {
            whereClause.role = { [Op.in]: ['student', 'parent', 'admin'] };
        } else if (currentUser.role === 'student' || currentUser.role === 'parent') {
            whereClause.role = { [Op.in]: ['teacher', 'admin'] };
        }
        // Admin sees everyone (no filter needed, maybe exclude self?)

        const contacts = await User.findAll({
            where: {
                ...whereClause,
                id: { [Op.ne]: currentUser.id } // Exclude self
            },
            attributes: ['id', 'name', 'role', 'className', 'section']
        });

        res.json(contacts);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get conversation
// @route   GET /api/messages/:userId
// @access  Private
const getMessages = async (req, res) => {
    try {
        const otherUserId = req.params.userId;
        const myId = req.user.id;

        const messages = await Message.findAll({
            where: {
                [Op.or]: [
                    { senderId: myId, receiverId: otherUserId },
                    { senderId: otherUserId, receiverId: myId }
                ]
            },
            order: [['createdAt', 'ASC']]
        });

        res.json(messages);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Send Message
// @route   POST /api/messages/:userId
// @access  Private
const sendMessage = async (req, res) => {
    try {
        const receiverId = req.params.userId;
        const { content } = req.body;

        const message = await Message.create({
            senderId: req.user.id,
            receiverId,
            content
        });

        res.status(201).json(message);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
    getContacts,
    getMessages,
    sendMessage
};
