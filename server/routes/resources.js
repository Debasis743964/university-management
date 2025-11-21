const express = require('express');
const {
  uploadResource,
  getStudentResources,
  getTeacherResources,
  getResource,
  updateResource,
  deleteResource
} = require('../controllers/resourceController');

const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.use(protect);

router.post('/upload', authorize('teacher'), upload.single('file'), uploadResource);
router.get('/student', authorize('student'), getStudentResources);
router.get('/teacher', authorize('teacher'), getTeacherResources);

router.route('/:id')
  .get(getResource)
  .put(authorize('teacher'), upload.single('file'), updateResource)
  .delete(authorize('teacher'), deleteResource);

module.exports = router;