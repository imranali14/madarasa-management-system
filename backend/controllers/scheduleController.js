const { ClassSchedule, User } = require('../models');

// @desc    Create a new class schedule
// @route   POST /api/schedules
// @access  Private (Admin)
const createSchedule = async (req, res) => {
    try {
        const { teacherId, className, section, meetingLink, startTime } = req.body;

        const teacher = await User.findByPk(teacherId);
        if (!teacher || teacher.role !== 'teacher') {
            return res.status(400).json({ message: 'Invalid teacher selected' });
        }

        const schedule = await ClassSchedule.create({
            teacherId,
            className,
            section,
            meetingLink,
            startTime
        });

        // --- Notifications Logic ---
        // --- Notifications Logic ---
        const { Message, Announcement } = require('../models');
        const adminId = req.user.id;

        // 1. Notify Teacher (Chat)
        await Message.create({
            senderId: adminId,
            receiverId: teacherId,
            content: `New Class Scheduled: ${className} (${section}) at ${startTime}. Link: ${meetingLink}`
        });

        // 2. Find Students of this class
        const students = await User.findAll({
            where: {
                role: 'student',
                className: className,
                section: section
            },
            attributes: ['id']
        });

        // 3. Notify Students (Chat)
        if (students.length > 0) {
            const studentMessages = students.map(student => ({
                senderId: adminId,
                receiverId: student.id,
                content: `New Online Class Scheduled: ${className} (${section}) at ${startTime}. Check Online Classes tab.`
            }));
            await Message.bulkCreate(studentMessages);
        }

        // 4. Create Announcement (Backup/System Notification)
        await Announcement.create({
            title: `New Online Class: ${className}-${section}`,
            content: `A new online class has been scheduled for ${className} ${section} at ${startTime}. Teacher: ${teacher.name}.`,
            audience: 'students', // Ideally targeted, but 'students' is acceptable for now
            authorId: adminId
        });

        res.status(201).json(schedule);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get all schedules
// @route   GET /api/schedules
// @access  Private (Admin, Teacher)
const getSchedules = async (req, res) => {
    try {
        const schedules = await ClassSchedule.findAll({
            include: [{
                model: User,
                as: 'teacher',
                attributes: ['id', 'name']
            }],
            order: [['createdAt', 'DESC']]
        });
        res.json(schedules);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Delete schedule
// @route   DELETE /api/schedules/:id
// @access  Private (Admin)
const deleteSchedule = async (req, res) => {
    try {
        const schedule = await ClassSchedule.findByPk(req.params.id);
        if (!schedule) {
            return res.status(404).json({ message: 'Schedule not found' });
        }

        await schedule.destroy();
        res.json({ message: 'Schedule removed' });
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
    createSchedule,
    getSchedules,
    deleteSchedule
};
