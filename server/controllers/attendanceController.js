const Attendance = require('../models/Attendance');
const Section = require('../models/Section');
const User = require('../models/User');

// @desc    Mark attendance for a section
// @route   POST /api/attendance/mark
// @access  Private/Teacher
exports.markAttendance = async (req, res, next) => {
  try {
    const { sectionId, date, attendanceData } = req.body;

    // Verify the teacher owns this section
    const section = await Section.findById(sectionId);
    if (!section || section.teacher.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to mark attendance for this section'
      });
    }

    const attendanceRecords = [];
    const errors = [];

    for (const record of attendanceData) {
      try {
        const attendance = await Attendance.findOneAndUpdate(
          {
            student: record.studentId,
            section: sectionId,
            date: new Date(date)
          },
          {
            student: record.studentId,
            section: sectionId,
            subject: section.subject,
            date: new Date(date),
            status: record.status,
            markedBy: req.user.id,
            semester: section.semester || 'Spring-2024'
          },
          { upsert: true, new: true, runValidators: true }
        ).populate('student', 'name studentId');

        attendanceRecords.push(attendance);
      } catch (error) {
        errors.push({
          studentId: record.studentId,
          error: error.message
        });
      }
    }

    res.status(200).json({
      success: true,
      data: attendanceRecords,
      errors: errors.length > 0 ? errors : undefined,
      message: `Attendance marked successfully${errors.length > 0 ? ' with some errors' : ''}`
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get attendance for a section on specific date
// @route   GET /api/attendance/section/:sectionId
// @access  Private/Teacher
exports.getSectionAttendance = async (req, res, next) => {
  try {
    const { sectionId } = req.params;
    const { date } = req.query;

    const section = await Section.findById(sectionId)
      .populate('students', 'name studentId email')
      .populate('subject', 'name code');

    if (!section) {
      return res.status(404).json({
        success: false,
        message: 'Section not found'
      });
    }

    // Verify teacher owns this section
    if (req.user.role === 'teacher' && section.teacher.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view attendance for this section'
      });
    }

    let attendance = [];
    if (date) {
      attendance = await Attendance.find({
        section: sectionId,
        date: new Date(date)
      }).populate('student', 'name studentId');
    }

    // Create attendance record for each student
    const attendanceWithStudents = section.students.map(student => {
      const studentAttendance = attendance.find(a => a.student._id.toString() === student._id.toString());
      return {
        student: {
          _id: student._id,
          name: student.name,
          studentId: student.studentId,
          email: student.email
        },
        attendance: studentAttendance || {
          status: 'absent',
          date: new Date(date),
          markedBy: null
        }
      };
    });

    res.status(200).json({
      success: true,
      data: {
        section: {
          _id: section._id,
          name: section.name,
          subject: section.subject
        },
        date: date || new Date().toISOString().split('T')[0],
        attendance: attendanceWithStudents
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get student's attendance
// @route   GET /api/attendance/student
// @access  Private/Student
exports.getStudentAttendance = async (req, res, next) => {
  try {
    const { period = 'current', subject } = req.query;
    const studentId = req.user.id;

    let query = { student: studentId };
    let dateFilter = {};

    // Filter by period
    if (period === 'today') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      dateFilter = {
        $gte: today,
        $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
      };
    } else if (period === 'current') {
      // Current semester logic (you might want to customize this)
      dateFilter = {
        $gte: new Date('2024-01-01'),
        $lt: new Date('2024-06-30')
      };
    } else if (period === 'previous') {
      // Previous semester logic
      dateFilter = {
        $gte: new Date('2023-08-01'),
        $lt: new Date('2023-12-31')
      };
    }

    if (Object.keys(dateFilter).length > 0) {
      query.date = dateFilter;
    }

    // Filter by subject
    if (subject) {
      query.subject = subject;
    }

    const attendance = await Attendance.find(query)
      .populate('section', 'name')
      .populate('subject', 'name code')
      .populate('markedBy', 'name')
      .sort({ date: -1 });

    // Calculate attendance summary
    const totalClasses = attendance.length;
    const presentClasses = attendance.filter(a => a.status === 'present').length;
    const absentClasses = attendance.filter(a => a.status === 'absent').length;
    const lateClasses = attendance.filter(a => a.status === 'late').length;
    const attendancePercentage = totalClasses > 0 ? (presentClasses / totalClasses) * 100 : 0;

    res.status(200).json({
      success: true,
      data: {
        attendance,
        summary: {
          totalClasses,
          presentClasses,
          absentClasses,
          lateClasses,
          attendancePercentage: Math.round(attendancePercentage * 100) / 100
        }
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get attendance summary for teacher
// @route   GET /api/attendance/summary/:sectionId
// @access  Private/Teacher
exports.getAttendanceSummary = async (req, res, next) => {
  try {
    const { sectionId } = req.params;
    const { startDate, endDate } = req.query;

    const section = await Section.findById(sectionId)
      .populate('students', 'name studentId');

    if (!section || section.teacher.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized'
      });
    }

    let dateQuery = {};
    if (startDate && endDate) {
      dateQuery = {
        date: {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        }
      };
    }

    const attendance = await Attendance.find({
      section: sectionId,
      ...dateQuery
    }).populate('student', 'name studentId');

    // Calculate summary for each student
    const studentSummary = section.students.map(student => {
      const studentAttendance = attendance.filter(a => 
        a.student._id.toString() === student._id.toString()
      );
      
      const totalClasses = studentAttendance.length;
      const presentClasses = studentAttendance.filter(a => a.status === 'present').length;
      const percentage = totalClasses > 0 ? (presentClasses / totalClasses) * 100 : 0;

      return {
        student: {
          _id: student._id,
          name: student.name,
          studentId: student.studentId
        },
        totalClasses,
        presentClasses,
        absentClasses: totalClasses - presentClasses,
        attendancePercentage: Math.round(percentage * 100) / 100
      };
    });

    res.status(200).json({
      success: true,
      data: {
        section: {
          _id: section._id,
          name: section.name
        },
        summary: studentSummary,
        dateRange: {
          startDate,
          endDate: endDate || new Date().toISOString().split('T')[0]
        }
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};