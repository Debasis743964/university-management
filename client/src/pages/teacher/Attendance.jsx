import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Calendar,
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  Download,
  Filter,
  BarChart3,
  Search
} from 'lucide-react';
import { sectionsAPI, attendanceAPI } from '../../services/api';
import { Card, CardContent, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

const TeacherAttendance = () => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedSection, setSelectedSection] = useState('');
  const [sections, setSections] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sectionsLoading, setSectionsLoading] = useState(true);

  useEffect(() => {
    fetchTeacherSections();
  }, []);

  useEffect(() => {
    if (selectedSection) {
      loadAttendanceData();
    }
  }, [selectedSection, selectedDate]);

  const fetchTeacherSections = async () => {
    try {
      setSectionsLoading(true);
      // This endpoint would need to be implemented in backend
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

  const loadAttendanceData = async () => {
    setLoading(true);
    try {
      const response = await attendanceAPI.getSectionAttendance(selectedSection, selectedDate);
      if (response.data.success) {
        setAttendance(response.data.data.attendance || []);
      }
    } catch (error) {
      console.error('Error fetching attendance data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (studentId, status) => {
    try {
      // Update locally first for immediate UI feedback
      setAttendance(prev => prev.map(item =>
        item.student._id === studentId 
          ? { ...item, status }
          : item
      ));

      // Send update to server
      await attendanceAPI.markAttendance({
        sectionId: selectedSection,
        date: selectedDate,
        attendanceData: [{ studentId, status }]
      });
    } catch (error) {
      console.error('Error updating attendance:', error);
      // Revert on error
      loadAttendanceData();
    }
  };

  const handleSaveAll = async () => {
    try {
      const attendanceData = attendance.map(item => ({
        studentId: item.student._id,
        status: item.status
      }));

      await attendanceAPI.markAttendance({
        sectionId: selectedSection,
        date: selectedDate,
        attendanceData
      });

      // Show success message
      alert('Attendance saved successfully!');
    } catch (error) {
      console.error('Error saving attendance:', error);
      alert('Error saving attendance. Please try again.');
    }
  };

  const getStatusCounts = () => {
    const present = attendance.filter(s => s.status === 'present').length;
    const absent = attendance.filter(s => s.status === 'absent').length;
    const late = attendance.filter(s => s.status === 'late').length;
    const total = attendance.length;
    
    return { present, absent, late, total };
  };

  const stats = getStatusCounts();

  const statusColors = {
    present: 'bg-green-100 text-green-800 border-green-200',
    absent: 'bg-red-100 text-red-800 border-red-200',
    late: 'bg-yellow-100 text-yellow-800 border-yellow-200'
  };

  const statusIcons = {
    present: CheckCircle2,
    absent: XCircle,
    late: Clock
  };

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
          <h1 className="text-3xl font-bold text-gray-900">Attendance Management</h1>
          <p className="text-gray-600 mt-2">Mark and manage student attendance</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="flex items-center gap-x-2">
            <BarChart3 className="h-4 w-4" />
            Reports
          </Button>
          <Button variant="outline" className="flex items-center gap-x-2">
            <Download className="h-4 w-4" />
            Export
          </Button>
        </div>
      </motion.div>

      {/* Controls */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
          <Input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        </div>
        
        <div>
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
          <label className="block text-sm font-medium text-gray-700 mb-2">Quick Stats</label>
          <div className="flex gap-2">
            <div className="flex-1 text-center p-2 bg-green-50 rounded-lg border border-green-200">
              <div className="text-lg font-bold text-green-600">{stats.present}</div>
              <div className="text-xs text-green-600">Present</div>
            </div>
            <div className="flex-1 text-center p-2 bg-red-50 rounded-lg border border-red-200">
              <div className="text-lg font-bold text-red-600">{stats.absent}</div>
              <div className="text-xs text-red-600">Absent</div>
            </div>
            <div className="flex-1 text-center p-2 bg-yellow-50 rounded-lg border border-yellow-200">
              <div className="text-lg font-bold text-yellow-600">{stats.late}</div>
              <div className="text-xs text-yellow-600">Late</div>
            </div>
          </div>
        </div>
      </motion.div>

      {selectedSection ? (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Attendance List */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-3"
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Student Attendance</h3>
                  <p className="text-sm text-gray-600">
                    {sections.find(s => s._id === selectedSection)?.name} • {new Date(selectedDate).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-x-2 text-sm text-gray-500">
                  <Users className="h-4 w-4" />
                  <span>{attendance.length} students</span>
                </div>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {attendance.map((item, index) => {
                      const student = item.student;
                      const StatusIcon = statusIcons[item.status];
                      return (
                        <motion.div
                          key={student._id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200"
                        >
                          <div className="flex items-center gap-x-3">
                            <div className="h-10 w-10 rounded-full bg-gradient-to-r from-primary-500 to-purple-600 flex items-center justify-center text-white font-semibold">
                              {student.name.charAt(0)}
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">{student.name}</p>
                              <p className="text-sm text-gray-500">{student.studentId}</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-x-2">
                            {['present', 'absent', 'late'].map(status => {
                              const Icon = statusIcons[status];
                              return (
                                <button
                                  key={status}
                                  onClick={() => handleStatusChange(student._id, status)}
                                  className={`p-2 rounded-lg border-2 transition-all duration-200 ${
                                    item.status === status
                                      ? statusColors[status] + ' scale-110'
                                      : 'bg-white border-gray-200 text-gray-400 hover:bg-gray-50'
                                  }`}
                                >
                                  <Icon className="h-4 w-4" />
                                </button>
                              );
                            })}
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Summary Panel */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-6"
          >
            {/* Attendance Summary */}
            <Card>
              <CardHeader>
                <h3 className="text-lg font-semibold text-gray-900">Attendance Summary</h3>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { status: 'present', count: stats.present, color: 'bg-green-500', label: 'Present' },
                    { status: 'absent', count: stats.absent, color: 'bg-red-500', label: 'Absent' },
                    { status: 'late', count: stats.late, color: 'bg-yellow-500', label: 'Late' },
                  ].map((item) => (
                    <div key={item.status} className="flex items-center justify-between">
                      <div className="flex items-center gap-x-2">
                        <div className={`h-3 w-3 rounded-full ${item.color}`}></div>
                        <span className="text-sm text-gray-600">{item.label}</span>
                      </div>
                      <div className="text-sm font-semibold text-gray-900">
                        {item.count} ({stats.total > 0 ? Math.round((item.count / stats.total) * 100) : 0}%)
                      </div>
                    </div>
                  ))}
                  
                  <div className="pt-4 border-t border-gray-200">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-semibold text-gray-900">Total</span>
                      <span className="text-sm font-semibold text-gray-900">{stats.total}</span>
                    </div>
                  </div>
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
                  <Button className="w-full justify-center" onClick={handleSaveAll} disabled={loading}>
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                    Save Attendance
                  </Button>
                  <Button variant="outline" className="w-full justify-center" onClick={() => {
                    // Mark all as present
                    setAttendance(prev => prev.map(item => ({ ...item, status: 'present' })));
                  }}>
                    Mark All Present
                  </Button>
                  <Button variant="outline" className="w-full justify-center" onClick={() => {
                    // Clear all
                    setAttendance(prev => prev.map(item => ({ ...item, status: 'absent' })));
                  }}>
                    Clear All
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
          <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Class Section</h3>
          <p className="text-gray-500">Choose a section and date to start marking attendance</p>
        </motion.div>
      )}
    </div>
  );
};

export default TeacherAttendance;