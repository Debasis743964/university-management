const mongoose = require('mongoose');

const ScheduleSchema = new mongoose.Schema({
  day: {
    type: String,
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    required: true
  },
  startTime: {
    type: String,
    required: true
  },
  endTime: {
    type: String,
    required: true
  },
  room: {
    type: String,
    required: true
  }
}, { _id: true });

const LectureMaterialSchema = new mongoose.Schema({
  week: {
    type: Number,
    required: true
  },
  topic: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  weekStart: {
    type: String
  },
  weekEnd: {
    type: String
  },
  materials: [{
    title: String,
    type: {
      type: String,
      enum: ['pdf', 'video', 'document', 'link']
    },
    url: String,
    uploadDate: {
      type: Date,
      default: Date.now
    }
  }],
  assignments: [{
    title: String,
    description: String,
    dueDate: Date,
    totalMarks: Number
  }],
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'completed'],
    default: 'pending'
  }
});

const SectionSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a section name'],
    trim: true,
    maxlength: [50, 'Name cannot be more than 50 characters']
  },
  code: {
    type: String,
    required: [true, 'Please add a section code'],
    unique: true,
    uppercase: true
  },
  subject: {
    type: mongoose.Schema.ObjectId,
    ref: 'Subject',
    required: true
  },
  teacher: {
    type: mongoose.Schema.ObjectId,
    ref: 'User'
  },
  students: [{
    type: mongoose.Schema.ObjectId,
    ref: 'User'
  }],
  schedule: [ScheduleSchema],
  lectureMaterials: [LectureMaterialSchema],
  capacity: {
    type: Number,
    default: 30
  },
  currentEnrollment: {
    type: Number,
    default: 0
  },
  semester: {
    type: String,
    required: true
  },
  academicYear: {
    type: String,
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Generate weekly schedule method
SectionSchema.methods.generateWeeklySchedule = function() {
  const weeklySchedule = {};
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  
  days.forEach(day => {
    const daySchedule = this.schedule.filter(s => s.day === day);
    if (daySchedule.length > 0) {
      weeklySchedule[day] = daySchedule;
    }
  });
  
  return weeklySchedule;
};

// Virtual for student view
SectionSchema.virtual('studentSchedule').get(function() {
  return this.schedule.map(s => ({
    day: s.day,
    time: `${s.startTime} - ${s.endTime}`,
    room: s.room,
    subject: this.subject?.name,
    teacher: this.teacher?.name,
    section: this.name
  }));
});

// Check if section is full
SectionSchema.virtual('isFull').get(function() {
  return this.currentEnrollment >= this.capacity;
});

// Update current enrollment when students are added/removed
SectionSchema.pre('save', function(next) {
  this.currentEnrollment = this.students.length;
  next();
});

module.exports = mongoose.model('Section', SectionSchema);