import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { motion } from 'framer-motion';
import { 
  BookOpen, 
  GraduationCap, 
  Users, 
  Shield,
  Eye,
  EyeOff
} from 'lucide-react';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = await login(formData.email, formData.password);
    
    if (result.success) {
      navigate('/');
    } else {
      setError(result.message);
    }
    
    setLoading(false);
  };

  const demoAccounts = [
    {
      role: 'Admin',
      email: 'admin@university.edu',
      password: 'password123',
      icon: Shield,
      color: 'from-red-500 to-pink-600'
    },
    {
      role: 'Teacher',
      email: 'john.smith@university.edu',
      password: 'password123',
      icon: Users,
      color: 'from-blue-500 to-cyan-600'
    },
    {
      role: 'Student',
      email: 'alice.johnson@university.edu',
      password: 'password123',
      icon: GraduationCap,
      color: 'from-green-500 to-emerald-600'
    }
  ];

  const fillDemoCredentials = (email, password) => {
    setFormData({ email, password });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50">
      <div className="flex min-h-screen">
        {/* Left Side - Login Form */}
        <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-20 xl:px-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mx-auto w-full max-w-md"
          >
            <div className="text-center mb-8">
              <div className="flex justify-center mb-4">
                <div className="p-3 bg-primary-600 rounded-2xl">
                  <BookOpen className="h-8 w-8 text-white" />
                </div>
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                EduManage <span className="text-gradient">Pro</span>
              </h1>
              <p className="text-gray-600">University Management System</p>
            </div>

            <div className="card p-8">
              <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">
                Sign in to your account
              </h2>

              {error && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg"
                >
                  <p className="text-red-800 text-sm">{error}</p>
                </motion.div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                <Input
                  label="Email address"
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                />

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Password
                  </label>
                  <div className="relative">
                    <Input
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Enter your password"
                      className="pr-10"
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>

                <Button
                  type="submit"
                  loading={loading}
                  className="w-full py-3 text-base"
                >
                  Sign in
                </Button>
              </form>
            </div>

            {/* Demo Accounts */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="mt-8"
            >
              <h3 className="text-sm font-medium text-gray-500 text-center mb-4">
                Quick Demo Access
              </h3>
              <div className="grid grid-cols-1 gap-3">
                {demoAccounts.map((account, index) => {
                  const IconComponent = account.icon;
                  return (
                    <motion.button
                      key={account.role}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.4 + index * 0.1 }}
                      onClick={() => fillDemoCredentials(account.email, account.password)}
                      className="flex items-center p-4 bg-white rounded-lg border border-gray-200 hover:border-primary-300 hover:shadow-md transition-all duration-200 group"
                    >
                      <div className={`p-2 rounded-lg bg-gradient-to-r ${account.color} group-hover:scale-110 transition-transform duration-200`}>
                        <IconComponent className="h-5 w-5 text-white" />
                      </div>
                      <div className="ml-3 text-left flex-1">
                        <p className="text-sm font-medium text-gray-900">{account.role}</p>
                        <p className="text-xs text-gray-500">{account.email}</p>
                      </div>
                      <div className="text-xs text-primary-600 font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        Use
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* Right Side - Hero Section */}
        <div className="hidden lg:flex flex-1 relative">
          <div className="absolute inset-0 gradient-bg"></div>
          <div className="relative flex-1 flex items-center justify-center p-12">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7 }}
              className="text-center text-white max-w-2xl"
            >
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="mb-8"
              >
                <GraduationCap className="h-24 w-24 mx-auto mb-6 opacity-90" />
              </motion.div>
              
              <h1 className="text-5xl font-bold mb-6">
                Welcome to <span className="text-yellow-300">EduManage Pro</span>
              </h1>
              
              <p className="text-xl opacity-90 mb-8 leading-relaxed">
                Streamline your university operations with our comprehensive management system. 
                Empower administrators, engage teachers, and inspire students.
              </p>

              <div className="grid grid-cols-3 gap-6 mt-12">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="glass-effect p-6 rounded-2xl"
                >
                  <Shield className="h-8 w-8 mx-auto mb-3" />
                  <h3 className="font-semibold mb-2">Admin Control</h3>
                  <p className="text-sm opacity-80">Complete system management</p>
                </motion.div>
                
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="glass-effect p-6 rounded-2xl"
                >
                  <Users className="h-8 w-8 mx-auto mb-3" />
                  <h3 className="font-semibold mb-2">Teacher Tools</h3>
                  <p className="text-sm opacity-80">Attendance & grade management</p>
                </motion.div>
                
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="glass-effect p-6 rounded-2xl"
                >
                  <BookOpen className="h-8 w-8 mx-auto mb-3" />
                  <h3 className="font-semibold mb-2">Student Portal</h3>
                  <p className="text-sm opacity-80">Access resources & track progress</p>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;