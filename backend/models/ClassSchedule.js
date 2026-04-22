const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ClassSchedule = sequelize.define('ClassSchedule', {
    className: {
        type: DataTypes.STRING,
        allowNull: false
    },
    section: {
        type: DataTypes.STRING,
        allowNull: false
    },
    meetingLink: {
        type: DataTypes.STRING,
        allowNull: false
    },
    startTime: {
        type: DataTypes.STRING, // HH:mm
        allowNull: false
    },
    dayOfWeek: {
        type: DataTypes.STRING,
        defaultValue: 'Daily'
    },
    teacherId: {
        type: DataTypes.INTEGER,
        allowNull: false
    }
}, {
    timestamps: true
});

module.exports = ClassSchedule;
