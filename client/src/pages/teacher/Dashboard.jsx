import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  Calendar,
  BookOpen,
  BarChart3,
  Clock,
  CheckCircle2,
  FileText,
  Upload
} from 'lucide-react';
import { dashboardAPI, sectionsAPI } from '../../services/api';
import { Card, CardContent, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

const TeacherDashboard = () => {
  const [stats, setStats] = useState({
    totalStudents: 0,
    classesToday: 0,
    pendingAttendance: 0,
    resourcesUploaded: 0
  });
  const [todaySchedule, setTodaySchedule] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, sectionsRes] = await Promise.all([
        dashboardAPI.getTeacherStats(),
        sectionsAPI.getTeacherSections() // This would need to be implemented in backend
      ]);

      if (statsRes.data.success) {
        setStats(statsRes.data.data);
      }

      // Calculate today's schedule from sections
      const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
      if (sectionsRes.data.success) {
        const todayClasses = sectionsRes.data.data.flatMap(section => 
          section.schedule
            .filter(sched => sched.day === today)
            .map(sched => ({
              time: `${sched.startTime} - ${sched.endTime}`,
              subject: section.subject?.name || 'Unknown Subject',
              room: sched.room,
              duration: '1 hour' // You can calculate this from start/end times
            }))
        );
        setTodaySchedule(todayClasses);
      }
    } catch (error) {
      console.error('Error fetching teacher dashboard data:', error);
      await fetchFallbackData();
    } finally {
      setLoading(false);
    }
  };

  const fetchFallbackData = async () => {
    // Fallback to individual API calls
    try {
      // You would need to implement these API endpoints
      const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
      // This is simplified - you'd need actual API endpoints for these
      setStats({
        totalStudents: 45,
        classesToday: 3,
        pendingAttendance: 2,
        resourcesUploaded: 12
      });
    } catch (error) {
      console.error('Error fetching fallback data:', error);
    }
  };

  const quickActions = [
    {
      icon: CheckCircle2,
      label: 'Mark Attendance',
      description: 'Take today\'s attendance',
      href: '/teacher/attendance',
      color: 'bg-green-500'
    },
    {
      icon: Upload,
      label: 'Upload Marks',
      description: 'Add assessment marks',
      href: '/teacher/marks',
      color: 'bg-blue-500'
    },
    {
      icon: FileText,
      label: 'Share Resources',
      description: 'Upload study materials',
      href: '/teacher/resources',
      color: 'bg-purple-500'
    },
    {
      icon: BarChart3,
      label: 'View Reports',
      description: 'Student performance',
      href: '/teacher/reports',
      color: 'bg-orange-500'
    }
  ];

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
          <h1 className="text-3xl font-bold text-gray-900">Teacher Dashboard</h1>
          <p className="text-gray-600 mt-2">Welcome back! Ready for today's classes?</p>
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
            title: 'Total Students',
            value: stats.totalStudents,
            icon: Users,
            color: 'from-blue-500 to-cyan-500',
            change: '+5 this semester'
          },
          {
            title: 'Classes Today',
            value: stats.classesToday,
            icon: Calendar,
            color: 'from-green-500 to-emerald-500',
            change: `${todaySchedule.length} sessions`
          },
          {
            title: 'Pending Attendance',
            value: stats.pendingAttendance,
            icon: CheckCircle2,
            color: 'from-orange-500 to-red-500',
            change: 'Need attention'
          },
          {
            title: 'Resources',
            value: stats.resourcesUploaded,
            icon: BookOpen,
            color: 'from-purple-500 to-pink-500',
            change: '12 files uploaded'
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
        {/* Today's Schedule */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Today's Schedule</h3>
              <Clock className="h-5 w-5 text-gray-400" />
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {todaySchedule.map((classItem, index) => (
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
                        <p className="text-sm text-gray-500">{classItem.room}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">{classItem.time}</p>
                      <p className="text-sm text-gray-500">{classItem.duration}</p>
                    </div>
                  </motion.div>
                ))}
                {todaySchedule.length === 0 && (
                  <p className="text-gray-500 text-center py-4">No classes scheduled for today</p>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-gray-900">Quick Actions</h3>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4">
                {quickActions.map((action, index) => (
                  <motion.button
                    key={action.label}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex items-center gap-x-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-all duration-200 group"
                    onClick={() => window.location.href = action.href}
                  >
                    <div className={`p-3 rounded-lg ${action.color} group-hover:scale-110 transition-transform duration-200`}>
                      <action.icon className="h-5 w-5 text-white" />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="font-medium text-gray-900">{action.label}</p>
                      <p className="text-sm text-gray-500">{action.description}</p>
                    </div>
                  </motion.button>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default TeacherDashboard;