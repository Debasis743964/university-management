import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Calendar,
  BookOpen,
  Clock,
  MapPin,
  User,
  Download,
  Filter,
  ChevronLeft,
  ChevronRight,
  FileText
} from 'lucide-react';
import { lecturePlanAPI } from '../../services/api';
import { Card, CardContent, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

const StudentLecturePlan = () => {
  const [selectedWeek, setSelectedWeek] = useState(1);
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [lecturePlan, setLecturePlan] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLecturePlan();
  }, [selectedWeek, selectedSubject]);

  const fetchLecturePlan = async () => {
    try {
      setLoading(true);
      const response = await lecturePlanAPI.getStudentLecturePlan({
        week: selectedWeek,
        semester: 'Spring-2024'
      });
      
      if (response.data.success) {
        setLecturePlan(response.data.data || []);
        
        // Extract unique subjects
        const uniqueSubjects = [...new Map(
          response.data.data
            .filter(item => item.subject)
            .map(item => [item.subject._id, item.subject])
        ).values()];
        setSubjects(uniqueSubjects);
      }
    } catch (error) {
      console.error('Error fetching lecture plan:', error);
    } finally {
      setLoading(false);
    }
  };

  const getWeekDates = (weekNumber) => {
    const startDate = new Date('2024-01-15');
    startDate.setDate(startDate.getDate() + (weekNumber - 1) * 7);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 4);
    
    return {
      start: startDate.toLocaleDateString(),
      end: endDate.toLocaleDateString()
    };
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'regular': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'material': return 'bg-green-100 text-green-800 border-green-200';
      case 'assignment': return 'bg-purple-100 text-purple-800 border-purple-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const handleDownload = (fileUrl, fileName) => {
    if (fileUrl) {
      const link = document.createElement('a');
      link.href = fileUrl;
      link.download = fileName || 'file';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const weeks = Array.from({ length: 16 }, (_, i) => i + 1);
  const filteredLectures = selectedSubject === 'all' 
    ? lecturePlan 
    : lecturePlan.filter(lecture => lecture.subject?._id === selectedSubject);

  const weekDates = getWeekDates(selectedWeek);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header and controls remain the same */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Lecture Plan</h1>
          <p className="text-gray-600 mt-2">Weekly schedule and course materials</p>
        </div>
        <Button variant="outline" className="flex items-center gap-x-2">
          <Download className="h-4 w-4" />
          Download Schedule
        </Button>
      </motion.div>

      {/* Week navigation remains the same */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
      >
        <div className="flex items-center gap-x-4">
          <button
            onClick={() => setSelectedWeek(prev => Math.max(1, prev - 1))}
            disabled={selectedWeek === 1}
            className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          
          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-900">Week {selectedWeek}</h3>
            <p className="text-sm text-gray-600">
              {weekDates.start} - {weekDates.end}
            </p>
          </div>

          <button
            onClick={() => setSelectedWeek(prev => Math.min(16, prev + 1))}
            disabled={selectedWeek === 16}
            className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <select
          value={selectedSubject}
          onChange={(e) => setSelectedSubject(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white"
        >
          <option value="all">All Subjects</option>
          {subjects.map(subject => (
            <option key={subject._id} value={subject._id}>
              {subject.name}
            </option>
          ))}
        </select>
      </motion.div>

      {/* Updated Lectures Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {filteredLectures.map((lecture, index) => (
          <motion.div
            key={`${lecture.type}-${lecture.sectionId}-${index}`}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.02 }}
          >
            <Card className="hover:shadow-lg transition-all duration-300 overflow-hidden">
              <CardContent className="p-0">
                {/* Header */}
                <div className={`p-4 border-b ${
                  lecture.type === 'material' 
                    ? 'bg-green-50 border-green-200' 
                    : 'bg-primary-50 border-primary-200'
                }`}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-x-2">
                      <div className={`w-3 h-3 rounded-full ${
                        lecture.type === 'material' ? 'bg-green-500' : 'bg-blue-500'
                      }`}></div>
                      <h3 className="font-semibold text-gray-900">
                        {lecture.type === 'material' ? lecture.topic : `${lecture.subject?.name} - ${lecture.day}`}
                      </h3>
                    </div>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getTypeColor(lecture.type)}`}>
                      {lecture.type.charAt(0).toUpperCase() + lecture.type.slice(1)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">
                    {lecture.type === 'material' 
                      ? lecture.description 
                      : `Regular ${lecture.subject?.name} class`
                    }
                  </p>
                </div>

                {/* Details */}
                <div className="p-4 space-y-3">
                  {lecture.type === 'regular' ? (
                    // Regular class details
                    <>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Subject</span>
                        <span className="font-medium text-gray-900">{lecture.subject?.name}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Time</span>
                        <span className="font-medium text-gray-900">{lecture.startTime} - {lecture.endTime}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Room</span>
                        <span className="font-medium text-gray-900 flex items-center gap-x-1">
                          <MapPin className="h-3 w-3" />
                          {lecture.room}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Instructor</span>
                        <span className="font-medium text-gray-900 flex items-center gap-x-1">
                          <User className="h-3 w-3" />
                          {lecture.teacher?.name}
                        </span>
                      </div>
                    </>
                  ) : (
                    // Lecture materials details
                    <>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Subject</span>
                        <span className="font-medium text-gray-900">{lecture.subject?.name}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Week</span>
                        <span className="font-medium text-gray-900">{lecture.week}</span>
                      </div>
                      
                      {lecture.materials && lecture.materials.length > 0 && (
                        <div className="pt-2 border-t border-gray-200">
                          <p className="text-sm font-medium text-gray-700 mb-2">Materials:</p>
                          <div className="space-y-2">
                            {lecture.materials.map((material, idx) => (
                              <div key={idx} className="flex items-center justify-between text-xs">
                                <div className="flex items-center gap-x-2">
                                  <FileText className="h-3 w-3 text-gray-400" />
                                  <span className="text-gray-600 truncate">{material.title}</span>
                                </div>
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => handleDownload(material.fileUrl, material.fileName)}
                                >
                                  <Download className="h-3 w-3" />
                                </Button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* Empty state remains the same */}
      {filteredLectures.length === 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-12"
        >
          <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No lectures scheduled</h3>
          <p className="text-gray-500">
            {selectedSubject !== 'all' 
              ? 'No lectures found for the selected subject'
              : 'No lectures scheduled for this week'
            }
          </p>
        </motion.div>
      )}
    </div>
  );
};

export default StudentLecturePlan;