const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const User = require('./User');

const Attendance = sequelize.define('Attendance', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    date: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    status: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            isIn: [['present', 'absent', 'leave']]
        }
    },
    // Foreign Keys are defined in associations, but good to have helper fields if needed
    studentId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    markedBy: {
        type: DataTypes.INTEGER,
        allowNull: false
    }
});

// We will define associations in a central index file or here if needed.
// For now, let's keep models clean and maybe do associations in server.js or a separate associations file.

module.exports = Attendance;
