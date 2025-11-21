const express = require('express');
const {
  uploadMarks,
  getStudentMarks,
  getSectionMarks,
  updateMarks,
  deleteMarks
} = require('../controllers/marksController');

const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.post('/upload', authorize('teacher'), uploadMarks);
router.get('/student', authorize('student'), getStudentMarks);
router.get('/section/:sectionId', authorize('teacher'), getSectionMarks);
router.put('/:id', authorize('teacher'), updateMarks);
router.delete('/:id', authorize('teacher'), deleteMarks);

module.exports = router;