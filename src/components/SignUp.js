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
  Phone,
  AlertCircle,
  CheckCircle,
  ArrowRight,
  UserPlus,
  Calendar
} from 'lucide-react';
import { cn } from '../utils/cn';

const SignUp = ({ onSignUp, onSwitchToLogin, darkMode }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    password: '',
    confirmPassword: '',
    agreeToTerms: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [focusedField, setFocusedField] = useState(null);
  const [currentStep, setCurrentStep] = useState(1);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateStep = (step) => {
    const newErrors = {};

    if (step === 1) {
      if (!formData.firstName.trim()) newErrors.firstName = 'First name is required';
      if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required';
      if (!formData.email) {
        newErrors.email = 'Email is required';
      } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
        newErrors.email = 'Please enter a valid email';
      }
    } else if (step === 2) {
      if (!formData.phone) newErrors.phone = 'Phone number is required';
      if (!formData.dateOfBirth) newErrors.dateOfBirth = 'Date of birth is required';
    } else if (step === 3) {
      if (!formData.password) {
        newErrors.password = 'Password is required';
      } else if (formData.password.length < 8) {
        newErrors.password = 'Password must be at least 8 characters';
      }
      if (!formData.confirmPassword) {
        newErrors.confirmPassword = 'Please confirm your password';
      } else if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Passwords do not match';
      }
      if (!formData.agreeToTerms) {
        newErrors.agreeToTerms = 'You must agree to the terms and conditions';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, 3));
    }
  };

  const handlePrev = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep(3)) return;

    setIsLoading(true);
    try {
      // Call the backend API
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          name: `${formData.firstName} ${formData.lastName}`
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Sign up failed');
      }

      const userData = await response.json();
      console.log('User created successfully:', userData);

      // Extract token and email from response, matching what handleSignUp expects
      const token = userData.access_token || userData.token || null;
      // Call the parent onSignUp with the response data
      onSignUp({ email: formData.email, token, ...userData });
    } catch (error) {
      console.error('Signup error:', error);
      setErrors({ general: error.message || 'Sign up failed. Please try again.' });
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

  const stepVariants = {
    hidden: { opacity: 0, x: 50 },
    visible: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -50 }
  };

  const renderStepIndicator = () => (
    <div className="flex items-center justify-center mb-8">
      {[1, 2, 3].map((step) => (
        <motion.div
          key={step}
          className="flex items-center"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: step * 0.1 }}
        >
          <motion.div
            className={cn(
              "w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300",
              currentStep >= step
                ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg"
                : darkMode
                  ? "bg-gray-700 text-gray-400 border border-gray-600"
                  : "bg-gray-200 text-gray-600"
            )}
            whileHover={{ scale: 1.1 }}
            animate={currentStep === step ? { scale: [1, 1.1, 1] } : {}}
            transition={{ duration: 0.5 }}
          >
            {step}
          </motion.div>
          {step < 3 && (
            <motion.div
              className={cn(
                "w-12 h-1 mx-2 transition-colors duration-300",
                currentStep > step
                  ? "bg-gradient-to-r from-blue-500 to-purple-600"
                  : darkMode ? "bg-gray-600" : "bg-gray-300"
              )}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: currentStep > step ? 1 : 0 }}
              transition={{ duration: 0.3 }}
            />
          )}
        </motion.div>
      ))}
    </div>
  );

  const renderStep1 = () => (
    <motion.div
      key="step1"
      variants={stepVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="space-y-6"
    >
      <div className="text-center mb-6">
        <h2 className={cn(
          "text-2xl font-bold mb-2",
          darkMode ? "text-white" : "text-gray-900"
        )}>
          Personal Information
        </h2>
        <p className={cn(
          "text-sm",
          darkMode ? "text-gray-400" : "text-gray-600"
        )}>
          Let's get to know you better
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <motion.div
          variants={itemVariants}
          animate={focusedField === 'firstName' ? { scale: 1.02 } : { scale: 1 }}
        >
          <label className={cn(
            "block text-sm font-medium mb-2",
            darkMode ? "text-gray-300" : "text-gray-700"
          )}>
            First Name
          </label>
          <div className="relative">
            <motion.div
              className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none"
              animate={focusedField === 'firstName' ? { scale: 1.1 } : { scale: 1 }}
            >
              <User className={cn(
                "w-5 h-5",
                focusedField === 'firstName'
                  ? "text-blue-500"
                  : darkMode ? "text-gray-400" : "text-gray-500"
              )} />
            </motion.div>
            <motion.input
              type="text"
              value={formData.firstName}
              onChange={(e) => handleInputChange('firstName', e.target.value)}
              onFocus={() => setFocusedField('firstName')}
              onBlur={() => setFocusedField(null)}
              className={cn(
                "w-full pl-12 pr-4 py-4 rounded-xl border-2 transition-all duration-300",
                darkMode
                  ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-400"
                  : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-500 focus:border-blue-500",
                errors.firstName && "border-red-500 focus:border-red-500",
                focusedField === 'firstName' && "shadow-lg"
              )}
              placeholder="John"
              whileFocus={{ scale: 1.02 }}
            />
          </div>
          <AnimatePresence>
            {errors.firstName && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="text-red-500 text-sm mt-1 flex items-center"
              >
                <AlertCircle className="w-4 h-4 mr-1" />
                {errors.firstName}
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>

        <motion.div
          variants={itemVariants}
          animate={focusedField === 'lastName' ? { scale: 1.02 } : { scale: 1 }}
        >
          <label className={cn(
            "block text-sm font-medium mb-2",
            darkMode ? "text-gray-300" : "text-gray-700"
          )}>
            Last Name
          </label>
          <div className="relative">
            <motion.div
              className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none"
              animate={focusedField === 'lastName' ? { scale: 1.1 } : { scale: 1 }}
            >
              <User className={cn(
                "w-5 h-5",
                focusedField === 'lastName'
                  ? "text-blue-500"
                  : darkMode ? "text-gray-400" : "text-gray-500"
              )} />
            </motion.div>
            <motion.input
              type="text"
              value={formData.lastName}
              onChange={(e) => handleInputChange('lastName', e.target.value)}
              onFocus={() => setFocusedField('lastName')}
              onBlur={() => setFocusedField(null)}
              className={cn(
                "w-full pl-12 pr-4 py-4 rounded-xl border-2 transition-all duration-300",
                darkMode
                  ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-400"
                  : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-500 focus:border-blue-500",
                errors.lastName && "border-red-500 focus:border-red-500",
                focusedField === 'lastName' && "shadow-lg"
              )}
              placeholder="Doe"
              whileFocus={{ scale: 1.02 }}
            />
          </div>
          <AnimatePresence>
            {errors.lastName && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="text-red-500 text-sm mt-1 flex items-center"
              >
                <AlertCircle className="w-4 h-4 mr-1" />
                {errors.lastName}
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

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
            placeholder="john.doe@example.com"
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
    </motion.div>
  );

  const renderStep2 = () => (
    <motion.div
      key="step2"
      variants={stepVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="space-y-6"
    >
      <div className="text-center mb-6">
        <h2 className={cn(
          "text-2xl font-bold mb-2",
          darkMode ? "text-white" : "text-gray-900"
        )}>
          Contact Details
        </h2>
        <p className={cn(
          "text-sm",
          darkMode ? "text-gray-400" : "text-gray-600"
        )}>
          How can we reach you?
        </p>
      </div>

      <motion.div
        variants={itemVariants}
        animate={focusedField === 'phone' ? { scale: 1.02 } : { scale: 1 }}
      >
        <label className={cn(
          "block text-sm font-medium mb-2",
          darkMode ? "text-gray-300" : "text-gray-700"
        )}>
          Phone Number
        </label>
        <div className="relative">
          <motion.div
            className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none"
            animate={focusedField === 'phone' ? { scale: 1.1 } : { scale: 1 }}
          >
            <Phone className={cn(
              "w-5 h-5",
              focusedField === 'phone'
                ? "text-blue-500"
                : darkMode ? "text-gray-400" : "text-gray-500"
            )} />
          </motion.div>
          <motion.input
            type="tel"
            value={formData.phone}
            onChange={(e) => handleInputChange('phone', e.target.value)}
            onFocus={() => setFocusedField('phone')}
            onBlur={() => setFocusedField(null)}
            className={cn(
              "w-full pl-12 pr-4 py-4 rounded-xl border-2 transition-all duration-300",
              darkMode
                ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-400"
                : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-500 focus:border-blue-500",
              errors.phone && "border-red-500 focus:border-red-500",
              focusedField === 'phone' && "shadow-lg"
            )}
            placeholder="+1 (555) 123-4567"
            whileFocus={{ scale: 1.02 }}
          />
        </div>
        <AnimatePresence>
          {errors.phone && (
            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-red-500 text-sm mt-1 flex items-center"
            >
              <AlertCircle className="w-4 h-4 mr-1" />
              {errors.phone}
            </motion.p>
          )}
        </AnimatePresence>
      </motion.div>

      <motion.div
        variants={itemVariants}
        animate={focusedField === 'dateOfBirth' ? { scale: 1.02 } : { scale: 1 }}
      >
        <label className={cn(
          "block text-sm font-medium mb-2",
          darkMode ? "text-gray-300" : "text-gray-700"
        )}>
          Date of Birth
        </label>
        <div className="relative">
          <motion.div
            className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none"
            animate={focusedField === 'dateOfBirth' ? { scale: 1.1 } : { scale: 1 }}
          >
            <Calendar className={cn(
              "w-5 h-5",
              focusedField === 'dateOfBirth'
                ? "text-blue-500"
                : darkMode ? "text-gray-400" : "text-gray-500"
            )} />
          </motion.div>
          <motion.input
            type="date"
            value={formData.dateOfBirth}
            onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
            onFocus={() => setFocusedField('dateOfBirth')}
            onBlur={() => setFocusedField(null)}
            className={cn(
              "w-full pl-12 pr-4 py-4 rounded-xl border-2 transition-all duration-300",
              darkMode
                ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-400"
                : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-500 focus:border-blue-500",
              errors.dateOfBirth && "border-red-500 focus:border-red-500",
              focusedField === 'dateOfBirth' && "shadow-lg"
            )}
            whileFocus={{ scale: 1.02 }}
          />
        </div>
        <AnimatePresence>
          {errors.dateOfBirth && (
            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-red-500 text-sm mt-1 flex items-center"
            >
              <AlertCircle className="w-4 h-4 mr-1" />
              {errors.dateOfBirth}
            </motion.p>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );

  const renderStep3 = () => (
    <motion.div
      key="step3"
      variants={stepVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="space-y-6"
    >
      <div className="text-center mb-6">
        <h2 className={cn(
          "text-2xl font-bold mb-2",
          darkMode ? "text-white" : "text-gray-900"
        )}>
          Security & Privacy
        </h2>
        <p className={cn(
          "text-sm",
          darkMode ? "text-gray-400" : "text-gray-600"
        )}>
          Let's secure your account
        </p>
      </div>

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
            placeholder="Create a strong password"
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

      <motion.div
        variants={itemVariants}
        animate={focusedField === 'confirmPassword' ? { scale: 1.02 } : { scale: 1 }}
      >
        <label className={cn(
          "block text-sm font-medium mb-2",
          darkMode ? "text-gray-300" : "text-gray-700"
        )}>
          Confirm Password
        </label>
        <div className="relative">
          <motion.div
            className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none"
            animate={focusedField === 'confirmPassword' ? { scale: 1.1 } : { scale: 1 }}
          >
            <Lock className={cn(
              "w-5 h-5",
              focusedField === 'confirmPassword'
                ? "text-blue-500"
                : darkMode ? "text-gray-400" : "text-gray-500"
            )} />
          </motion.div>
          <motion.input
            type={showConfirmPassword ? "text" : "password"}
            value={formData.confirmPassword}
            onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
            onFocus={() => setFocusedField('confirmPassword')}
            onBlur={() => setFocusedField(null)}
            className={cn(
              "w-full pl-12 pr-12 py-4 rounded-xl border-2 transition-all duration-300",
              darkMode
                ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-400"
                : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-500 focus:border-blue-500",
              errors.confirmPassword && "border-red-500 focus:border-red-500",
              focusedField === 'confirmPassword' && "shadow-lg"
            )}
            placeholder="Confirm your password"
            whileFocus={{ scale: 1.02 }}
          />
          <motion.button
            type="button"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            className="absolute inset-y-0 right-0 pr-4 flex items-center"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            {showConfirmPassword ? (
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
          {errors.confirmPassword && (
            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-red-500 text-sm mt-1 flex items-center"
            >
              <AlertCircle className="w-4 h-4 mr-1" />
              {errors.confirmPassword}
            </motion.p>
          )}
        </AnimatePresence>
      </motion.div>

      <motion.div
        variants={itemVariants}
        className="flex items-start space-x-3"
      >
        <motion.input
          type="checkbox"
          id="agreeToTerms"
          checked={formData.agreeToTerms}
          onChange={(e) => handleInputChange('agreeToTerms', e.target.checked)}
          className="mt-1 w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        />
        <div>
          <label
            htmlFor="agreeToTerms"
            className={cn(
              "text-sm cursor-pointer",
              darkMode ? "text-gray-300" : "text-gray-700"
            )}
          >
            I agree to the{' '}
            <span className="text-blue-500 hover:text-blue-600 font-medium">
              Terms of Service
            </span>{' '}
            and{' '}
            <span className="text-blue-500 hover:text-blue-600 font-medium">
              Privacy Policy
            </span>
          </label>
          <AnimatePresence>
            {errors.agreeToTerms && (
              <motion.p
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="text-red-500 text-sm mt-1 flex items-center"
              >
                <AlertCircle className="w-4 h-4 mr-1" />
                {errors.agreeToTerms}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Medical Background Elements */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          className="absolute top-10 left-10"
          animate={{
            rotate: [0, 360],
            scale: [1, 1.2, 1]
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "linear"
          }}
        >
          <Heart className={`w-16 h-16 ${darkMode ? 'text-red-400' : 'text-red-500'} opacity-5`} />
        </motion.div>

        <motion.div
          className="absolute bottom-10 right-10"
          animate={{
            y: [0, -30, 0],
            rotate: [0, -10, 0]
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <Stethoscope className={`w-14 h-14 ${darkMode ? 'text-green-400' : 'text-green-500'} opacity-5`} />
        </motion.div>

        <motion.div
          className="absolute top-1/3 right-20"
          animate={{
            scale: [1, 1.3, 1],
            rotate: [0, 180, 360]
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <Shield className={`w-12 h-12 ${darkMode ? 'text-blue-400' : 'text-blue-500'} opacity-5`} />
        </motion.div>
      </div>

      <motion.div
        className="w-full max-w-lg relative z-10"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Header */}
        <motion.div
          className="text-center mb-6"
          variants={itemVariants}
        >
          <motion.div
            className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-green-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-2xl"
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
            <UserPlus className="w-8 h-8 text-white" />
          </motion.div>
          <h1 className={cn(
            "text-3xl font-bold mb-2",
            darkMode ? "text-white" : "text-gray-900"
          )}>
            Join Our Community
          </h1>
          <p className={cn(
            "text-lg",
            darkMode ? "text-gray-300" : "text-gray-600"
          )}>
            Create your medical assistant account
          </p>
        </motion.div>

        {/* Step Indicator */}
        {renderStepIndicator()}

        {/* Form Container */}
        <motion.div
          className={cn(
            "backdrop-blur-lg rounded-3xl p-8 shadow-2xl border min-h-[400px] flex flex-col",
            darkMode
              ? "bg-gray-800/95 border-gray-600/70 dark-border-highlight"
              : "bg-white/90 border-white/50"
          )}
          variants={itemVariants}
          whileHover={{ scale: 1.01 }}
          transition={{ type: "spring", stiffness: 300 }}
        >
          <AnimatePresence mode="wait">
            {currentStep === 1 && renderStep1()}
            {currentStep === 2 && renderStep2()}
            {currentStep === 3 && renderStep3()}
          </AnimatePresence>

          {/* Navigation Buttons */}
          <motion.div
            className="flex space-x-4 mt-auto pt-6"
            variants={itemVariants}
          >
            {currentStep > 1 && (
              <motion.button
                onClick={handlePrev}
                className={cn(
                  "flex-1 py-3 px-6 rounded-xl font-semibold transition-all duration-300",
                  darkMode
                    ? "bg-gray-700 text-gray-300 hover:bg-gray-600"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                )}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Previous
              </motion.button>
            )}

            {currentStep < 3 ? (
              <motion.button
                onClick={handleNext}
                className="flex-1 bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 px-6 rounded-xl font-semibold hover:from-blue-600 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Next
              </motion.button>
            ) : (
              <motion.button
                onClick={handleSubmit}
                disabled={isLoading}
                className={cn(
                  "flex-1 py-3 px-6 rounded-xl font-semibold text-white transition-all duration-300 flex items-center justify-center space-x-2",
                  "bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700",
                  "shadow-lg hover:shadow-xl transform hover:scale-105",
                  isLoading && "opacity-75 cursor-not-allowed"
                )}
                whileHover={!isLoading ? { scale: 1.02 } : {}}
                whileTap={!isLoading ? { scale: 0.98 } : {}}
              >
                {isLoading ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                  />
                ) : (
                  <>
                    <span>Create Account</span>
                    <CheckCircle className="w-5 h-5" />
                  </>
                )}
              </motion.button>
            )}
          </motion.div>

          {/* General Error */}
          <AnimatePresence>
            {errors.general && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="mt-4 bg-red-50 border border-red-200 rounded-lg p-3"
              >
                <p className="text-red-600 text-sm flex items-center">
                  <AlertCircle className="w-4 h-4 mr-2" />
                  {errors.general}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Sign In Link */}
        <motion.div
          className="mt-6 text-center"
          variants={itemVariants}
        >
          <p className={cn(
            "text-sm",
            darkMode ? "text-gray-400" : "text-gray-600"
          )}>
            Already have an account?{' '}
            <motion.button
              onClick={onSwitchToLogin}
              className="text-blue-500 hover:text-blue-600 font-semibold transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Sign in here
            </motion.button>
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default SignUp;