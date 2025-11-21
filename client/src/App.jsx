import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';

// Components
import Layout from './components/layout/Layout';
import Login from './pages/Login';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminUsers from './pages/admin/Users';
import AdminSchedule from './pages/admin/Schedule';

// Teacher Pages
import TeacherDashboard from './pages/teacher/Dashboard';
import TeacherAttendance from './pages/teacher/Attendance';
import TeacherMarks from './pages/teacher/Marks';
import TeacherResources from './pages/teacher/Resources';

// Student Pages
import StudentDashboard from './pages/student/Dashboard';
import StudentAttendance from './pages/student/Attendance';
import StudentMarks from './pages/student/Marks';
import StudentAnnouncements from './pages/student/Announcements';
import StudentResources from './pages/student/Resources';
import StudentLecturePlan from './pages/student/LecturePlan';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }) => {
  const user = JSON.parse(localStorage.getItem('user'));
  
  if (!user) {
    return <Navigate to="/login" />;
  }
  
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" />;
  }
  
  return children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }>
            <Route index element={<RoleBasedDashboard />} />
            
            {/* Admin Routes */}
            <Route path="admin" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } />
            <Route path="admin/users" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminUsers />
              </ProtectedRoute>
            } />

            <Route path="admin/schedule" element={
              <ProtectedRoute allowedRoles={['admin']}>
               <AdminSchedule />
               </ProtectedRoute>
            } />
            
            {/* Teacher Routes */}
            <Route path="teacher" element={
              <ProtectedRoute allowedRoles={['teacher']}>
                <TeacherDashboard />
              </ProtectedRoute>
            } />
            <Route path="teacher/attendance" element={
              <ProtectedRoute allowedRoles={['teacher']}>
                <TeacherAttendance />
              </ProtectedRoute>
            } />
            <Route path="teacher/marks" element={
              <ProtectedRoute allowedRoles={['teacher']}>
                <TeacherMarks />
              </ProtectedRoute>
            } />
            <Route path="teacher/resources" element={
              <ProtectedRoute allowedRoles={['teacher']}>
                <TeacherResources />
              </ProtectedRoute>
            } />
            
            {/* Student Routes */}
            <Route path="student" element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentDashboard />
              </ProtectedRoute>
            } />
            <Route path="student/attendance" element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentAttendance />
              </ProtectedRoute>
            } />
            <Route path="student/marks" element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentMarks />
              </ProtectedRoute>
            } />
            <Route path="student/announcements" element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentAnnouncements />
              </ProtectedRoute>
            } />
            <Route path="student/resources" element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentResources />
              </ProtectedRoute>
            } />
            <Route path="student/lecture-plan" element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentLecturePlan />
              </ProtectedRoute>
            } />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

// Component to redirect based on user role
const RoleBasedDashboard = () => {
    const user = JSON.parse(localStorage.getItem('user'));
    
    switch (user?.role) {
      case 'admin':
        return <Navigate to="/admin" />;
      case 'teacher':
        return <Navigate to="/teacher" />;
      case 'student':
        return <Navigate to="/student" />;
      default:
        return <Navigate to="/login" />;
    }
  }

export default App;