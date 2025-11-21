import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  BookOpen, 
  Calendar,
  BarChart3,
  Clock,
  CheckCircle2,
  FileText,
  TrendingUp,
  Award
} from 'lucide-react';
import { dashboardAPI, attendanceAPI, marksAPI, resourcesAPI } from '../../services/api';
import { Card, CardContent, CardHeader } from '../../components/ui/Card';

const StudentDashboard = () => {
  const [stats, setStats] = useState({
    attendance: 0,
    averageMarks: 0,
    pendingAssignments: 0,
    resourcesAvailable: 0
  });
  const [todayClasses, setTodayClasses] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, attendanceRes, marksRes, resourcesRes] = await Promise.all([
        dashboardAPI.getStudentStats(),
        attendanceAPI.getStudentAttendance({ period: 'current' }),
        marksAPI.getStudentMarks(),
        resourcesAPI.getStudentResources({ limit: 5 })
      ]);

      if (statsRes.data.success) {
        setStats(statsRes.data.data);
      }

      // Calculate today's classes from schedule (you'd need a schedule API)
      const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
      // This would come from your schedule/sections API
      const mockTodayClasses = [
        { time: '09:00 AM', subject: 'Mathematics', room: 'Room 101', teacher: 'Dr. Smith' },
        { time: '11:00 AM', subject: 'Physics', room: 'Lab 201', teacher: 'Dr. Johnson' },
      ];
      setTodayClasses(mockTodayClasses);

      // Build recent activities from various data sources
      const activities = [];
      
      if (attendanceRes.data.success) {
        const recentAttendance = attendanceRes.data.data.attendance?.slice(0, 2) || [];
        recentAttendance.forEach(att => {
          activities.push({
            type: 'attendance',
            subject: att.subject?.name || 'Unknown',
            title: `Attendance - ${att.status}`,
            date: new Date(att.date).toLocaleDateString(),
            status: att.status === 'present' ? 'viewed' : 'pending'
          });
        });
      }

      if (marksRes.data.success) {
        const recentMarks = marksRes.data.data.marks?.slice(0, 2) || [];
        recentMarks.forEach(mark => {
          activities.push({
            type: 'marks',
            subject: mark.subject?.name || 'Unknown',
            title: `${mark.assessmentName} - ${mark.marksObtained}/${mark.totalMarks}`,
            date: new Date(mark.createdAt).toLocaleDateString(),
            status: 'viewed'
          });
        });
      }

      if (resourcesRes.data.success) {
        const recentResources = resourcesRes.data.data?.slice(0, 2) || [];
        recentResources.forEach(resource => {
          activities.push({
            type: 'resource',
            subject: resource.subject?.name || 'General',
            title: `New: ${resource.title}`,
            date: new Date(resource.createdAt).toLocaleDateString(),
            status: 'new'
          });
        });
      }

      setRecentActivities(activities.slice(0, 4));

    } catch (error) {
      console.error('Error fetching student dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getActivityIcon = (type) => {
    switch (type) {
      case 'attendance': return CheckCircle2;
      case 'resource': return BookOpen;
      case 'announcement': return Award;
      case 'marks': return TrendingUp;
      default: return FileText;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'new': return 'bg-green-100 text-green-800';
      case 'viewed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-center"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Student Dashboard</h1>
          <p className="text-gray-600 mt-2">Welcome back! Here's your academic overview.</p>
        </div>
        <div className="flex items-center gap-x-3 text-sm text-gray-500">
          <Calendar className="h-4 w-4" />
          <span>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {[
          {
            title: 'Attendance',
            value: `${stats.attendance}%`,
            icon: CheckCircle2,
            color: 'from-green-500 to-emerald-500',
            change: 'Excellent'
          },
          {
            title: 'Average Marks',
            value: `${stats.averageMarks}%`,
            icon: BarChart3,
            color: 'from-blue-500 to-cyan-500',
            change: 'Good progress'
          },
          {
            title: 'Pending Assignments',
            value: stats.pendingAssignments,
            icon: FileText,
            color: 'from-orange-500 to-red-500',
            change: 'Due soon'
          },
          {
            title: 'Resources',
            value: stats.resourcesAvailable,
            icon: BookOpen,
            color: 'from-purple-500 to-pink-500',
            change: 'Available'
          }
        ].map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 + index * 0.1 }}
            whileHover={{ scale: 1.02 }}
          >
            <Card className="hover:shadow-lg transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                    <p className="text-2xl font-bold text-gray-900 mt-1">
                      {stat.value}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {stat.change}
                    </p>
                  </div>
                  <div className={`p-3 rounded-xl bg-gradient-to-r ${stat.color}`}>
                    <stat.icon className="h-6 w-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Today's Classes */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Today's Classes</h3>
              <Clock className="h-5 w-5 text-gray-400" />
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {todayClasses.map((classItem, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 + index * 0.1 }}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200"
                  >
                    <div className="flex items-center gap-x-3">
                      <div className="p-2 bg-primary-100 rounded-lg">
                        <Clock className="h-4 w-4 text-primary-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{classItem.subject}</p>
                        <p className="text-sm text-gray-500">{classItem.teacher}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">{classItem.time}</p>
                      <p className="text-sm text-gray-500">{classItem.room}</p>
                    </div>
                  </motion.div>
                ))}
                {todayClasses.length === 0 && (
                  <p className="text-gray-500 text-center py-4">No classes scheduled for today</p>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Activities */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-gray-900">Recent Activities</h3>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentActivities.map((activity, index) => {
                  const IconComponent = getActivityIcon(activity.type);
                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 + index * 0.1 }}
                      className="flex items-center gap-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                    >
                      <div className="flex-shrink-0">
                        <div className="p-2 bg-gray-100 rounded-lg">
                          <IconComponent className="h-4 w-4 text-gray-600" />
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {activity.title}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {activity.subject} • {activity.date}
                        </p>
                      </div>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(activity.status)}`}>
                        {activity.status}
                      </span>
                    </motion.div>
                  );
                })}
                {recentActivities.length === 0 && (
                  <p className="text-gray-500 text-center py-4">No recent activities</p>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default StudentDashboard;