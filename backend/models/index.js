const sequelize = require('../config/database');
const User = require('./User');
const Attendance = require('./Attendance');
const Leave = require('./Leave');
const Result = require('./Result');
const Homework = require('./Homework');
const HomeworkSubmission = require('./HomeworkSubmission');
const Announcement = require('./Announcement');
const Message = require('./Message');
const ClassSchedule = require('./ClassSchedule');

// ================= Associations =================

// User (Student) <-> Attendance
User.hasMany(Attendance, { foreignKey: 'studentId', as: 'attendances' });
Attendance.belongsTo(User, { foreignKey: 'studentId', as: 'student' });

// User (Student) <-> Leave
User.hasMany(Leave, { foreignKey: 'studentId', as: 'leaves' });
Leave.belongsTo(User, { foreignKey: 'studentId', as: 'student' });

// User (Student) <-> Result
User.hasMany(Result, { foreignKey: 'studentId', as: 'results' });
Result.belongsTo(User, { foreignKey: 'studentId', as: 'student' });

// User (Teacher) <-> Homework
User.hasMany(Homework, { foreignKey: 'teacherId', as: 'assignedHomework' });
Homework.belongsTo(User, { foreignKey: 'teacherId', as: 'teacher' });

// Homework <-> Submission
Homework.hasMany(HomeworkSubmission, { foreignKey: 'homeworkId', as: 'submissions' });
HomeworkSubmission.belongsTo(Homework, { foreignKey: 'homeworkId', as: 'homework' });

User.hasMany(HomeworkSubmission, { foreignKey: 'studentId', as: 'homeworkSubmissions' });
HomeworkSubmission.belongsTo(User, { foreignKey: 'studentId', as: 'student' });

// User <-> Announcement
User.hasMany(Announcement, { foreignKey: 'authorId', as: 'announcements' });
Announcement.belongsTo(User, { foreignKey: 'authorId', as: 'author' });

// User <-> Message (Sent)
User.hasMany(Message, { foreignKey: 'senderId', as: 'sentMessages' });
Message.belongsTo(User, { foreignKey: 'senderId', as: 'sender' });

// User <-> Message (Received)
User.hasMany(Message, { foreignKey: 'receiverId', as: 'receivedMessages' });
Message.belongsTo(User, { foreignKey: 'receiverId', as: 'receiver' });

// User (Teacher) <-> ClassSchedule
User.hasMany(ClassSchedule, { foreignKey: 'teacherId', as: 'schedules' });
ClassSchedule.belongsTo(User, { foreignKey: 'teacherId', as: 'teacher' });

module.exports = {
    sequelize,
    User,
    Attendance,
    Leave,
    Result,
    Homework,
    HomeworkSubmission,
    Announcement,
    Message,
    ClassSchedule
};
