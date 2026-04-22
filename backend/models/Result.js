const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Result = sequelize.define('Result', {
    examSession: {
        type: DataTypes.STRING,
        allowNull: false
    },
    // Store subjects as JSON string
    subjects: {
        type: DataTypes.TEXT,
        allowNull: false,
        get() {
            const rawValue = this.getDataValue('subjects');
            return rawValue ? JSON.parse(rawValue) : [];
        },
        set(value) {
            this.setDataValue('subjects', JSON.stringify(value));
        }
    },
    generatedDate: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    },
    studentId: {
        type: DataTypes.INTEGER,
        allowNull: false
    }
});

module.exports = Result;
