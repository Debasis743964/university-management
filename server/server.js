const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/database');
const colors = require('colors');

const User = require('./models/User');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Enable CORS
app.use(cors());

// Make uploads folder static
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Route files
const auth = require('./routes/auth');
const users = require('./routes/users');
const announcements = require('./routes/announcements');
const attendance = require('./routes/attendance');
const marks = require('./routes/marks');
const resources = require('./routes/resources');
const dashboard = require('./routes/dashboard');
const sections = require('./routes/sections');
const lecturePlan = require('./routes/lecturePlan'); // ADD THIS LINE

// Mount routers
app.use('/api/auth', auth);
app.use('/api/users', users);
app.use('/api/announcements', announcements);
app.use('/api/attendance', attendance);
app.use('/api/marks', marks);
app.use('/api/resources', resources);
app.use('/api/dashboard', dashboard);
app.use('/api/sections', sections);
app.use('/api/lecture-plan', lecturePlan); // ADD THIS LINE

// Basic route for testing
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'University Management System API is running!',
    timestamp: new Date().toISOString()
  });
});

// Handle undefined routes
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack.red);
  res.status(500).json({
    success: false,
    message: 'Server Error',
    error: process.env.NODE_ENV === 'production' ? {} : err.stack
  });
});

// Add this temporary route to server.js to check users
app.get('/api/debug/users', async (req, res) => {
  try {
    const users = await User.find().select('name email role');
    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

const PORT = process.env.PORT || 5000;

const server = app.listen(
  PORT,
  console.log(
    `Server running in ${process.env.NODE_ENV} mode on port ${PORT}`.yellow.bold
  )
);

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.log(`Error: ${err.message}`.red);
  // Close server & exit process
  server.close(() => {
    process.exit(1);
  });
});