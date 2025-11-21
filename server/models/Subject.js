const mongoose = require('mongoose');

const CurriculumSchema = new mongoose.Schema({
  week: {
    type: Number,
    required: true
  },
  topic: {
    type: String,
    required: true
  },
  subtopics: [String],
  learningObjectives: [String],
  requiredReading: [String],
  recommendedReading: [String],
  assignments: [{
    title: String,
    type: {
      type: String,
      enum: ['quiz', 'project', 'homework', 'lab', 'presentation'],
      default: 'homework'
    },
    dueWeek: Number,
    description: String,
    guidelines: String
  }]
});

const SubjectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a subject name'],
    trim: true
  },
  code: {
    type: String,
    required: [true, 'Please add a subject code'],
    unique: true,
    uppercase: true
  },
  description: {
    type: String,
    required: true
  },
  credits: {
    type: Number,
    required: true
  },
  department: {
    type: String,
    required: true
  },
  curriculum: [CurriculumSchema],
  learningOutcomes: [String],
  prerequisites: [{
    type: mongoose.Schema.ObjectId,
    ref: 'Subject'
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Subject', SubjectSchema);