const express = require('express');
const User = require('../models/User');
const Announcement = require('../models/Announcement');
const Attendance = require('../models/Attendance');
const Marks = require('../models/Marks');
const Resource = require('../models/Resource');
const Section = require('../models/Section');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Get admin dashboard stats
// @route   GET /api/dashboard/admin
// @access  Private/Admin
router.get('/admin', protect, authorize('admin'), async (req, res) => {
  try {
    const [totalStudents, totalTeachers, totalAnnouncements] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'teacher' }),
      Announcement.countDocuments()
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalStudents,
        totalTeachers,
        totalAnnouncements,
        activeUsers: totalStudents + totalTeachers
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// @desc    Get teacher dashboard stats
// @route   GET /api/dashboard/teacher
// @access  Private/Teacher
router.get('/teacher', protect, authorize('teacher'), async (req, res) => {
  try {
    const teacherId = req.user.id;
    
    // Get teacher's sections
    const sections = await Section.find({ teacher: teacherId }).populate('students');
    
    const totalStudents = sections.reduce((sum, section) => sum + section.students.length, 0);
    const classesToday = sections.reduce((sum, section) => {
      const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
      return sum + section.schedule.filter(s => s.day === today).length;
    }, 0);
    
    const resourcesUploaded = await Resource.countDocuments({ uploadedBy: teacherId });

    res.status(200).json({
      success: true,
      data: {
        totalStudents,
        classesToday,
        pendingAttendance: 0, // You can calculate this based on today's unattended classes
        resourcesUploaded
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

// @desc    Get student dashboard stats
// @route   GET /api/dashboard/student
// @access  Private/Student
router.get('/student', protect, authorize('student'), async (req, res) => {
  try {
    const studentId = req.user.id;
    
    // Calculate attendance percentage
    const attendanceRecords = await Attendance.find({ student: studentId });
    const totalClasses = attendanceRecords.length;
    const presentClasses = attendanceRecords.filter(a => a.status === 'present').length;
    const attendancePercentage = totalClasses > 0 ? (presentClasses / totalClasses) * 100 : 0;

    // Calculate average marks
    const marks = await Marks.find({ student: studentId });
    const averageMarks = marks.length > 0 
      ? marks.reduce((sum, mark) => sum + (mark.marksObtained / mark.totalMarks) * 100, 0) / marks.length 
      : 0;

    // Count available resources
    const studentSections = await Section.find({ students: studentId });
    const resourcesAvailable = await Resource.countDocuments({ 
      section: { $in: studentSections.map(s => s._id) }
    });

    res.status(200).json({
      success: true,
      data: {
        attendance: Math.round(attendancePercentage),
        averageMarks: Math.round(averageMarks),
        pendingAssignments: 0, // You can calculate this based on due assignments
        resourcesAvailable
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
});

module.exports = router;