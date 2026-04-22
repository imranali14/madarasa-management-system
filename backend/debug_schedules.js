const { sequelize, User, ClassSchedule } = require('./models');

const debug = async () => {
    try {
        console.log('--- USERS (Students) ---');
        const students = await User.findAll({ where: { role: 'student' } });
        students.forEach(s => {
            console.log(`ID: ${s.id}, Name: ${s.name}, Class: "${s.className}", Section: "${s.section}"`);
        });

        console.log('\n--- SCHEDULES ---');
        const schedules = await ClassSchedule.findAll();
        schedules.forEach(s => {
            console.log(`ID: ${s.id}, Class: "${s.className}", Section: "${s.section}", TeacherId: ${s.teacherId}`);
        });

        console.log('\n--- MATCHING LOGIC SIMULATION ---');
        for (const student of students) {
            const matches = schedules.filter(sch =>
                sch.className === student.className && sch.section === student.section
            );
            console.log(`Student ${student.name} matches ${matches.length} schedules.`);
        }

    } catch (error) {
        console.error(error);
    } finally {
        await sequelize.close();
    }
};

debug();
