const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const HomeworkSubmission = sequelize.define('HomeworkSubmission', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    content: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    submittedAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    },
    remarks: {
        type: DataTypes.STRING
    },
    grade: {
        type: DataTypes.STRING
    },
    status: {
        type: DataTypes.STRING,
        defaultValue: 'submitted'
    },
    studentId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    homeworkId: {
        type: DataTypes.INTEGER,
        allowNull: false
    }
});

module.exports = HomeworkSubmission;
