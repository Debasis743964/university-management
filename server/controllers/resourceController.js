const Resource = require('../models/Resource');
const Section = require('../models/Section');

// @desc    Upload resource
// @route   POST /api/resources/upload
// @access  Private/Teacher
exports.uploadResource = async (req, res, next) => {
  try {
    const { title, description, subject, section, resourceType } = req.body;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a file'
      });
    }

    // Verify the teacher owns this section
    const sectionDoc = await Section.findById(section);
    if (!sectionDoc || sectionDoc.teacher.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to upload resources for this section'
      });
    }

    const resource = await Resource.create({
      title,
      description,
      fileUrl: `/uploads/${req.file.filename}`,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      uploadedBy: req.user.id,
      subject,
      section,
      resourceType
    });

    const populatedResource = await Resource.findById(resource._id)
      .populate('uploadedBy', 'name email')
      .populate('subject', 'name code')
      .populate('section', 'name');

    res.status(201).json({
      success: true,
      data: populatedResource
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get resources for student
// @route   GET /api/resources/student
// @access  Private/Student
exports.getStudentResources = async (req, res, next) => {
  try {
    const { subject, resourceType, page = 1, limit = 10 } = req.query;
    const studentId = req.user.id;

    // Get student's sections
    const studentSections = await Section.find({ students: studentId });
    const sectionIds = studentSections.map(section => section._id);

    let query = { 
      section: { $in: sectionIds },
      isActive: true 
    };

    if (subject) query.subject = subject;
    if (resourceType) query.resourceType = resourceType;

    const resources = await Resource.find(query)
      .populate('uploadedBy', 'name email')
      .populate('subject', 'name code')
      .populate('section', 'name')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Resource.countDocuments(query);

    res.status(200).json({
      success: true,
      count: resources.length,
      total,
      pages: Math.ceil(total / limit),
      data: resources
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get resources for teacher
// @route   GET /api/resources/teacher
// @access  Private/Teacher
exports.getTeacherResources = async (req, res, next) => {
  try {
    const { section, subject, resourceType, page = 1, limit = 10 } = req.query;
    const teacherId = req.user.id;

    let query = { uploadedBy: teacherId };

    if (section) query.section = section;
    if (subject) query.subject = subject;
    if (resourceType) query.resourceType = resourceType;

    const resources = await Resource.find(query)
      .populate('subject', 'name code')
      .populate('section', 'name')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Resource.countDocuments(query);

    // Get teacher's sections for filter options
    const teacherSections = await Section.find({ teacher: teacherId })
      .populate('subject', 'name code');

    res.status(200).json({
      success: true,
      count: resources.length,
      total,
      pages: Math.ceil(total / limit),
      data: resources,
      sections: teacherSections
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single resource
// @route   GET /api/resources/:id
// @access  Private
exports.getResource = async (req, res, next) => {
  try {
    const resource = await Resource.findById(req.params.id)
      .populate('uploadedBy', 'name email')
      .populate('subject', 'name code')
      .populate('section', 'name');

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found'
      });
    }

    res.status(200).json({
      success: true,
      data: resource
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update resource
// @route   PUT /api/resources/:id
// @access  Private/Teacher
exports.updateResource = async (req, res, next) => {
  try {
    let resource = await Resource.findById(req.params.id);

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found'
      });
    }

    // Check if resource belongs to teacher
    if (resource.uploadedBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this resource'
      });
    }

    if (req.file) {
      req.body.fileUrl = `/uploads/${req.file.filename}`;
      req.body.fileName = req.file.originalname;
      req.body.fileSize = req.file.size;
    }

    resource = await Resource.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('uploadedBy', 'name email')
      .populate('subject', 'name code')
      .populate('section', 'name');

    res.status(200).json({
      success: true,
      data: resource
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete resource
// @route   DELETE /api/resources/:id
// @access  Private/Teacher
exports.deleteResource = async (req, res, next) => {
  try {
    const resource = await Resource.findById(req.params.id);

    if (!resource) {
      return res.status(404).json({
        success: false,
        message: 'Resource not found'
      });
    }

    if (resource.uploadedBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this resource'
      });
    }

    await resource.deleteOne();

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