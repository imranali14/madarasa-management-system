const { sequelize, User } = require('./models');
const bcrypt = require('bcrypt');
const dotenv = require('dotenv');

dotenv.config();

const seedAdmin = async () => {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');
        await sequelize.sync(); // Ensure tables exist

        // Check if admin exists
        const adminExists = await User.findOne({ where: { email: 'admin@madrasa.com' } });

        if (adminExists) {
            console.log('Admin user already exists.');
            process.exit();
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('admin123', salt);

        // Create Admin
        await User.create({
            name: 'Super Admin',
            email: 'admin@madrasa.com',
            password: hashedPassword,
            role: 'admin'
        });

        console.log('Admin user created successfully.');
        console.log('Email: admin@madrasa.com');
        console.log('Password: admin123');

        process.exit();
    } catch (error) {
        console.error('Error seeding admin:', error);
        process.exit(1);
    }
};

seedAdmin();
