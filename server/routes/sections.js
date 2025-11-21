const express = require('express');
const {
  getSections,
  getSection,
  createSection,
  updateSection,
  deleteSection,
  assignTeacher,
  addSchedule,
  updateSchedule,
  deleteSchedule,
  generateLecturePlan,
  getStudentSchedule,
  getTeacherSchedule
} = require('../controllers/sectionController');

const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Public routes (if any) - none for now

// All routes protected
router.use(protect);

router.route('/')
  .get(authorize('admin', 'teacher', 'student'), getSections)
  .post(authorize('admin'), createSection);

router.route('/:id')
  .get(authorize('admin', 'teacher', 'student'), getSection)
  .put(authorize('admin'), updateSection)
  .delete(authorize('admin'), deleteSection);

// Schedule management routes
router.put('/:id/assign-teacher', authorize('admin'), assignTeacher);
router.post('/:id/schedule', authorize('admin'), addSchedule);
router.put('/:id/schedule/:scheduleId', authorize('admin'), updateSchedule);
router.delete('/:id/schedule/:scheduleId', authorize('admin'), deleteSchedule);

// Lecture plan routes
router.post('/:id/generate-lecture-plan', authorize('admin', 'teacher'), generateLecturePlan);

// Student and teacher schedule routes
router.get('/student/:studentId/schedule', authorize('student', 'admin'), getStudentSchedule);
router.get('/teacher/:teacherId/schedule', authorize('teacher', 'admin'), getTeacherSchedule);

module.exports = router;