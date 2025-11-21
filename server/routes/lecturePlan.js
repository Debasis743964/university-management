const express = require('express');
const Section = require('../models/Section');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Validation middleware
const validateWeek = (req, res, next) => {
  const { week } = req.query;
  if (week && (isNaN(parseInt(week)) || parseInt(week) < 1 || parseInt(week) > 52)) {
    return res.status(400).json({
      success: false,
      message: 'Week must be a number between 1 and 52'
    });
  }
  next();
};

const validateMaterialData = (req, res, next) => {
  const { sectionId, week, topic } = req.body;
  
  if (!sectionId || !week) {
    return res.status(400).json({
      success: false,
      message: 'Section ID and week are required'
    });
  }
  
  if (week < 1 || week > 52) {
    return res.status(400).json({
      success: false,
      message: 'Week must be between 1 and 52'
    });
  }
  
  if (!topic || topic.trim().length < 3) {
    return res.status(400).json({
      success: false,
      message: 'Topic is required and must be at least 3 characters long'
    });
  }
  
  next();
};

// @desc    Get comprehensive lecture plan for student
// @route   GET /api/lecture-plan/student
// @access  Private/Student
router.get('/student', protect, authorize('student'), validateWeek, async (req, res) => {
  try {
    const studentId = req.user.id;
    const { week, semester, subject, page = 1, limit = 50 } = req.query;
    
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Build optimized query
    let query = { students: studentId, isActive: true };
    if (semester) query.semester = semester;
    if (subject) query.subject = subject;

    // Get student's sections with optimized population
    const sections = await Section.find(query)
      .populate('subject', 'name code credits department description')
      .populate('teacher', 'name email qualification phone office')
      .select('name schedule lectureMaterials semester academicYear subject teacher')
      .lean(); // Use lean for better performance

    if (!sections || sections.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No sections found for this student',
        data: {
          weeklySchedule: [],
          lectureMaterials: [],
          assignments: [],
          summary: {
            totalSections: 0,
            totalSubjects: 0,
            currentWeek: week || 'all',
            pendingAssignments: 0
          }
        }
      });
    }

    // Process data efficiently
    const weeklySchedule = [];
    const lectureMaterials = [];
    const assignments = [];
    let pendingAssignmentsCount = 0;

    sections.forEach(section => {
      // Process schedule
      if (section.schedule && section.schedule.length > 0) {
        section.schedule.forEach(schedule => {
          weeklySchedule.push({
            type: 'class',
            sectionId: section._id,
            sectionName: section.name,
            subject: section.subject,
            teacher: section.teacher,
            day: schedule.day,
            startTime: schedule.startTime,
            endTime: schedule.endTime,
            room: schedule.room,
            duration: calculateDuration(schedule.startTime, schedule.endTime),
            semester: section.semester
          });
        });
      }

      // Process lecture materials with week filter
      if (section.lectureMaterials && section.lectureMaterials.length > 0) {
        section.lectureMaterials.forEach(material => {
          const includeMaterial = !week || material.week === parseInt(week);
          
          if (includeMaterial) {
            // Add to materials
            lectureMaterials.push({
              type: 'material',
              sectionId: section._id,
              sectionName: section.name,
              subject: section.subject,
              teacher: section.teacher,
              week: material.week,
              topic: material.topic,
              description: material.description,
              subtopics: material.subtopics || [],
              learningObjectives: material.learningObjectives || [],
              materials: material.materials || [],
              weekStart: material.weekStart,
              weekEnd: material.weekEnd,
              status: material.status || 'pending'
            });

            // Process assignments
            if (material.assignments && material.assignments.length > 0) {
              material.assignments.forEach(assignment => {
                const isPending = !assignment.submittedDate && 
                                 new Date(assignment.dueDate) > new Date();
                
                if (isPending) pendingAssignmentsCount++;

                assignments.push({
                  type: 'assignment',
                  sectionId: section._id,
                  sectionName: section.name,
                  subject: section.subject,
                  week: material.week,
                  assignmentId: assignment._id,
                  title: assignment.title,
                  description: assignment.description,
                  type: assignment.type,
                  dueDate: assignment.dueDate,
                  totalMarks: assignment.totalMarks,
                  status: assignment.status || 'assigned',
                  isPending: isPending,
                  guidelines: assignment.guidelines,
                  submitted: assignment.submittedDate || false
                });
              });
            }
          }
        });
      }
    });

    // Sort schedules by day and time
    weeklySchedule.sort((a, b) => {
      const dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
      const dayCompare = dayOrder.indexOf(a.day) - dayOrder.indexOf(b.day);
      if (dayCompare !== 0) return dayCompare;
      return a.startTime.localeCompare(b.startTime);
    });

    // Sort assignments by due date
    assignments.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

    const response = {
      success: true,
      count: {
        classes: weeklySchedule.length,
        materials: lectureMaterials.length,
        assignments: assignments.length,
        pendingAssignments: pendingAssignmentsCount
      },
      data: {
        weeklySchedule,
        lectureMaterials,
        assignments,
        summary: {
          totalSections: sections.length,
          totalSubjects: new Set(sections.map(s => s.subject?._id.toString())).size,
          currentWeek: week || 'all',
          pendingAssignments: pendingAssignmentsCount
        }
      },
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: sections.length
      }
    };

    res.status(200).json(response);
  } catch (error) {
    console.error('Lecture plan error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching lecture plan',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});

// @desc    Get lecture materials for a specific section and week
// @route   GET /api/lecture-plan/sections/:sectionId/week/:week
// @access  Private/Student,Teacher
router.get('/sections/:sectionId/week/:week', protect, authorize('student', 'teacher'), async (req, res) => {
  try {
    const { sectionId, week } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    const section = await Section.findOne({
      _id: sectionId,
      isActive: true,
      ...(userRole === 'student' ? { students: userId } : {})
    })
    .populate('subject', 'name code credits department')
    .populate('teacher', 'name email qualification')
    .populate('students', 'name studentId email');

    if (!section) {
      return res.status(404).json({
        success: false,
        message: 'Section not found or access denied'
      });
    }

    // Verify teacher access
    if (userRole === 'teacher' && section.teacher._id.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this section'
      });
    }

    const weekMaterial = section.lectureMaterials.find(
      material => material.week === parseInt(week)
    );

    if (!weekMaterial) {
      return res.status(404).json({
        success: false,
        message: `No materials found for week ${week}`,
        data: {
          week: parseInt(week),
          topic: `Week ${week} - Materials Coming Soon`,
          description: 'Lecture materials will be added by your instructor',
          materials: [],
          assignments: []
        }
      });
    }

    res.status(200).json({
      success: true,
      data: {
        section: {
          id: section._id,
          name: section.name,
          subject: section.subject,
          teacher: section.teacher
        },
        material: weekMaterial
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error while fetching week materials',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});

// @desc    Add or update lecture materials
// @route   POST /api/lecture-plan/materials
// @access  Private/Teacher
router.post('/materials', protect, authorize('teacher'), validateMaterialData, async (req, res) => {
  try {
    const { 
      sectionId, 
      week, 
      topic, 
      description, 
      materials, 
      assignments, 
      subtopics, 
      learningObjectives,
      weekStart,
      weekEnd
    } = req.body;

    const section = await Section.findOne({
      _id: sectionId,
      teacher: req.user.id,
      isActive: true
    });

    if (!section) {
      return res.status(404).json({
        success: false,
        message: 'Section not found or you are not assigned as teacher'
      });
    }

    const existingMaterialIndex = section.lectureMaterials.findIndex(
      material => material.week === week
    );

    const materialData = {
      week,
      topic: topic.trim(),
      description: description?.trim() || `Lecture materials for week ${week}`,
      subtopics: subtopics || [],
      learningObjectives: learningObjectives || [],
      materials: materials || [],
      assignments: assignments || [],
      weekStart: weekStart || null,
      weekEnd: weekEnd || null,
      lastUpdated: new Date(),
      status: 'published'
    };

    let message;
    if (existingMaterialIndex > -1) {
      section.lectureMaterials[existingMaterialIndex] = {
        ...section.lectureMaterials[existingMaterialIndex].toObject(),
        ...materialData
      };
      message = 'Materials updated successfully';
    } else {
      section.lectureMaterials.push(materialData);
      message = 'Materials added successfully';
    }

    await section.save();

    // Return updated materials for the week
    const updatedMaterial = section.lectureMaterials.find(
      material => material.week === week
    );

    res.status(200).json({
      success: true,
      message,
      data: updatedMaterial
    });
  } catch (error) {
    console.error('Material update error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating materials',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});

// @desc    Delete lecture materials for a specific week
// @route   DELETE /api/lecture-plan/sections/:sectionId/week/:week
// @access  Private/Teacher
router.delete('/sections/:sectionId/week/:week', protect, authorize('teacher'), async (req, res) => {
  try {
    const { sectionId, week } = req.params;

    const section = await Section.findOne({
      _id: sectionId,
      teacher: req.user.id
    });

    if (!section) {
      return res.status(404).json({
        success: false,
        message: 'Section not found or access denied'
      });
    }

    section.lectureMaterials = section.lectureMaterials.filter(
      material => material.week !== parseInt(week)
    );

    await section.save();

    res.status(200).json({
      success: true,
      message: `Materials for week ${week} deleted successfully`,
      data: section.lectureMaterials
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error while deleting materials',
      error: process.env.NODE_ENV === 'production' ? {} : error.message
    });
  }
});

// Helper function to calculate duration between times
function calculateDuration(startTime, endTime) {
  try {
    const [startHour, startMinute] = startTime.split(':').map(Number);
    const [endHour, endMinute] = endTime.split(':').map(Number);
    
    const startTotal = startHour * 60 + startMinute;
    const endTotal = endHour * 60 + endMinute;
    
    const durationMinutes = endTotal - startTotal;
    
    if (durationMinutes < 0) {
      return 'Invalid time range';
    }
    
    const hours = Math.floor(durationMinutes / 60);
    const minutes = durationMinutes % 60;
    
    if (hours > 0 && minutes > 0) {
      return `${hours}h ${minutes}m`;
    } else if (hours > 0) {
      return `${hours}h`;
    } else {
      return `${minutes}m`;
    }
  } catch (error) {
    return 'Invalid time format';
  }
}

module.exports = router;