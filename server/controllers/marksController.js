const Marks = require('../models/Marks');
const Section = require('../models/Section');
const User = require('../models/User');

// @desc    Upload marks
// @route   POST /api/marks/upload
// @access  Private/Teacher
exports.uploadMarks = async (req, res, next) => {
  try {
    const { sectionId, subjectId, assessmentType, assessmentName, marksData, totalMarks, semester } = req.body;

    // Verify the teacher owns this section
    const section = await Section.findById(sectionId);
    if (!section || section.teacher.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to upload marks for this section'
      });
    }

    const marksRecords = [];
    const errors = [];

    for (const record of marksData) {
      try {
        const marks = await Marks.create({
          student: record.studentId,
          subject: subjectId,
          section: sectionId,
          assessmentType,
          assessmentName,
          marksObtained: record.marksObtained,
          totalMarks,
          semester,
          uploadedBy: req.user.id
        });

        const populatedMarks = await Marks.findById(marks._id)
          .populate('student', 'name studentId')
          .populate('subject', 'name code');

        marksRecords.push(populatedMarks);
      } catch (error) {
        errors.push({
          studentId: record.studentId,
          error: error.message
        });
      }
    }

    res.status(201).json({
      success: true,
      data: marksRecords,
      errors: errors.length > 0 ? errors : undefined,
      message: `Marks uploaded successfully${errors.length > 0 ? ' with some errors' : ''}`
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get marks for a student
// @route   GET /api/marks/student
// @access  Private/Student
exports.getStudentMarks = async (req, res, next) => {
  try {
    const { semester, subject, assessmentType } = req.query;
    const studentId = req.user.id;

    let query = { student: studentId };

    if (semester) query.semester = semester;
    if (subject) query.subject = subject;
    if (assessmentType) query.assessmentType = assessmentType;

    const marks = await Marks.find(query)
      .populate('subject', 'name code credits')
      .populate('section', 'name')
      .populate('uploadedBy', 'name')
      .sort({ createdAt: -1 });

    // Calculate subject-wise summary
    const subjectSummary = {};
    marks.forEach(mark => {
      const subjectId = mark.subject._id.toString();
      if (!subjectSummary[subjectId]) {
        subjectSummary[subjectId] = {
          subject: mark.subject,
          assessments: [],
          totalObtained: 0,
          totalPossible: 0
        };
      }
      
      subjectSummary[subjectId].assessments.push({
        assessmentType: mark.assessmentType,
        assessmentName: mark.assessmentName,
        marksObtained: mark.marksObtained,
        totalMarks: mark.totalMarks,
        percentage: (mark.marksObtained / mark.totalMarks) * 100,
        date: mark.createdAt
      });

      subjectSummary[subjectId].totalObtained += mark.marksObtained;
      subjectSummary[subjectId].totalPossible += mark.totalMarks;
    });

    // Calculate overall percentage for each subject
    Object.keys(subjectSummary).forEach(subjectId => {
      const subject = subjectSummary[subjectId];
      subject.overallPercentage = subject.totalPossible > 0 ? 
        (subject.totalObtained / subject.totalPossible) * 100 : 0;
    });

    res.status(200).json({
      success: true,
      data: {
        marks,
        summary: subjectSummary
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get marks for a section
// @route   GET /api/marks/section/:sectionId
// @access  Private/Teacher
exports.getSectionMarks = async (req, res, next) => {
  try {
    const { sectionId } = req.params;
    const { assessmentType, subject } = req.query;

    const section = await Section.findById(sectionId)
      .populate('students', 'name studentId')
      .populate('subject', 'name code');

    if (!section || section.teacher.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view marks for this section'
      });
    }

    let query = { section: sectionId };
    if (assessmentType) query.assessmentType = assessmentType;
    if (subject) query.subject = subject;

    const marks = await Marks.find(query)
      .populate('student', 'name studentId')
      .populate('subject', 'name code')
      .sort({ createdAt: -1 });

    // Group marks by assessment
    const assessmentGroups = {};
    marks.forEach(mark => {
      const key = `${mark.assessmentType}-${mark.assessmentName}`;
      if (!assessmentGroups[key]) {
        assessmentGroups[key] = {
          assessmentType: mark.assessmentType,
          assessmentName: mark.assessmentName,
          subject: mark.subject,
          totalMarks: mark.totalMarks,
          marks: []
        };
      }
      assessmentGroups[key].marks.push(mark);
    });

    res.status(200).json({
      success: true,
      data: {
        section: {
          _id: section._id,
          name: section.name,
          subject: section.subject
        },
        assessments: Object.values(assessmentGroups),
        students: section.students
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update marks
// @route   PUT /api/marks/:id
// @access  Private/Teacher
exports.updateMarks = async (req, res, next) => {
  try {
    const marks = await Marks.findById(req.params.id)
      .populate('section');

    if (!marks) {
      return res.status(404).json({
        success: false,
        message: 'Marks record not found'
      });
    }

    // Verify teacher owns this section
    if (marks.section.teacher.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update these marks'
      });
    }

    const updatedMarks = await Marks.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    ).populate('student', 'name studentId')
     .populate('subject', 'name code')
     .populate('uploadedBy', 'name');

    res.status(200).json({
      success: true,
      data: updatedMarks
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete marks
// @route   DELETE /api/marks/:id
// @access  Private/Teacher
exports.deleteMarks = async (req, res, next) => {
  try {
    const marks = await Marks.findById(req.params.id)
      .populate('section');

    if (!marks) {
      return res.status(404).json({
        success: false,
        message: 'Marks record not found'
      });
    }

    if (marks.section.teacher.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete these marks'
      });
    }

    await marks.deleteOne();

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