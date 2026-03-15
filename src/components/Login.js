import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  Lock,
  Eye,
  EyeOff,
  Heart,
  Stethoscope,
  Shield,
  Mail,
  AlertCircle,
  CheckCircle,
  ArrowRight
} from 'lucide-react';
import { cn } from '../utils/cn';

const Login = ({ onLogin, onSwitchToSignUp, darkMode }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [focusedField, setFocusedField] = useState(null);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      // Call backend login endpoint
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email, password: formData.password })
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        console.error('Login error response:', err);
        throw new Error(err.detail || `HTTP error ${res.status}`);
      }

      const data = await res.json();
      console.log('Login successful:', data);
      // backend returns { access_token, token_type }
      const token = data.access_token || data.token || null;
      onLogin({ email: formData.email, token });
    } catch (error) {
      console.error('Login exception:', error);
      setErrors({ general: error.message || 'Login failed. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -30 },
    visible: { opacity: 1, x: 0 }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Medical Background Elements */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          className="absolute top-20 left-20"
          animate={{
            rotate: [0, 360],
            scale: [1, 1.1, 1]
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "linear"
          }}
        >
          <Heart className={`w-12 h-12 ${darkMode ? 'text-blue-400' : 'text-blue-500'} opacity-10`} />
        </motion.div>

        <motion.div
          className="absolute bottom-20 right-20"
          animate={{
            y: [0, -20, 0],
            rotate: [0, 10, 0]
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <Stethoscope className={`w-10 h-10 ${darkMode ? 'text-green-400' : 'text-green-500'} opacity-10`} />
        </motion.div>

        <motion.div
          className="absolute top-1/2 left-10"
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 180, 360]
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <Shield className={`w-8 h-8 ${darkMode ? 'text-purple-400' : 'text-purple-500'} opacity-10`} />
        </motion.div>
      </div>

      <motion.div
        className="w-full max-w-md relative z-10"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Header */}
        <motion.div
          className="text-center mb-8"
          variants={itemVariants}
        >
          <motion.div
            className="w-20 h-20 mx-auto mb-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-2xl"
            animate={{
              scale: [1, 1.05, 1],
              rotate: [0, 5, 0]
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            <Heart className="w-10 h-10 text-white" />
          </motion.div>
          <h1 className={cn(
            "text-3xl font-bold mb-2",
            darkMode ? "text-white" : "text-gray-900"
          )}>
            Welcome Back
          </h1>
          <p className={cn(
            "text-lg",
            darkMode ? "text-gray-300" : "text-gray-600"
          )}>
            Sign in to your medical assistant
          </p>
        </motion.div>

        {/* Login Form */}
        <motion.div
          className={cn(
            "backdrop-blur-lg rounded-3xl p-8 shadow-2xl border",
            darkMode
              ? "bg-gray-800/95 border-gray-600/70 dark-border-highlight"
              : "bg-white/90 border-white/50"
          )}
          variants={itemVariants}
          whileHover={{ scale: 1.02 }}
          transition={{ type: "spring", stiffness: 300 }}
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email Field */}
            <motion.div
              variants={itemVariants}
              animate={focusedField === 'email' ? { scale: 1.02 } : { scale: 1 }}
            >
              <label className={cn(
                "block text-sm font-medium mb-2",
                darkMode ? "text-gray-300" : "text-gray-700"
              )}>
                Email Address
              </label>
              <div className="relative">
                <motion.div
                  className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none"
                  animate={focusedField === 'email' ? { scale: 1.1 } : { scale: 1 }}
                >
                  <Mail className={cn(
                    "w-5 h-5",
                    focusedField === 'email'
                      ? "text-blue-500"
                      : darkMode ? "text-gray-400" : "text-gray-500"
                  )} />
                </motion.div>
                <motion.input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField(null)}
                  className={cn(
                    "w-full pl-12 pr-4 py-4 rounded-xl border-2 transition-all duration-300",
                    darkMode
                      ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-400"
                      : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-500 focus:border-blue-500",
                    errors.email && "border-red-500 focus:border-red-500",
                    focusedField === 'email' && "shadow-lg"
                  )}
                  placeholder="Enter your email"
                  whileFocus={{ scale: 1.02 }}
                />
              </div>
              <AnimatePresence>
                {errors.email && (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="text-red-500 text-sm mt-1 flex items-center"
                  >
                    <AlertCircle className="w-4 h-4 mr-1" />
                    {errors.email}
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Password Field */}
            <motion.div
              variants={itemVariants}
              animate={focusedField === 'password' ? { scale: 1.02 } : { scale: 1 }}
            >
              <label className={cn(
                "block text-sm font-medium mb-2",
                darkMode ? "text-gray-300" : "text-gray-700"
              )}>
                Password
              </label>
              <div className="relative">
                <motion.div
                  className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none"
                  animate={focusedField === 'password' ? { scale: 1.1 } : { scale: 1 }}
                >
                  <Lock className={cn(
                    "w-5 h-5",
                    focusedField === 'password'
                      ? "text-blue-500"
                      : darkMode ? "text-gray-400" : "text-gray-500"
                  )} />
                </motion.div>
                <motion.input
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                  className={cn(
                    "w-full pl-12 pr-12 py-4 rounded-xl border-2 transition-all duration-300",
                    darkMode
                      ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-400"
                      : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-500 focus:border-blue-500",
                    errors.password && "border-red-500 focus:border-red-500",
                    focusedField === 'password' && "shadow-lg"
                  )}
                  placeholder="Enter your password"
                  whileFocus={{ scale: 1.02 }}
                />
                <motion.button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  {showPassword ? (
                    <EyeOff className={cn(
                      "w-5 h-5",
                      darkMode ? "text-gray-400" : "text-gray-500"
                    )} />
                  ) : (
                    <Eye className={cn(
                      "w-5 h-5",
                      darkMode ? "text-gray-400" : "text-gray-500"
                    )} />
                  )}
                </motion.button>
              </div>
              <AnimatePresence>
                {errors.password && (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="text-red-500 text-sm mt-1 flex items-center"
                  >
                    <AlertCircle className="w-4 h-4 mr-1" />
                    {errors.password}
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>

            {/* General Error */}
            <AnimatePresence>
              {errors.general && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="bg-red-50 border border-red-200 rounded-lg p-3"
                >
                  <p className="text-red-600 text-sm flex items-center">
                    <AlertCircle className="w-4 h-4 mr-2" />
                    {errors.general}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Submit Button */}
            <motion.button
              type="submit"
              disabled={isLoading}
              className={cn(
                "w-full py-4 px-6 rounded-xl font-semibold text-white transition-all duration-300 flex items-center justify-center space-x-2",
                "bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700",
                "shadow-lg hover:shadow-xl transform hover:scale-105",
                isLoading && "opacity-75 cursor-not-allowed"
              )}
              whileHover={!isLoading ? { scale: 1.02 } : {}}
              whileTap={!isLoading ? { scale: 0.98 } : {}}
              variants={itemVariants}
            >
              {isLoading ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                />
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </motion.button>
          </form>

          {/* Sign Up Link */}
          <motion.div
            className="mt-6 text-center"
            variants={itemVariants}
          >
            <p className={cn(
              "text-sm",
              darkMode ? "text-gray-400" : "text-gray-600"
            )}>
              Don't have an account?{' '}
              <motion.button
                onClick={onSwitchToSignUp}
                className="text-blue-500 hover:text-blue-600 font-semibold transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Sign up here
              </motion.button>
            </p>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Login;