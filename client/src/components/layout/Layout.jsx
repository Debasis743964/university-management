import React, { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { 
  GraduationCap, 
  LogOut, 
  Menu, 
  X,
  User,
  Bell,
  Settings,
  Calendar // ADD THIS IMPORT
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Layout = () => {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
  };

  const navigation = {
    admin: [
      { name: 'Dashboard', href: '/admin', icon: GraduationCap },
      { name: 'Users', href: '/admin/users', icon: User },
      { name: 'Schedule', href: '/admin/schedule', icon: Calendar }, // Now Calendar is defined
      { name: 'Announcements', href: '/admin/announcements', icon: Bell },
    ],
    teacher: [
      { name: 'Dashboard', href: '/teacher', icon: GraduationCap },
      { name: 'Attendance', href: '/teacher/attendance', icon: User },
      { name: 'Marks', href: '/teacher/marks', icon: Bell },
      { name: 'Resources', href: '/teacher/resources', icon: Settings },
    ],
    student: [
      { name: 'Dashboard', href: '/student', icon: GraduationCap },
      { name: 'Attendance', href: '/student/attendance', icon: User },
      { name: 'Marks', href: '/student/marks', icon: Bell },
      { name: 'Resources', href: '/student/resources', icon: Settings },
      { name: 'Announcements', href: '/student/announcements', icon: Bell },
      { name: 'Lecture Plan', href: '/student/lecture-plan', icon: Calendar }, // Now Calendar is defined
    ],
  };

  const currentNav = navigation[user?.role] || [];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-gray-600 bg-opacity-75 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.div
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: "spring", damping: 30 }}
              className="fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-xl lg:hidden"
            >
              <SidebarContent 
                user={user} 
                navigation={currentNav} 
                onClose={() => setSidebarOpen(false)}
                onLogout={handleLogout}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-64 lg:flex-col">
        <motion.div
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="flex grow flex-col gap-y-5 overflow-y-auto border-r border-gray-200 bg-white px-6 pb-4"
        >
          <SidebarContent 
            user={user} 
            navigation={currentNav}
            onLogout={handleLogout}
          />
        </motion.div>
      </div>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top header */}
        <motion.header
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-gray-200 bg-white px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8"
        >
          <button
            type="button"
            className="-m-2.5 p-2.5 text-gray-700 lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </button>

          <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6 justify-end">
            <div className="flex items-center gap-x-4 lg:gap-x-6">
              {/* User profile */}
              <div className="flex items-center gap-x-3">
                <div className="hidden sm:block">
                  <p className="text-sm font-semibold text-gray-900">
                    {user?.name}
                  </p>
                  <p className="text-xs text-gray-500 capitalize">
                    {user?.role} • {user?.department?.name || 'University'}
                  </p>
                </div>
                <div className="relative">
                  <div className="h-8 w-8 rounded-full bg-gradient-to-r from-primary-500 to-purple-600 flex items-center justify-center">
                    <span className="text-sm font-medium text-white">
                      {user?.name?.charAt(0)}
                    </span>
                  </div>
                  <div className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-white bg-green-500"></div>
                </div>
              </div>
            </div>
          </div>
        </motion.header>

        {/* Main content area */}
        <main className="py-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="px-4 sm:px-6 lg:px-8"
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
};

// Sidebar content component
const SidebarContent = ({ user, navigation, onClose, onLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <>
      {/* Logo */}
      <div className="flex h-16 shrink-0 items-center">
        <div className="flex items-center gap-x-3">
          <div className="p-2 bg-gradient-to-r from-primary-600 to-purple-600 rounded-xl">
            <GraduationCap className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900">EduManage</h1>
            <p className="text-xs text-gray-500">University System</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex flex-1 flex-col">
        <ul role="list" className="flex flex-1 flex-col gap-y-2">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <li key={item.name}>
                <button
                  onClick={() => {
                    navigate(item.href);
                    onClose?.();
                  }}
                  className={`group flex gap-x-3 rounded-lg p-3 text-sm font-semibold w-full transition-all duration-200 ${
                    isActive
                      ? 'bg-primary-50 text-primary-700 border-r-2 border-primary-600'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <item.icon
                    className={`h-5 w-5 shrink-0 ${
                      isActive ? 'text-primary-600' : 'text-gray-400 group-hover:text-gray-600'
                    }`}
                  />
                  {item.name}
                </button>
              </li>
            );
          })}
        </ul>

        {/* User info and logout */}
        <div className="mt-auto pt-8">
          <div className="flex items-center gap-x-3 p-3 text-sm text-gray-700 bg-gray-50 rounded-lg">
            <div className="h-8 w-8 rounded-full bg-gradient-to-r from-primary-500 to-purple-600 flex items-center justify-center">
              <span className="text-sm font-medium text-white">
                {user?.name?.charAt(0)}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-900 truncate">{user?.name}</p>
              <p className="text-gray-500 truncate capitalize">{user?.role}</p>
            </div>
          </div>
          
          <button
            onClick={onLogout}
            className="flex items-center gap-x-3 rounded-lg p-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 hover:text-gray-900 w-full mt-2 transition-all duration-200"
          >
            <LogOut className="h-5 w-5 text-gray-400" />
            Sign out
          </button>
        </div>
      </nav>
    </>
  );
};

export default Layout;