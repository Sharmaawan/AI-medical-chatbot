import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  Clock,
  Video,
  MapPin,
  CreditCard,
  CheckCircle,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  User,
  Phone,
  Mail
} from 'lucide-react';
import { cn } from '../utils/cn';

const AppointmentScheduler = ({ doctor, onAppointmentBooked, onBack, darkMode }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [consultationType, setConsultationType] = useState('online');
  const [patientInfo, setPatientInfo] = useState({
    name: '',
    email: '',
    phone: '',
    notes: ''
  });
  const [isBooking, setIsBooking] = useState(false);
  const [bookingComplete, setBookingComplete] = useState(false);

  // Generate next 7 days
  const getAvailableDates = () => {
    const dates = [];
    const today = new Date();

    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      dates.push(date);
    }

    return dates;
  };

  // Mock available time slots
  const getAvailableTimes = (date) => {
    const times = [];
    const startHour = 9; // 9 AM
    const endHour = 17; // 5 PM

    for (let hour = startHour; hour < endHour; hour++) {
      for (let minute of [0, 30]) {
        const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        times.push(timeString);
      }
    }

    return times;
  };

  const availableDates = getAvailableDates();
  const availableTimes = selectedDate ? getAvailableTimes(selectedDate) : [];

  const handlePatientInfoChange = (field, value) => {
    setPatientInfo(prev => ({ ...prev, [field]: value }));
  };

  const handleBooking = async () => {
    setIsBooking(true);

    try {
      // First, create the appointment data
      const appointmentData = {
        id: `APT${Date.now()}`,
        doctor: doctor,
        date: selectedDate,
        time: selectedTime,
        type: consultationType,
        patient: patientInfo,
        status: 'confirmed',
        createdAt: new Date()
      };

      // Send automatic notifications
      if (patientInfo.email || patientInfo.phone) {
        try {
          const notificationResponse = await fetch('http://127.0.0.1:8000/send-appointment-notifications', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              appointment_id: appointmentData.id,
              patient_name: patientInfo.name,
              patient_email: patientInfo.email,
              patient_phone: patientInfo.phone,
              doctor_name: doctor.name,
              appointment_date: selectedDate.toLocaleDateString(),
              appointment_time: selectedTime
            }),
          });

          if (notificationResponse.ok) {
            const notificationResult = await notificationResponse.json();
            console.log('Notifications sent:', notificationResult);
          } else {
            console.error('Failed to send notifications');
          }
        } catch (notificationError) {
          console.error('Error sending notifications:', notificationError);
          // Continue with booking even if notifications fail
        }
      }

      // Simulate booking process delay
      setTimeout(() => {
        setBookingComplete(true);
        setIsBooking(false);

        if (onAppointmentBooked) {
          onAppointmentBooked(appointmentData);
        }
      }, 2000);

    } catch (error) {
      console.error('Booking error:', error);
      setIsBooking(false);
      // Handle error (could add error state)
    }
  };

  const canProceedToNext = () => {
    switch (currentStep) {
      case 1: return selectedDate && selectedTime;
      case 2: return consultationType;
      case 3: return patientInfo.name && patientInfo.email && patientInfo.phone;
      default: return false;
    }
  };

  const renderStep1 = () => (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      className="space-y-6"
    >
      <div className="text-center">
        <h3 className={cn(
          "text-xl font-bold mb-2",
          darkMode ? "text-white" : "text-gray-900"
        )}>
          Select Date & Time
        </h3>
        <p className={cn(
          "text-sm",
          darkMode ? "text-gray-400" : "text-gray-600"
        )}>
          Choose your preferred appointment slot
        </p>
      </div>

      {/* Date Selection */}
      <div>
        <h4 className={cn(
          "font-semibold mb-3",
          darkMode ? "text-white" : "text-gray-900"
        )}>
          Select Date
        </h4>
        <div className="grid grid-cols-7 gap-2">
          {availableDates.map((date, index) => (
            <motion.button
              key={index}
              onClick={() => setSelectedDate(date)}
              className={cn(
                "p-3 rounded-lg text-center transition-all duration-300",
                selectedDate?.toDateString() === date.toDateString()
                  ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg"
                  : darkMode
                    ? "bg-gray-700 text-gray-300 hover:bg-gray-600"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              )}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <div className="text-sm font-medium">
                {date.toLocaleDateString('en-US', { weekday: 'short' })}
              </div>
              <div className="text-lg font-bold">
                {date.getDate()}
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Time Selection */}
      {selectedDate && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h4 className={cn(
            "font-semibold mb-3",
            darkMode ? "text-white" : "text-gray-900"
          )}>
            Select Time
          </h4>
          <div className="grid grid-cols-4 gap-2 max-h-48 overflow-y-auto">
            {availableTimes.map((time, index) => (
              <motion.button
                key={index}
                onClick={() => setSelectedTime(time)}
                className={cn(
                  "p-2 rounded-lg text-center text-sm transition-all duration-300",
                  selectedTime === time
                    ? "bg-gradient-to-r from-green-500 to-blue-600 text-white shadow-lg"
                    : darkMode
                      ? "bg-gray-700 text-gray-300 hover:bg-gray-600"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                )}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {time}
              </motion.button>
            ))}
          </div>
        </motion.div>
      )}

      {/* Selected Slot Display */}
      {selectedDate && selectedTime && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className={cn(
            "p-4 rounded-xl border",
            darkMode
              ? "bg-green-900/20 border-green-600"
              : "bg-green-50 border-green-200"
          )}
        >
          <div className="flex items-center space-x-3">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <div>
              <p className={cn(
                "font-medium",
                darkMode ? "text-white" : "text-gray-900"
              )}>
                Selected: {selectedDate.toLocaleDateString()} at {selectedTime}
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );

  const renderStep2 = () => (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      className="space-y-6"
    >
      <div className="text-center">
        <h3 className={cn(
          "text-xl font-bold mb-2",
          darkMode ? "text-white" : "text-gray-900"
        )}>
          Consultation Type
        </h3>
        <p className={cn(
          "text-sm",
          darkMode ? "text-gray-400" : "text-gray-600"
        )}>
          Choose how you'd like to consult with {doctor.name}
        </p>
      </div>

      <div className="space-y-3">
        {doctor.consultationTypes.map((type) => (
          <motion.div
            key={type}
            onClick={() => setConsultationType(type)}
            className={cn(
              "p-4 rounded-xl border-2 cursor-pointer transition-all duration-300",
              consultationType === type
                ? darkMode
                  ? "bg-blue-900/50 border-blue-500 shadow-lg"
                  : "bg-blue-50 border-blue-500 shadow-lg"
                : darkMode
                  ? "bg-gray-800/50 border-gray-600 hover:border-gray-500"
                  : "bg-white border-gray-200 hover:border-gray-300"
            )}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="flex items-center space-x-4">
              <motion.div
                className={cn(
                  "w-12 h-12 rounded-lg flex items-center justify-center",
                  consultationType === type
                    ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white"
                    : darkMode
                      ? "bg-gray-700 text-gray-300"
                      : "bg-gray-100 text-gray-600"
                )}
                animate={consultationType === type ? { rotate: [0, 5, 0] } : {}}
              >
                {type === 'online' && <Video className="w-6 h-6" />}
                {type === 'in-person' && <MapPin className="w-6 h-6" />}
                {type === 'emergency' && <AlertCircle className="w-6 h-6" />}
              </motion.div>

              <div className="flex-1">
                <h4 className={cn(
                  "font-semibold text-lg",
                  darkMode ? "text-white" : "text-gray-900"
                )}>
                  {type === 'online' && 'Video Consultation'}
                  {type === 'in-person' && 'In-Person Visit'}
                  {type === 'emergency' && 'Emergency Care'}
                </h4>
                <p className={cn(
                  "text-sm",
                  darkMode ? "text-gray-400" : "text-gray-600"
                )}>
                  {type === 'online' && 'Secure video call from anywhere'}
                  {type === 'in-person' && `Visit ${doctor.location}`}
                  {type === 'emergency' && 'Immediate medical attention required'}
                </p>
              </div>

              {consultationType === type && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center"
                >
                  <CheckCircle className="w-4 h-4 text-white" />
                </motion.div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );

  const renderStep3 = () => (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      className="space-y-6"
    >
      <div className="text-center">
        <h3 className={cn(
          "text-xl font-bold mb-2",
          darkMode ? "text-white" : "text-gray-900"
        )}>
          Patient Information
        </h3>
        <p className={cn(
          "text-sm",
          darkMode ? "text-gray-400" : "text-gray-600"
        )}>
          Please provide your contact details
        </p>
      </div>

      <div className="space-y-4">
        {/* Name */}
        <div>
          <label className={cn(
            "block text-sm font-medium mb-2",
            darkMode ? "text-gray-300" : "text-gray-700"
          )}>
            Full Name
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <User className={cn(
                "w-5 h-5",
                darkMode ? "text-gray-400" : "text-gray-500"
              )} />
            </div>
            <input
              type="text"
              value={patientInfo.name}
              onChange={(e) => handlePatientInfoChange('name', e.target.value)}
              className={cn(
                "w-full pl-12 pr-4 py-3 rounded-xl border-2 transition-all duration-300",
                darkMode
                  ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-400"
                  : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-500 focus:border-blue-500"
              )}
              placeholder="Enter your full name"
            />
          </div>
        </div>

        {/* Email */}
        <div>
          <label className={cn(
            "block text-sm font-medium mb-2",
            darkMode ? "text-gray-300" : "text-gray-700"
          )}>
            Email Address
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Mail className={cn(
                "w-5 h-5",
                darkMode ? "text-gray-400" : "text-gray-500"
              )} />
            </div>
            <input
              type="email"
              value={patientInfo.email}
              onChange={(e) => handlePatientInfoChange('email', e.target.value)}
              className={cn(
                "w-full pl-12 pr-4 py-3 rounded-xl border-2 transition-all duration-300",
                darkMode
                  ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-400"
                  : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-500 focus:border-blue-500"
              )}
              placeholder="Enter your email"
            />
          </div>
        </div>

        {/* Phone */}
        <div>
          <label className={cn(
            "block text-sm font-medium mb-2",
            darkMode ? "text-gray-300" : "text-gray-700"
          )}>
            Phone Number
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Phone className={cn(
                "w-5 h-5",
                darkMode ? "text-gray-400" : "text-gray-500"
              )} />
            </div>
            <input
              type="tel"
              value={patientInfo.phone}
              onChange={(e) => handlePatientInfoChange('phone', e.target.value)}
              className={cn(
                "w-full pl-12 pr-4 py-3 rounded-xl border-2 transition-all duration-300",
                darkMode
                  ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-400"
                  : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-500 focus:border-blue-500"
              )}
              placeholder="Enter your phone number"
            />
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className={cn(
            "block text-sm font-medium mb-2",
            darkMode ? "text-gray-300" : "text-gray-700"
          )}>
            Additional Notes (Optional)
          </label>
          <textarea
            value={patientInfo.notes}
            onChange={(e) => handlePatientInfoChange('notes', e.target.value)}
            rows={3}
            className={cn(
              "w-full px-4 py-3 rounded-xl border-2 transition-all duration-300",
              darkMode
                ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-400"
                : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-500 focus:border-blue-500"
            )}
            placeholder="Any specific concerns or symptoms you'd like to mention..."
          />
        </div>
      </div>
    </motion.div>
  );

  const renderBookingConfirmation = () => (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="text-center space-y-6"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
        className="w-20 h-20 bg-gradient-to-r from-green-500 to-blue-600 rounded-full flex items-center justify-center mx-auto"
      >
        <CheckCircle className="w-10 h-10 text-white" />
      </motion.div>

      <div>
        <h3 className={cn(
          "text-2xl font-bold mb-2",
          darkMode ? "text-white" : "text-gray-900"
        )}>
          Appointment Booked!
        </h3>
        <p className={cn(
          "text-lg",
          darkMode ? "text-gray-300" : "text-gray-600"
        )}>
          Your appointment has been successfully scheduled
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className={cn(
          "p-6 rounded-xl border",
          darkMode ? "bg-gray-800/50 border-gray-600" : "bg-gray-50 border-gray-200"
        )}
      >
        <div className="space-y-3 text-left">
          <div className="flex justify-between">
            <span className={darkMode ? "text-gray-400" : "text-gray-600"}>Doctor:</span>
            <span className={darkMode ? "text-white" : "text-gray-900"}>{doctor.name}</span>
          </div>
          <div className="flex justify-between">
            <span className={darkMode ? "text-gray-400" : "text-gray-600"}>Date:</span>
            <span className={darkMode ? "text-white" : "text-gray-900"}>
              {selectedDate?.toLocaleDateString()}
            </span>
          </div>
          <div className="flex justify-between">
            <span className={darkMode ? "text-gray-400" : "text-gray-600"}>Time:</span>
            <span className={darkMode ? "text-white" : "text-gray-900"}>{selectedTime}</span>
          </div>
          <div className="flex justify-between">
            <span className={darkMode ? "text-gray-400" : "text-gray-600"}>Type:</span>
            <span className={darkMode ? "text-white" : "text-gray-900"}>
              {consultationType === 'online' ? 'Video Call' : 'In-Person'}
            </span>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="space-y-3"
      >
        <p className={cn(
          "text-sm",
          darkMode ? "text-gray-400" : "text-gray-600"
        )}>
          You will receive a confirmation email and SMS with all the details.
        </p>
        <motion.button
          onClick={() => window.location.reload()}
          className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-semibold hover:from-blue-600 hover:to-purple-700 transition-all duration-300"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          Return to Dashboard
        </motion.button>
      </motion.div>
    </motion.div>
  );

  if (bookingComplete) {
    return renderBookingConfirmation();
  }

  return (
    <div className="space-y-6">
      {/* Header with Back Button */}
      <div className="flex items-center space-x-4">
        <motion.button
          onClick={onBack}
          className={cn(
            "p-2 rounded-lg transition-all duration-300",
            darkMode ? "hover:bg-gray-700" : "hover:bg-gray-100"
          )}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          <ChevronLeft className={cn(
            "w-5 h-5",
            darkMode ? "text-gray-400" : "text-gray-600"
          )} />
        </motion.button>
        <div>
          <h2 className={cn(
            "text-xl font-bold",
            darkMode ? "text-white" : "text-gray-900"
          )}>
            Book Appointment
          </h2>
          <p className={cn(
            "text-sm",
            darkMode ? "text-gray-400" : "text-gray-600"
          )}>
            with {doctor.name}
          </p>
        </div>
      </div>

      {/* Step Indicator */}
      <div className="flex items-center justify-center space-x-4 mb-8">
        {[1, 2, 3].map((step) => (
          <div key={step} className="flex items-center">
            <motion.div
              className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300",
                currentStep >= step
                  ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white"
                  : darkMode
                    ? "bg-gray-700 text-gray-400"
                    : "bg-gray-200 text-gray-600"
              )}
              animate={currentStep === step ? { scale: [1, 1.1, 1] } : {}}
            >
              {step}
            </motion.div>
            {step < 3 && (
              <motion.div
                className={cn(
                  "w-8 h-1 mx-2 transition-colors duration-300",
                  currentStep > step
                    ? "bg-gradient-to-r from-blue-500 to-purple-600"
                    : darkMode ? "bg-gray-600" : "bg-gray-300"
                )}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: currentStep > step ? 1 : 0 }}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step Content */}
      <div className="min-h-[400px]">
        <AnimatePresence mode="wait">
          {currentStep === 1 && renderStep1()}
          {currentStep === 2 && renderStep2()}
          {currentStep === 3 && renderStep3()}
        </AnimatePresence>
      </div>

      {/* Navigation Buttons */}
      {!bookingComplete && (
        <div className="flex space-x-4">
          {currentStep > 1 && (
            <motion.button
              onClick={() => setCurrentStep(prev => prev - 1)}
              className={cn(
                "flex-1 py-3 px-6 rounded-xl font-semibold transition-all duration-300 flex items-center justify-center space-x-2",
                darkMode
                  ? "bg-gray-700 text-gray-300 hover:bg-gray-600"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              )}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back</span>
            </motion.button>
          )}

          {currentStep < 3 ? (
            <motion.button
              onClick={() => setCurrentStep(prev => prev + 1)}
              disabled={!canProceedToNext()}
              className={cn(
                "flex-1 py-3 px-6 rounded-xl font-semibold text-white transition-all duration-300 flex items-center justify-center space-x-2",
                canProceedToNext()
                  ? "bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
                  : "bg-gray-400 cursor-not-allowed"
              )}
              whileHover={canProceedToNext() ? { scale: 1.02 } : {}}
              whileTap={canProceedToNext() ? { scale: 0.98 } : {}}
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </motion.button>
          ) : (
            <motion.button
              onClick={handleBooking}
              disabled={isBooking || !canProceedToNext()}
              className={cn(
                "flex-1 py-3 px-6 rounded-xl font-semibold text-white transition-all duration-300 flex items-center justify-center space-x-2",
                canProceedToNext() && !isBooking
                  ? "bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700"
                  : "bg-gray-400 cursor-not-allowed"
              )}
              whileHover={canProceedToNext() && !isBooking ? { scale: 1.02 } : {}}
              whileTap={canProceedToNext() && !isBooking ? { scale: 0.98 } : {}}
            >
              {isBooking ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                />
              ) : (
                <>
                  <Calendar className="w-4 h-4" />
                  <span>Book Appointment</span>
                </>
              )}
            </motion.button>
          )}
        </div>
      )}
    </div>
  );
};

export default AppointmentScheduler;