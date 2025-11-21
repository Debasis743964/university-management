const Announcement = require('../models/Announcement');
const User = require('../models/User');

// @desc    Get all announcements
// @route   GET /api/announcements
// @access  Private
exports.getAnnouncements = async (req, res, next) => {
  try {
    const { department, targetRole, page = 1, limit = 10 } = req.query;
    
    let query = { isActive: true };
    
    // Filter by department if user is not admin
    if (req.user.role !== 'admin' && req.user.department) {
      query.$or = [
        { targetDepartment: req.user.department },
        { targetDepartment: null }
      ];
    } else if (department) {
      query.targetDepartment = department;
    }
    
    // Filter by target role
    if (targetRole && targetRole !== 'all') {
      query.targetRole = targetRole;
    } else if (req.user.role !== 'admin') {
      query.$or = [
        { targetRole: 'all' },
        { targetRole: req.user.role === 'teacher' ? 'teachers' : 'students' }
      ];
    }

    const announcements = await Announcement.find(query)
      .populate('author', 'name email')
      .populate('targetDepartment', 'name code')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Announcement.countDocuments(query);

    res.status(200).json({
      success: true,
      count: announcements.length,
      total,
      pages: Math.ceil(total / limit),
      data: announcements
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single announcement
// @route   GET /api/announcements/:id
// @access  Private
exports.getAnnouncement = async (req, res, next) => {
  try {
    const announcement = await Announcement.findById(req.params.id)
      .populate('author', 'name email')
      .populate('targetDepartment', 'name code');

    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found'
      });
    }

    res.status(200).json({
      success: true,
      data: announcement
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Create announcement
// @route   POST /api/announcements
// @access  Private/Admin
exports.createAnnouncement = async (req, res, next) => {
  try {
    req.body.author = req.user.id;
    
    if (req.file) {
      req.body.fileUrl = `/uploads/${req.file.filename}`;
      req.body.fileName = req.file.originalname;
    }

    const announcement = await Announcement.create(req.body);

    const populatedAnnouncement = await Announcement.findById(announcement._id)
      .populate('author', 'name email')
      .populate('targetDepartment', 'name code');

    res.status(201).json({
      success: true,
      data: populatedAnnouncement
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update announcement
// @route   PUT /api/announcements/:id
// @access  Private/Admin
exports.updateAnnouncement = async (req, res, next) => {
  try {
    let announcement = await Announcement.findById(req.params.id);

    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found'
      });
    }

    if (req.file) {
      req.body.fileUrl = `/uploads/${req.file.filename}`;
      req.body.fileName = req.file.originalname;
    }

    announcement = await Announcement.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('author', 'name email')
      .populate('targetDepartment', 'name code');

    res.status(200).json({
      success: true,
      data: announcement
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete announcement
// @route   DELETE /api/announcements/:id
// @access  Private/Admin
exports.deleteAnnouncement = async (req, res, next) => {
  try {
    const announcement = await Announcement.findById(req.params.id);

    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found'
      });
    }

    await announcement.deleteOne();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get my announcements
// @route   GET /api/announcements/my
// @access  Private
exports.getMyAnnouncements = async (req, res, next) => {
  try {
    const announcements = await Announcement.find({ author: req.user.id })
      .populate('targetDepartment', 'name code')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: announcements.length,
      data: announcements
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};