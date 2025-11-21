import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Calendar,
  TrendingUp,
  CheckCircle2,
  XCircle,
  Clock,
  BarChart3,
  Download,
  Filter
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

const StudentAttendance = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('current');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [attendanceData, setAttendanceData] = useState({});
  const [loading, setLoading] = useState(false);

  const subjects = [
    { id: 'math', name: 'Mathematics', code: 'MATH101' },
    { id: 'physics', name: 'Physics', code: 'PHY201' },
    { id: 'cs', name: 'Computer Science', code: 'CS301' },
    { id: 'english', name: 'English', code: 'ENG101' }
  ];

  const mockAttendance = {
    current: [
      { date: '2024-01-15', subject: 'Mathematics', status: 'present' },
      { date: '2024-01-16', subject: 'Physics', status: 'present' },
      { date: '2024-01-17', subject: 'Computer Science', status: 'absent' },
      { date: '2024-01-18', subject: 'English', status: 'late' },
      { date: '2024-01-19', subject: 'Mathematics', status: 'present' },
    ],
    previous: [
      { date: '2023-12-10', subject: 'Mathematics', status: 'present' },
      { date: '2023-12-11', subject: 'Physics', status: 'present' },
      { date: '2023-12-12', subject: 'Computer Science', status: 'present' },
    ]
  };

  const summary = {
    current: { present: 12, absent: 2, late: 1, total: 15 },
    previous: { present: 28, absent: 2, late: 0, total: 30 }
  };

  useEffect(() => {
    loadAttendanceData();
  }, [selectedPeriod, selectedSubject]);

  const loadAttendanceData = async () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setAttendanceData(mockAttendance[selectedPeriod] || []);
      setLoading(false);
    }, 1000);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'present': return CheckCircle2;
      case 'absent': return XCircle;
      case 'late': return Clock;
      default: return CheckCircle2;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'present': return 'text-green-600 bg-green-100';
      case 'absent': return 'text-red-600 bg-red-100';
      case 'late': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const currentSummary = summary[selectedPeriod] || summary.current;

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Attendance</h1>
          <p className="text-gray-600 mt-2">Track your class attendance and patterns</p>
        </div>
        <Button variant="outline" className="flex items-center gap-x-2">
          <Download className="h-4 w-4" />
          Export Report
        </Button>
      </motion.div>

      {/* Summary Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-4 gap-6"
      >
        {[
          {
            title: 'Overall Attendance',
            value: `${Math.round((currentSummary.present / currentSummary.total) * 100)}%`,
            subtitle: `${currentSummary.present} of ${currentSummary.total} classes`,
            icon: TrendingUp,
            color: 'from-green-500 to-emerald-500',
            trend: '+5% from last period'
          },
          {
            title: 'Present',
            value: currentSummary.present,
            subtitle: 'Classes attended',
            icon: CheckCircle2,
            color: 'from-blue-500 to-cyan-500'
          },
          {
            title: 'Absent',
            value: currentSummary.absent,
            subtitle: 'Classes missed',
            icon: XCircle,
            color: 'from-red-500 to-pink-500'
          },
          {
            title: 'Late',
            value: currentSummary.late,
            subtitle: 'Late arrivals',
            icon: Clock,
            color: 'from-yellow-500 to-orange-500'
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
                      {stat.subtitle}
                    </p>
                    {stat.trend && (
                      <p className="text-xs text-green-600 font-medium mt-1">
                        {stat.trend}
                      </p>
                    )}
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

      {/* Controls */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="flex flex-col sm:flex-row gap-4"
      >
        <div className="flex gap-2 p-1 bg-gray-100 rounded-lg">
          {[
            { id: 'current', label: 'Current Semester' },
            { id: 'previous', label: 'Previous Semester' }
          ].map(period => (
            <button
              key={period.id}
              onClick={() => setSelectedPeriod(period.id)}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                selectedPeriod === period.id
                  ? 'bg-white text-primary-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {period.label}
            </button>
          ))}
        </div>

        <select
          value={selectedSubject}
          onChange={(e) => setSelectedSubject(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white"
        >
          <option value="">All Subjects</option>
          {subjects.map(subject => (
            <option key={subject.id} value={subject.id}>
              {subject.name}
            </option>
          ))}
        </select>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Attendance History */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-2"
        >
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Attendance History</h3>
              <div className="flex items-center gap-x-2 text-sm text-gray-500">
                <Calendar className="h-4 w-4" />
                <span>{selectedPeriod === 'current' ? 'Current Semester' : 'Previous Semester'}</span>
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                </div>
              ) : (
                <div className="space-y-3">
                  {attendanceData.map((record, index) => {
                    const StatusIcon = getStatusIcon(record.status);
                    return (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200"
                      >
                        <div className="flex items-center gap-x-3">
                          <div className={`p-2 rounded-lg ${getStatusColor(record.status)}`}>
                            <StatusIcon className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{record.subject}</p>
                            <p className="text-sm text-gray-500">
                              {new Date(record.date).toLocaleDateString('en-US', { 
                                weekday: 'long', 
                                year: 'numeric', 
                                month: 'short', 
                                day: 'numeric' 
                              })}
                            </p>
                          </div>
                        </div>
                        <div className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${getStatusColor(record.status)}`}>
                          {record.status}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Statistics & Insights */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="space-y-6"
        >
          {/* Subject-wise Breakdown */}
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-gray-900">Subject Performance</h3>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {subjects.map((subject, index) => {
                  const percentage = 85 - index * 5; // Mock data
                  return (
                    <div key={subject.id} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="font-medium text-gray-900">{subject.name}</span>
                        <span className="text-gray-600">{percentage}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-green-500 h-2 rounded-full transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Attendance Trends */}
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-gray-900">Monthly Trend</h3>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {['January', 'February', 'March', 'April'].map((month, index) => {
                  const percentage = 90 + index * 2; // Mock data
                  return (
                    <div key={month} className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">{month}</span>
                      <div className="flex items-center gap-x-2">
                        <div className="w-20 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-primary-600 h-2 rounded-full"
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium text-gray-900 w-8">{percentage}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Quick Insights */}
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-gray-900">Quick Insights</h3>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-x-2 text-green-600">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Perfect attendance this week!</span>
                </div>
                <div className="flex items-center gap-x-2 text-blue-600">
                  <TrendingUp className="h-4 w-4" />
                  <span>5% improvement from last month</span>
                </div>
                <div className="flex items-center gap-x-2 text-gray-600">
                  <BarChart3 className="h-4 w-4" />
                  <span>Better than 85% of your class</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default StudentAttendance;