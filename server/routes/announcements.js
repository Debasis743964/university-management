const express = require('express');
const {
  getAnnouncements,
  getAnnouncement,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
  getMyAnnouncements
} = require('../controllers/announcementController');

const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getAnnouncements)
  .post(authorize('admin'), upload.single('file'), createAnnouncement);

router.get('/my', authorize('admin'), getMyAnnouncements);

router.route('/:id')
  .get(getAnnouncement)
  .put(authorize('admin'), upload.single('file'), updateAnnouncement)
  .delete(authorize('admin'), deleteAnnouncement);

module.exports = router;