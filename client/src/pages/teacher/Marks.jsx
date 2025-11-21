import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BarChart3,
  TrendingUp,
  Download,
  Filter,
  Plus,
  Edit,
  Trash2,
  Search,
  Users,
  BookOpen,
  Award,
  FileText
} from 'lucide-react';
import { sectionsAPI, marksAPI } from '../../services/api';
import { Card, CardContent, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

const TeacherMarks = () => {
  const [selectedSection, setSelectedSection] = useState('');
  const [selectedAssessment, setSelectedAssessment] = useState('');
  const [sections, setSections] = useState([]);
  const [assessments, setAssessments] = useState([]);
  const [marksData, setMarksData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sectionsLoading, setSectionsLoading] = useState(true);
  const [view, setView] = useState('grid');

  useEffect(() => {
    fetchTeacherSections();
  }, []);

  useEffect(() => {
    if (selectedSection) {
      loadAssessments();
      loadMarksData();
    }
  }, [selectedSection, selectedAssessment]);

  const fetchTeacherSections = async () => {
    try {
      setSectionsLoading(true);
      const response = await sectionsAPI.getTeacherSections();
      if (response.data.success) {
        setSections(response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching teacher sections:', error);
    } finally {
      setSectionsLoading(false);
    }
  };

  const loadAssessments = async () => {
    // This would come from your assessments API
    // For now, using mock assessments based on section
    const mockAssessments = [
      { _id: 'quiz1', name: 'Quiz 1 - Basics', type: 'quiz', total: 20, date: '2024-01-15' },
      { _id: 'assignment1', name: 'Assignment 1', type: 'assignment', total: 100, date: '2024-01-20' },
      { _id: 'midterm', name: 'Midterm Exam', type: 'midterm', total: 50, date: '2024-02-10' },
    ];
    setAssessments(mockAssessments);
  };

  const loadMarksData = async () => {
    if (!selectedSection) return;
    
    setLoading(true);
    try {
      const response = await marksAPI.getSectionMarks(selectedSection);
      if (response.data.success) {
        // Filter by assessment if selected
        let marks = response.data.data.marks || [];
        if (selectedAssessment) {
          marks = marks.filter(mark => mark.assessmentType === selectedAssessment);
        }
        setMarksData(marks);
      }
    } catch (error) {
      console.error('Error fetching marks data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUploadMarks = async (marksData) => {
    try {
      await marksAPI.uploadMarks(marksData);
      loadMarksData(); // Refresh data
    } catch (error) {
      console.error('Error uploading marks:', error);
    }
  };

  const getGradeColor = (percentage) => {
    if (percentage >= 90) return 'bg-green-100 text-green-800';
    if (percentage >= 80) return 'bg-blue-100 text-blue-800';
    if (percentage >= 70) return 'bg-yellow-100 text-yellow-800';
    if (percentage >= 60) return 'bg-orange-100 text-orange-800';
    return 'bg-red-100 text-red-800';
  };

  const getGrade = (marks, total) => {
    const percentage = (marks / total) * 100;
    if (percentage >= 90) return 'A+';
    if (percentage >= 85) return 'A';
    if (percentage >= 80) return 'A-';
    if (percentage >= 75) return 'B+';
    if (percentage >= 70) return 'B';
    if (percentage >= 65) return 'C+';
    if (percentage >= 60) return 'C';
    return 'D';
  };

  const getAssessmentStats = () => {
    const total = marksData.length;
    const average = marksData.reduce((sum, mark) => sum + mark.marksObtained, 0) / total;
    const highest = Math.max(...marksData.map(m => m.marksObtained));
    const lowest = Math.min(...marksData.map(m => m.marksObtained));
    
    return { total, average: average || 0, highest: highest || 0, lowest: lowest || 0 };
  };

  const stats = getAssessmentStats();
  const currentSection = sections.find(s => s._id === selectedSection);

  if (sectionsLoading) {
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
        className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Marks Management</h1>
          <p className="text-gray-600 mt-2">Manage and track student assessment marks</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="flex items-center gap-x-2">
            <Download className="h-4 w-4" />
            Export
          </Button>
          <Button className="flex items-center gap-x-2">
            <Plus className="h-4 w-4" />
            Upload Marks
          </Button>
        </div>
      </motion.div>

      {/* Controls */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="lg:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">Class Section</label>
          <select
            value={selectedSection}
            onChange={(e) => setSelectedSection(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white"
          >
            <option value="">Select a section</option>
            {sections.map(section => (
              <option key={section._id} value={section._id}>
                {section.name} - {section.subject?.name}
              </option>
            ))}
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Assessment</label>
          <select
            value={selectedAssessment}
            onChange={(e) => setSelectedAssessment(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white"
          >
            <option value="">All Assessments</option>
            {assessments.map(assessment => (
              <option key={assessment._id} value={assessment.type}>
                {assessment.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setView('grid')}
            className={`flex-1 p-3 border rounded-lg transition-all duration-200 ${
              view === 'grid' 
                ? 'bg-primary-600 text-white border-primary-600' 
                : 'bg-white text-gray-600 border-gray-300 hover:border-gray-400'
            }`}
          >
            Grid
          </button>
          <button
            onClick={() => setView('list')}
            className={`flex-1 p-3 border rounded-lg transition-all duration-200 ${
              view === 'list' 
                ? 'bg-primary-600 text-white border-primary-600' 
                : 'bg-white text-gray-600 border-gray-300 hover:border-gray-400'
            }`}
          >
            List
          </button>
        </div>
      </motion.div>

      {selectedSection ? (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main Content */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-3"
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {currentSection?.name} - {currentSection?.subject?.name}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {marksData.length} students • {selectedAssessment || 'All Assessments'}
                  </p>
                </div>
                <div className="flex items-center gap-x-2 text-sm text-gray-500">
                  <Users className="h-4 w-4" />
                  <span>{marksData.length} students</span>
                </div>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                  </div>
                ) : view === 'grid' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <AnimatePresence>
                      {marksData.map((mark, index) => {
                        const percentage = (mark.marksObtained / mark.totalMarks) * 100;
                        const grade = getGrade(mark.marksObtained, mark.totalMarks);
                        return (
                          <motion.div
                            key={mark._id}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ delay: index * 0.1 }}
                            whileHover={{ scale: 1.02 }}
                          >
                            <Card className="hover:shadow-lg transition-all duration-300 overflow-hidden">
                              <CardContent className="p-0">
                                {/* Student Header */}
                                <div className="p-4 bg-gradient-to-r from-primary-50 to-primary-100 border-b border-primary-200">
                                  <div className="flex items-center gap-x-3">
                                    <div className="h-10 w-10 rounded-full bg-gradient-to-r from-primary-500 to-purple-600 flex items-center justify-center text-white font-semibold">
                                      {mark.student?.name?.charAt(0) || 'S'}
                                    </div>
                                    <div>
                                      <h4 className="font-semibold text-gray-900">{mark.student?.name || 'Unknown'}</h4>
                                      <p className="text-sm text-gray-600">{mark.student?.studentId || 'N/A'}</p>
                                    </div>
                                  </div>
                                </div>

                                {/* Marks Details */}
                                <div className="p-4 space-y-3">
                                  <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-600">Assessment</span>
                                    <span className="text-sm font-medium text-gray-900 capitalize">
                                      {mark.assessmentName}
                                    </span>
                                  </div>

                                  <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-600">Marks</span>
                                    <span className="text-lg font-bold text-gray-900">
                                      {mark.marksObtained}/{mark.totalMarks}
                                    </span>
                                  </div>
                                  
                                  <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-600">Percentage</span>
                                    <span className="text-sm font-semibold text-primary-600">
                                      {percentage.toFixed(1)}%
                                    </span>
                                  </div>

                                  <div className="flex justify-between items-center">
                                    <span className="text-sm text-gray-600">Grade</span>
                                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getGradeColor(percentage)}`}>
                                      {grade}
                                    </span>
                                  </div>

                                  {/* Progress Bar */}
                                  <div className="pt-2">
                                    <div className="w-full bg-gray-200 rounded-full h-2">
                                      <div
                                        className="bg-green-500 h-2 rounded-full transition-all duration-500"
                                        style={{ width: `${percentage}%` }}
                                      ></div>
                                    </div>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {marksData.map((mark, index) => {
                      const percentage = (mark.marksObtained / mark.totalMarks) * 100;
                      const grade = getGrade(mark.marksObtained, mark.totalMarks);
                      return (
                        <motion.div
                          key={mark._id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200"
                        >
                          <div className="flex items-center gap-x-3 flex-1">
                            <div className="h-10 w-10 rounded-full bg-gradient-to-r from-primary-500 to-purple-600 flex items-center justify-center text-white font-semibold">
                              {mark.student?.name?.charAt(0) || 'S'}
                            </div>
                            <div className="flex-1">
                              <p className="font-medium text-gray-900">{mark.student?.name || 'Unknown'}</p>
                              <p className="text-sm text-gray-500">{mark.student?.studentId || 'N/A'}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-x-6">
                            <div className="text-center">
                              <p className="text-lg font-bold text-gray-900">
                                {mark.marksObtained}/{mark.totalMarks}
                              </p>
                              <p className="text-sm text-gray-500">Marks</p>
                            </div>

                            <div className="text-center">
                              <p className="text-lg font-bold text-primary-600">
                                {percentage.toFixed(1)}%
                              </p>
                              <p className="text-sm text-gray-500">Percentage</p>
                            </div>

                            <div className={`px-3 py-1 rounded-full text-sm font-medium ${getGradeColor(percentage)}`}>
                              {grade}
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-6"
          >
            {/* Assessment Stats */}
            <Card>
              <CardHeader>
                <h3 className="text-lg font-semibold text-gray-900">Assessment Stats</h3>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { label: 'Average Marks', value: stats.average.toFixed(1), icon: TrendingUp, color: 'text-blue-600' },
                    { label: 'Highest Score', value: stats.highest, icon: Award, color: 'text-green-600' },
                    { label: 'Lowest Score', value: stats.lowest, icon: TrendingUp, color: 'text-red-600' },
                    { label: 'Total Students', value: stats.total, icon: Users, color: 'text-purple-600' },
                  ].map((stat, index) => (
                    <div key={stat.label} className="flex items-center justify-between">
                      <div className="flex items-center gap-x-2">
                        <stat.icon className={`h-4 w-4 ${stat.color}`} />
                        <span className="text-sm text-gray-600">{stat.label}</span>
                      </div>
                      <span className="text-sm font-semibold text-gray-900">{stat.value}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <h3 className="text-lg font-semibold text-gray-900">Quick Actions</h3>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Button className="w-full justify-center">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Marks
                  </Button>
                  <Button variant="outline" className="w-full justify-center">
                    <Download className="h-4 w-4 mr-2" />
                    Download Report
                  </Button>
                  <Button variant="outline" className="w-full justify-center">
                    <BarChart3 className="h-4 w-4 mr-2" />
                    View Analytics
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-12"
        >
          <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Select Class Section</h3>
          <p className="text-gray-500">Choose a class section to view marks</p>
        </motion.div>
      )}
    </div>
  );
};

export default TeacherMarks;