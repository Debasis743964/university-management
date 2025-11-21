const Section = require('../models/Section');
const Subject = require('../models/Subject');
const User = require('../models/User');

// @desc    Get all sections
// @route   GET /api/sections
// @access  Private
exports.getSections = async (req, res, next) => {
  try {
    const sections = await Section.find()
      .populate('subject')
      .populate('teacher')
      .populate('students');

    res.status(200).json({
      success: true,
      count: sections.length,
      data: sections
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single section
// @route   GET /api/sections/:id
// @access  Private
exports.getSection = async (req, res, next) => {
  try {
    const section = await Section.findById(req.params.id)
      .populate('subject')
      .populate('teacher')
      .populate('students');

    if (!section) {
      return res.status(404).json({
        success: false,
        message: 'Section not found'
      });
    }

    res.status(200).json({
      success: true,
      data: section
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Create new section
// @route   POST /api/sections
// @access  Private/Admin
exports.createSection = async (req, res, next) => {
  try {
    const section = await Section.create(req.body);

    // Populate the created section
    await section.populate('subject');
    await section.populate('teacher');

    res.status(201).json({
      success: true,
      data: section
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update section
// @route   PUT /api/sections/:id
// @access  Private/Admin
exports.updateSection = async (req, res, next) => {
  try {
    const section = await Section.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    ).populate('subject').populate('teacher');

    if (!section) {
      return res.status(404).json({
        success: false,
        message: 'Section not found'
      });
    }

    res.status(200).json({
      success: true,
      data: section
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete section
// @route   DELETE /api/sections/:id
// @access  Private/Admin
exports.deleteSection = async (req, res, next) => {
  try {
    const section = await Section.findByIdAndDelete(req.params.id);

    if (!section) {
      return res.status(404).json({
        success: false,
        message: 'Section not found'
      });
    }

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

// @desc    Assign teacher to section
// @route   PUT /api/sections/:id/assign-teacher
// @access  Private/Admin
exports.assignTeacher = async (req, res, next) => {
  try {
    const { teacherId, schedule } = req.body;

    // Check if teacher exists and is actually a teacher
    const teacher = await User.findById(teacherId);
    if (!teacher || teacher.role !== 'teacher') {
      return res.status(400).json({
        success: false,
        message: 'Invalid teacher ID or user is not a teacher'
      });
    }

    const section = await Section.findByIdAndUpdate(
      req.params.id,
      { 
        teacher: teacherId,
        schedule: schedule || []
      },
      { new: true, runValidators: true }
    ).populate('teacher').populate('subject');

    if (!section) {
      return res.status(404).json({
        success: false,
        message: 'Section not found'
      });
    }

    res.status(200).json({
      success: true,
      data: section
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Add schedule to section
// @route   POST /api/sections/:id/schedule
// @access  Private/Admin
exports.addSchedule = async (req, res, next) => {
  try {
    const section = await Section.findById(req.params.id);

    if (!section) {
      return res.status(404).json({
        success: false,
        message: 'Section not found'
      });
    }

    section.schedule.push(req.body);
    await section.save();

    // Populate before sending response
    await section.populate('teacher');
    await section.populate('subject');

    res.status(200).json({
      success: true,
      data: section.schedule
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update schedule slot
// @route   PUT /api/sections/:id/schedule/:scheduleId
// @access  Private/Admin
exports.updateSchedule = async (req, res, next) => {
  try {
    const section = await Section.findById(req.params.id);

    if (!section) {
      return res.status(404).json({
        success: false,
        message: 'Section not found'
      });
    }

    const scheduleIndex = section.schedule.findIndex(
      item => item._id.toString() === req.params.scheduleId
    );

    if (scheduleIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Schedule slot not found'
      });
    }

    section.schedule[scheduleIndex] = {
      ...section.schedule[scheduleIndex].toObject(),
      ...req.body
    };

    await section.save();
    await section.populate('teacher');
    await section.populate('subject');

    res.status(200).json({
      success: true,
      data: section.schedule
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete schedule slot
// @route   DELETE /api/sections/:id/schedule/:scheduleId
// @access  Private/Admin
exports.deleteSchedule = async (req, res, next) => {
  try {
    const section = await Section.findById(req.params.id);

    if (!section) {
      return res.status(404).json({
        success: false,
        message: 'Section not found'
      });
    }

    section.schedule = section.schedule.filter(
      item => item._id.toString() !== req.params.scheduleId
    );

    await section.save();
    await section.populate('teacher');
    await section.populate('subject');

    res.status(200).json({
      success: true,
      data: section.schedule
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Generate intelligent lecture plan from subject curriculum
// @route   POST /api/sections/:id/generate-lecture-plan
// @access  Private/Admin
exports.generateLecturePlan = async (req, res, next) => {
  try {
    const { weeks = 16, startDate } = req.body;
    
    const section = await Section.findById(req.params.id)
      .populate({
        path: 'subject',
        populate: {
          path: 'prerequisites'
        }
      });

    if (!section) {
      return res.status(404).json({
        success: false,
        message: 'Section not found'
      });
    }

    const start = startDate ? new Date(startDate) : new Date();
    const lectureMaterials = [];

    for (let week = 1; week <= weeks; week++) {
      const weekStart = new Date(start);
      weekStart.setDate(weekStart.getDate() + (week - 1) * 7);
      
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 6);

      // Get curriculum for this week if exists
      const weekCurriculum = section.subject.curriculum?.find(c => c.week === week);
      
      // Generate intelligent topic based on curriculum or fallback
      const topic = weekCurriculum?.topic || 
                   `Advanced ${section.subject.name} - Week ${week}`;
      
      const description = weekCurriculum?.learningObjectives?.length > 0 
        ? `Learning objectives: ${weekCurriculum.learningObjectives.join(', ')}`
        : `Comprehensive study of ${section.subject.name} concepts for week ${week}`;

      // Prepopulate materials from curriculum
      const materials = weekCurriculum?.requiredReading?.map((reading, index) => ({
        title: reading,
        type: 'pdf',
        url: `/api/materials/${section.subject.code}/week-${week}/reading-${index + 1}.pdf`,
        description: `Required reading: ${reading}`,
        uploadDate: new Date()
      })) || [];

      // Generate assignments from curriculum
      const assignments = weekCurriculum?.assignments?.map(assignment => {
        const dueDate = new Date(weekStart);
        dueDate.setDate(dueDate.getDate() + (assignment.dueWeek || week) * 7);
        
        return {
          title: assignment.title,
          description: assignment.description,
          type: assignment.type,
          dueDate: dueDate,
          totalMarks: getMarksByType(assignment.type),
          guidelines: assignment.guidelines,
          status: 'assigned'
        };
      }) || [];

      lectureMaterials.push({
        week,
        topic,
        description,
        subtopics: weekCurriculum?.subtopics || [`${section.subject.name} Fundamentals`],
        learningObjectives: weekCurriculum?.learningObjectives || [
          `Understand core concepts of ${section.subject.name}`,
          `Apply theoretical knowledge to practical problems`
        ],
        weekStart: weekStart.toISOString().split('T')[0],
        weekEnd: weekEnd.toISOString().split('T')[0],
        materials,
        assignments,
        status: 'pending'
      });
    }

    section.lectureMaterials = lectureMaterials;
    await section.save();

    res.status(200).json({
      success: true,
      data: section.lectureMaterials
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Helper function to determine marks by assignment type
function getMarksByType(type) {
  const marks = {
    'quiz': 20,
    'homework': 100,
    'project': 100,
    'lab': 50,
    'presentation': 50
  };
  return marks[type] || 100;
}

// @desc    Get subject curriculum for planning
// @route   GET /api/subjects/:id/curriculum
// @access  Private
exports.getSubjectCurriculum = async (req, res, next) => {
  try {
    const subject = await Subject.findById(req.params.id).populate('prerequisites');
    
    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found'
      });
    }

    res.status(200).json({
      success: true,
      data: subject.curriculum
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get student schedule
// @route   GET /api/sections/student/:studentId/schedule
// @access  Private
exports.getStudentSchedule = async (req, res, next) => {
  try {
    const sections = await Section.find({ 
      students: req.params.studentId 
    })
    .populate('subject')
    .populate('teacher')
    .select('name schedule subject teacher');

    // Transform data for frontend
    const schedule = sections.flatMap(section => 
      section.schedule.map(slot => ({
        section: section.name,
        subject: section.subject.name,
        teacher: section.teacher?.name,
        day: slot.day,
        startTime: slot.startTime,
        endTime: slot.endTime,
        room: slot.room
      }))
    );

    res.status(200).json({
      success: true,
      data: schedule
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get teacher schedule
// @route   GET /api/sections/teacher/:teacherId/schedule
// @access  Private
exports.getTeacherSchedule = async (req, res, next) => {
  try {
    const sections = await Section.find({ 
      teacher: req.params.teacherId 
    })
    .populate('subject')
    .populate('students')
    .select('name schedule subject students');

    const schedule = sections.flatMap(section => 
      section.schedule.map(slot => ({
        section: section.name,
        subject: section.subject.name,
        studentCount: section.students.length,
        day: slot.day,
        startTime: slot.startTime,
        endTime: slot.endTime,
        room: slot.room
      }))
    );

    res.status(200).json({
      success: true,
      data: schedule
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};