const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Department = require('./models/Department');
const Subject = require('./models/Subject');

// Load env vars
dotenv.config();

// Connect to DB
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const seedData = async () => {
  try {
    // Clear existing data
    await User.deleteMany();
    await Department.deleteMany();
    await Subject.deleteMany();

    // Create departments
    const csDept = await Department.create({
      name: 'Computer Science',
      code: 'CS',
      description: 'Department of Computer Science and Engineering'
    });

    const mathDept = await Department.create({
      name: 'Mathematics',
      code: 'MATH',
      description: 'Department of Mathematics'
    });

    // Create admin user
    await User.create({
      name: 'Admin User',
      email: 'admin@university.edu',
      password: 'password123',
      role: 'admin'
    });

    // Create teacher
    const teacher = await User.create({
      name: 'Dr. John Smith',
      email: 'john.smith@university.edu',
      password: 'password123',
      role: 'teacher',
      department: csDept._id,
      teacherId: 'T001'
    });

    // Create student
    await User.create({
      name: 'Alice Johnson',
      email: 'alice.johnson@university.edu',
      password: 'password123',
      role: 'student',
      department: csDept._id,
      studentId: 'S001',
      semester: 'Spring-2024'
    });

    // Create subjects
    await Subject.create([
      {
        name: 'Introduction to Programming',
        code: 'CS101',
        credits: 3,
        department: csDept._id,
        semester: 'Spring-2024',
        description: 'Fundamentals of programming and algorithms'
      },
      {
        name: 'Data Structures',
        code: 'CS201',
        credits: 4,
        department: csDept._id,
        semester: 'Spring-2024',
        description: 'Advanced data structures and algorithms'
      },
      {
        name: 'Calculus I',
        code: 'MATH101',
        credits: 3,
        department: mathDept._id,
        semester: 'Spring-2024',
        description: 'Differential and integral calculus'
      }
    ]);

    console.log('Data seeded successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();