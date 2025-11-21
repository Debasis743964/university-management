import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Calendar,
  Plus,
  Edit,
  Trash2,
  Save,
  X,
  Users,
  BookOpen,
  Clock,
  MapPin
} from 'lucide-react';
import { sectionsAPI, subjectsAPI, usersAPI } from '../../services/api';
import { Card, CardContent, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

const AdminSchedule = () => {
  const [sections, setSections] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingSection, setEditingSection] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [sectionsRes, subjectsRes, teachersRes] = await Promise.all([
        sectionsAPI.getSections(),
        subjectsAPI.getSubjects(),
        usersAPI.getTeachers()
      ]);

      if (sectionsRes.data.success) setSections(sectionsRes.data.data || []);
      if (subjectsRes.data.success) setSubjects(subjectsRes.data.data || []);
      if (teachersRes.data.success) setTeachers(teachersRes.data.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  const handleCreateSection = async (sectionData) => {
    try {
      await sectionsAPI.createSection(sectionData);
      fetchData(); // Refresh data
      setShowCreateForm(false);
    } catch (error) {
      console.error('Error creating section:', error);
    }
  };

  const handleUpdateSection = async (sectionId, updates) => {
    try {
      await sectionsAPI.updateSection(sectionId, updates);
      setEditingSection(null);
      fetchData(); // Refresh data
    } catch (error) {
      console.error('Error updating section:', error);
    }
  };

  const handleAddSchedule = (sectionId, schedule) => {
    const section = sections.find(s => s._id === sectionId);
    const updatedSchedules = [...(section.schedule || []), schedule];
    handleUpdateSection(sectionId, { schedule: updatedSchedules });
  };

  const handleRemoveSchedule = (sectionId, scheduleIndex) => {
    const section = sections.find(s => s._id === sectionId);
    const updatedSchedules = section.schedule.filter((_, index) => index !== scheduleIndex);
    handleUpdateSection(sectionId, { schedule: updatedSchedules });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-center"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Schedule Management</h1>
          <p className="text-gray-600 mt-2">Create and manage class schedules and assignments</p>
        </div>
        <Button 
          className="flex items-center gap-x-2"
          onClick={() => setShowCreateForm(true)}
        >
          <Plus className="h-4 w-4" />
          New Section
        </Button>
      </motion.div>

      {/* Create Section Form */}
      {showCreateForm && (
        <CreateSectionForm
          subjects={subjects}
          teachers={teachers}
          onSubmit={handleCreateSection}
          onCancel={() => setShowCreateForm(false)}
        />
      )}

      {/* Sections Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {sections.map((section, index) => (
          <motion.div
            key={section._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <SectionCard
              section={section}
              teachers={teachers}
              subjects={subjects}
              days={days}
              isEditing={editingSection === section._id}
              onEdit={() => setEditingSection(section._id)}
              onCancel={() => setEditingSection(null)}
              onSave={(updates) => handleUpdateSection(section._id, updates)}
              onAddSchedule={(schedule) => handleAddSchedule(section._id, schedule)}
              onRemoveSchedule={(scheduleIndex) => handleRemoveSchedule(section._id, scheduleIndex)}
            />
          </motion.div>
        ))}
      </div>

      {sections.length === 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-12"
        >
          <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No sections created</h3>
          <p className="text-gray-500">Create your first section to start managing schedules</p>
        </motion.div>
      )}
    </div>
  );
};

// Create Section Form Component
const CreateSectionForm = ({ subjects, teachers, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    subject: '',
    teacher: '',
    maxStudents: 60,
    semester: 'Spring-2024'
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
    >
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold text-gray-900">Create New Section</h3>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Section Name
                </label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., CS-101-A"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Section Code
                </label>
                <Input
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  placeholder="e.g., CS101A"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Subject
                </label>
                <select
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white"
                  required
                >
                  <option value="">Select Subject</option>
                  {subjects.map(subject => (
                    <option key={subject._id} value={subject._id}>
                      {subject.name} ({subject.code})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Teacher
                </label>
                <select
                  value={formData.teacher}
                  onChange={(e) => setFormData({ ...formData, teacher: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white"
                  required
                >
                  <option value="">Select Teacher</option>
                  {teachers.map(teacher => (
                    <option key={teacher._id} value={teacher._id}>
                      {teacher.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
              <Button type="submit">
                Create Section
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
};

// Section Card Component
const SectionCard = ({ 
  section, 
  teachers, 
  subjects, 
  days, 
  isEditing, 
  onEdit, 
  onCancel, 
  onSave, 
  onAddSchedule,
  onRemoveSchedule 
}) => {
  const [scheduleForm, setScheduleForm] = useState({
    day: 'Monday',
    startTime: '09:00',
    endTime: '10:30',
    room: ''
  });

  const handleAddSchedule = (e) => {
    e.preventDefault();
    onAddSchedule(scheduleForm);
    setScheduleForm({
      day: 'Monday',
      startTime: '09:00',
      endTime: '10:30',
      room: ''
    });
  };

  return (
    <Card className="hover:shadow-lg transition-all duration-300">
      <CardContent className="p-0">
        {/* Section Header */}
        <div className="p-6 bg-gradient-to-r from-primary-50 to-primary-100 border-b border-primary-200">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-900">{section.name}</h3>
              <p className="text-sm text-gray-600">{section.code}</p>
            </div>
            <Button variant="outline" size="sm" onClick={onEdit}>
              <Edit className="h-4 w-4" />
            </Button>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
            <div className="flex items-center gap-x-1">
              <BookOpen className="h-4 w-4 text-gray-400" />
              <span>{section.subject?.name}</span>
            </div>
            <div className="flex items-center gap-x-1">
              <Users className="h-4 w-4 text-gray-400" />
              <span>{section.teacher?.name}</span>
            </div>
          </div>
        </div>

        {/* Schedule List */}
        <div className="p-6">
          <h4 className="font-semibold text-gray-900 mb-4">Class Schedule</h4>
          <div className="space-y-3">
            {section.schedule?.map((sched, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-x-3">
                  <div className="p-2 bg-primary-100 rounded-lg">
                    <Clock className="h-4 w-4 text-primary-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{sched.day}</p>
                    <p className="text-sm text-gray-600">
                      {sched.startTime} - {sched.endTime} • {sched.room}
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onRemoveSchedule(index)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
            
            {(!section.schedule || section.schedule.length === 0) && (
              <p className="text-gray-500 text-center py-4">No schedule added</p>
            )}
          </div>

          {/* Add Schedule Form */}
          <form onSubmit={handleAddSchedule} className="mt-4 p-4 bg-gray-50 rounded-lg">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Day</label>
                <select
                  value={scheduleForm.day}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, day: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  {days.map(day => (
                    <option key={day} value={day}>{day}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Start</label>
                <Input
                  type="time"
                  value={scheduleForm.startTime}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, startTime: e.target.value })}
                  className="text-sm py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">End</label>
                <Input
                  type="time"
                  value={scheduleForm.endTime}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, endTime: e.target.value })}
                  className="text-sm py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Room</label>
                <Input
                  value={scheduleForm.room}
                  onChange={(e) => setScheduleForm({ ...scheduleForm, room: e.target.value })}
                  placeholder="Room 101"
                  className="text-sm py-2"
                />
              </div>
            </div>
            <Button type="submit" size="sm" className="mt-3">
              <Plus className="h-4 w-4 mr-1" />
              Add Schedule
            </Button>
          </form>
        </div>
      </CardContent>
    </Card>
  );
};

export default AdminSchedule;