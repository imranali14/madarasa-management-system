const { Attendance, User, Leave } = require('../models');
const { Op } = require('sequelize');

// @desc    Mark attendance (Single or Bulk)
// @route   POST /api/attendance
// @access  Private/Teacher/Admin
const markAttendance = async (req, res) => {
    const data = req.body;
    const markedBy = req.user.id;

    try {
        if (Array.isArray(data)) {
            // Bulk Create
            const records = data.map(record => ({
                studentId: record.studentId,
                date: record.date,
                status: record.status,
                markedBy
            }));

            // Using loop or bulkCreate. bulkCreate is faster but validation can be tricky.
            const created = await Attendance.bulkCreate(records);
            res.status(201).json({ message: 'Attendance marked', count: created.length });
        } else {
            // Single Create
            const { studentId, date, status } = data;
            const record = await Attendance.create({
                studentId, date, status, markedBy
            });
            res.status(201).json(record);
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Get attendance records
// @route   GET /api/attendance
// @access  Private
const getAttendance = async (req, res) => {
    const { studentId, startDate, endDate, class: className, section } = req.query;

    let whereClause = {};

    // Date Filters
    if (startDate && endDate) {
        whereClause.date = { [Op.between]: [startDate, endDate] };
    } else if (startDate) {
        whereClause.date = { [Op.gte]: startDate };
    }

    // Role Restrictions
    if (req.user.role === 'student') {
        whereClause.studentId = req.user.id;
    } else if (req.user.role === 'parent') {
        // Find students related to this parent
        // Optimized: user.relatedId or look up students where relatedId = parent.id if schema was reversed
        // Assume parent has relateId pointing to student for simplified 1-1 case or query Users table
        if (req.user.relatedId) {
            whereClause.studentId = req.user.relatedId;
        } else {
            return res.json([]); // No linked student
        }
    } else {
        // Admin/Teacher can filter by studentId
        if (studentId) whereClause.studentId = studentId;
    }

    // Include User to filter by class/section if needed
    let includeClause = [{
        model: User,
        as: 'student',
        attributes: ['name', 'id', 'className', 'section', 'relatedId'],
        where: {}
    }];

    if (className) includeClause[0].where.className = className;
    if (section) includeClause[0].where.section = section;

    try {
        const attendance = await Attendance.findAll({
            where: whereClause,
            include: includeClause,
            order: [['date', 'DESC']]
        });
        res.json(attendance);
    } catch (error) {
        res.status(500).json({ message: 'Server Error' });
    }
};

const joinClass = async (req, res) => {
    try {
        const studentId = req.user.id;
        const { scheduleId } = req.body; // Expect scheduleId now

        const student = await User.findByPk(studentId);
        if (!student) return res.status(404).json({ message: 'Student not found' });

        const date = new Date().toISOString().split('T')[0];

        // 1. Mark Attendance
        // Check if already marked for this date (agnostic of specific class for now, or make it class-specific?)
        // Requirement: "mark attendance automatically". simpler to keep it daily property for now.
        const existingAttendance = await Attendance.findOne({
            where: { studentId, date }
        });

        if (!existingAttendance) {
            await Attendance.create({
                studentId,
                date,
                status: 'present',
                markedBy: 'auto'
            });
        } else if (existingAttendance.status === 'absent') {
            existingAttendance.status = 'present';
            existingAttendance.markedBy = 'auto';
            await existingAttendance.save();
        }

        // 2. Schedule Validation (if ID provided)
        if (scheduleId) {
            const { ClassSchedule } = require('../models');
            const schedule = await ClassSchedule.findByPk(scheduleId);

            if (schedule) {
                // Optional: Server-side time check can go here if we want to be strict
                return res.json({ meetingLink: schedule.meetingLink });
            }
        }

        // Fallback for legacy calls or if no ID sent (return success but no link)
        return res.json({ message: 'Attendance marked' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Get Class Info (Zoom Link & Time)
// @route   GET /api/attendance/class-info
// @access  Private (Student/Teacher)
const getClassInfo = async (req, res) => {
    try {
        const { ClassSchedule, User } = require('../models');

        if (req.user.role === 'teacher') {
            // Return all schedules for this teacher
            const schedules = await ClassSchedule.findAll({
                where: { teacherId: req.user.id }
            });
            return res.json({ schedules }); // Changed structure to return array
        }

        if (req.user.role === 'student') {
            // Find schedule matching student's class and section
            // Note: There might be multiple subjects/schedules eventually, but per previous logic we look for "The Class"
            // For now, let's return ALL schedules that match their class/section
            // OR finding the teacher assigned to this class specifically? 
            // The requirement says "Link in Online Class tab for students... of that specific class."

            const schedules = await ClassSchedule.findAll({
                where: {
                    className: req.user.className,
                    section: req.user.section
                },
                include: [{
                    model: User,
                    as: 'teacher',
                    attributes: ['name']
                }]
            });

            // Map to cleaner structure
            const data = schedules.map(sch => ({
                id: sch.id,
                meetingLink: sch.meetingLink,
                classTime: sch.startTime,
                teacherName: sch.teacher.name,
                subject: 'General' // We don't have subject in schedule yet, can assume based on teacher or add later
            }));

            return res.json({ schedules: data });
        }

        return res.status(400).json({ message: 'Invalid role' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = {
    markAttendance,
    getAttendance,
    joinClass,
    getClassInfo
};
