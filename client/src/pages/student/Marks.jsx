import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp,
  Award,
  Target,
  BarChart3,
  Download,
  Filter,
  BookOpen,
  Star,
  TrendingDown
} from 'lucide-react';
import { marksAPI, subjectsAPI } from '../../services/api';
import { Card, CardContent, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

const StudentMarks = () => {
  const [selectedSemester, setSelectedSemester] = useState('current');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [marksData, setMarksData] = useState({});
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [selectedSemester, selectedSubject]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [marksRes, subjectsRes] = await Promise.all([
        marksAPI.getStudentMarks({
          semester: selectedSemester,
          subject: selectedSubject
        }),
        subjectsAPI.getSubjects() // To get subject list
      ]);

      if (marksRes.data.success) {
        setMarksData(marksRes.data.data);
      }

      if (subjectsRes.data.success) {
        setSubjects(subjectsRes.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching marks data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateSubjectStats = (assessments) => {
    if (!assessments || assessments.length === 0) {
      return { totalObtained: 0, totalPossible: 0, average: 0, weightedScore: 0 };
    }

    const totalObtained = assessments.reduce((sum, a) => sum + a.marksObtained, 0);
    const totalPossible = assessments.reduce((sum, a) => sum + a.totalMarks, 0);
    const weightedScore = assessments.reduce((sum, a) => sum + (a.marksObtained / a.totalMarks) * (a.weight || 25), 0);
    const average = totalPossible > 0 ? (totalObtained / totalPossible) * 100 : 0;
    
    return { totalObtained, totalPossible, average: average || 0, weightedScore: weightedScore || 0 };
  };

  const getOverallStats = () => {
    if (!marksData.summary) {
      return { overallAverage: 0, totalWeighted: 0, totalSubjects: 0 };
    }

    const subjectAverages = Object.values(marksData.summary).map(stats => stats.average);
    const overallAverage = subjectAverages.reduce((sum, avg) => sum + avg, 0) / subjectAverages.length;
    const totalWeighted = Object.values(marksData.summary).reduce((sum, stats) => sum + stats.weightedScore, 0);
    
    return { 
      overallAverage: overallAverage || 0, 
      totalWeighted: totalWeighted || 0, 
      totalSubjects: subjectAverages.length 
    };
  };

  const overallStats = getOverallStats();
  const currentSubject = subjects.find(s => s._id === selectedSubject);

  const getGrade = (percentage) => {
    if (percentage >= 90) return { grade: 'A+', color: 'text-green-600 bg-green-100' };
    if (percentage >= 85) return { grade: 'A', color: 'text-green-600 bg-green-50' };
    if (percentage >= 80) return { grade: 'A-', color: 'text-blue-600 bg-blue-100' };
    if (percentage >= 75) return { grade: 'B+', color: 'text-yellow-600 bg-yellow-100' };
    if (percentage >= 70) return { grade: 'B', color: 'text-yellow-600 bg-yellow-50' };
    if (percentage >= 65) return { grade: 'C+', color: 'text-orange-600 bg-orange-100' };
    if (percentage >= 60) return { grade: 'C', color: 'text-orange-600 bg-orange-50' };
    return { grade: 'D', color: 'text-red-600 bg-red-100' };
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
        className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Academic Performance</h1>
          <p className="text-gray-600 mt-2">Track your marks and academic progress</p>
        </div>
        <Button variant="outline" className="flex items-center gap-x-2">
          <Download className="h-4 w-4" />
          Export Transcript
        </Button>
      </motion.div>

      {/* Overall Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {[
          {
            title: 'Overall Average',
            value: `${overallStats.overallAverage.toFixed(1)}%`,
            subtitle: `${overallStats.totalSubjects} subjects`,
            icon: TrendingUp,
            color: 'from-green-500 to-emerald-500',
            trend: '+2.5% from last term'
          },
          {
            title: 'Weighted GPA',
            value: (overallStats.totalWeighted / 25).toFixed(2),
            subtitle: '4.0 scale',
            icon: Award,
            color: 'from-blue-500 to-cyan-500',
            trend: 'Excellent'
          },
          {
            title: 'Subjects',
            value: overallStats.totalSubjects,
            subtitle: 'Enrolled courses',
            icon: BookOpen,
            color: 'from-purple-500 to-pink-500'
          },
          {
            title: 'Target Grade',
            value: 'A',
            subtitle: 'Current trajectory',
            icon: Target,
            color: 'from-orange-500 to-red-500',
            trend: 'On track'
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

      {/* Subject-wise Marks Display */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {subjects.map((subject, index) => {
          const subjectMarks = marksData.marks?.filter(mark => mark.subject?._id === subject._id) || [];
          const stats = calculateSubjectStats(subjectMarks);
          const gradeInfo = getGrade(stats.average);
          
          return (
            <motion.div
              key={subject._id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.02 }}
            >
              <Card 
                className="hover:shadow-lg transition-all duration-300 cursor-pointer"
                onClick={() => setSelectedSubject(subject._id)}
              >
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-gray-900">{subject.name}</h3>
                      <p className="text-sm text-gray-500">{subject.code}</p>
                    </div>
                    <div className={`px-2 py-1 text-xs font-medium rounded-full ${gradeInfo.color}`}>
                      {gradeInfo.grade}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Average</span>
                      <span className="font-semibold text-gray-900">{stats.average.toFixed(1)}%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Assessments</span>
                      <span className="font-semibold text-gray-900">{subjectMarks.length}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Credits</span>
                      <span className="font-semibold text-gray-900">{subject.credits}</span>
                    </div>
                  </div>

                  <div className="mt-4 w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-primary-600 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(stats.average, 100)}%` }}
                    ></div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
};

export default StudentMarks;