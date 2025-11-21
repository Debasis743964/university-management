const express = require('express');
const {
  markAttendance,
  getSectionAttendance,
  getStudentAttendance,
  getAttendanceSummary
} = require('../controllers/attendanceController');

const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.post('/mark', authorize('teacher'), markAttendance);
router.get('/section/:sectionId', authorize('teacher'), getSectionAttendance);
router.get('/student', authorize('student'), getStudentAttendance);
router.get('/summary/:sectionId', authorize('teacher'), getAttendanceSummary);

module.exports = router;