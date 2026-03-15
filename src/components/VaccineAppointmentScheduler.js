import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  Clock,
  Syringe,
  User,
  Users,
  Baby,
  Heart,
  CheckCircle,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Phone,
  Mail,
  MapPin,
  FileText
} from 'lucide-react';
import { cn } from '../utils/cn';

const VaccineAppointmentScheduler = ({ onAppointmentBooked, onBack, darkMode }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [isBooking, setIsBooking] = useState(false);
  const [bookingComplete, setBookingComplete] = useState(false);
  const [error, setError] = useState(null);

  // WebSocket state
  const [wsConnection, setWsConnection] = useState(null);
  const [wsConnected, setWsConnected] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [reconnectAttempts, setReconnectAttempts] = useState(0);
  const maxReconnectAttempts = 5;
  const reconnectDelay = 3000; // 3 seconds

  // Child details state
  const [childInfo, setChildInfo] = useState({
    name: '',
    dateOfBirth: '',
    gender: '',
    medicalHistory: '',
    allergies: ''
  });

  // Parent/guardian details state
  const [parentInfo, setParentInfo] = useState({
    name: '',
    email: '',
    phone: '',
    relationship: '',
    address: ''
  });

  // Vaccine selection state
  const [selectedVaccine, setSelectedVaccine] = useState(null);

  // Available vaccines
  const availableVaccines = [
    {
      id: 'dtap',
      name: 'DTaP',
      description: 'Diphtheria, Tetanus, Pertussis',
      ageRange: '2 months - 6 years',
      schedule: 'Multiple doses'
    },
    {
      id: 'hib',
      name: 'Hib',
      description: 'Haemophilus influenzae type b',
      ageRange: '2 months - 5 years',
      schedule: 'Multiple doses'
    },
    {
      id: 'ipv',
      name: 'IPV',
      description: 'Inactivated Poliovirus',
      ageRange: '2 months - 18 years',
      schedule: 'Multiple doses'
    },
    {
      id: 'mmr',
      name: 'MMR',
      description: 'Measles, Mumps, Rubella',
      ageRange: '12 months - 18 years',
      schedule: '2 doses'
    },
    {
      id: 'varicella',
      name: 'Varicella',
      description: 'Chickenpox',
      ageRange: '12 months - 18 years',
      schedule: '2 doses'
    },
    {
      id: 'hepb',
      name: 'Hepatitis B',
      description: 'Hepatitis B',
      ageRange: 'Birth - 18 years',
      schedule: 'Multiple doses'
    }
  ];

  // Generate next 14 days
  const getAvailableDates = () => {
    const dates = [];
    const today = new Date();

    for (let i = 0; i < 14; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      dates.push(date);
    }

    return dates;
  };

  // Mock available time slots
  const getAvailableTimes = (date) => {
    const times = [];
    const startHour = 8; // 8 AM
    const endHour = 16; // 4 PM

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

  // WebSocket connection management
  const connectWebSocket = () => {
    if (wsConnection && wsConnection.readyState === WebSocket.OPEN) {
      return; // Already connected
    }

    try {
      // Build WebSocket URL with filters
      const wsUrl = `ws://127.0.0.1:8000/ws/appointments`;
      const params = new URLSearchParams();

      // Add filters based on current context
      if (parentInfo.email) {
        params.append('parent_id', parentInfo.email); // Using email as parent identifier
      }
      if (childInfo.name) {
        params.append('child_id', childInfo.name); // Using name as child identifier for demo
      }
      if (selectedVaccine) {
        params.append('vaccine_type', selectedVaccine.id);
      }

      const fullWsUrl = `${wsUrl}?${params.toString()}`;

      const ws = new WebSocket(fullWsUrl);

      ws.onopen = () => {
        console.log('WebSocket connected for appointment updates');
        setWsConnected(true);
        setReconnectAttempts(0);
        setError(null);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          if (data.type === 'appointment_update') {
            handleAppointmentUpdate(data.data);
          } else if (data.type === 'error') {
            console.error('WebSocket error:', data.message);
            setError(`WebSocket error: ${data.message}`);
          }
        } catch (err) {
          console.error('Error parsing WebSocket message:', err);
        }
      };

      ws.onclose = (event) => {
        console.log('WebSocket disconnected:', event.code, event.reason);
        setWsConnected(false);
        setWsConnection(null);

        // Attempt reconnection if not a normal closure
        if (event.code !== 1000 && reconnectAttempts < maxReconnectAttempts) {
          setTimeout(() => {
            setReconnectAttempts(prev => prev + 1);
            connectWebSocket();
          }, reconnectDelay * Math.pow(2, reconnectAttempts)); // Exponential backoff
        }
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        setError('WebSocket connection error');
      };

      setWsConnection(ws);
    } catch (err) {
      console.error('Failed to create WebSocket connection:', err);
      setError('Failed to connect to real-time updates');
    }
  };

  const disconnectWebSocket = () => {
    if (wsConnection) {
      wsConnection.close(1000, 'Component unmounting');
      setWsConnection(null);
      setWsConnected(false);
    }
  };

  const handleAppointmentUpdate = (appointmentData) => {
    console.log('Received appointment update:', appointmentData);
    setLastUpdate(appointmentData);

    // Check if this update is relevant to the current user/session
    const isRelevant = checkAppointmentRelevance(appointmentData);

    if (isRelevant) {
      // Show update notification
      showUpdateNotification(appointmentData);

      // Refresh appointment data if needed
      refreshAppointmentData();
    }
  };

  const checkAppointmentRelevance = (appointmentData) => {
    // Check if the update is relevant based on current context
    if (parentInfo.email && appointmentData.parent_id === parentInfo.email) {
      return true;
    }

    if (childInfo.name && appointmentData.child_id === childInfo.name) {
      return true;
    }

    if (selectedVaccine && appointmentData.vaccine_type === selectedVaccine.id) {
      return true;
    }

    // If no specific filters, show all updates
    return true;
  };

  const showUpdateNotification = (appointmentData) => {
    // Create a temporary notification
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg transition-all duration-300 ${
      darkMode ? 'bg-gray-800 text-white border border-gray-600' : 'bg-white text-gray-900 border border-gray-200'
    }`;

    let message = '';
    let icon = '';

    switch (appointmentData.action) {
      case 'created':
        message = `New appointment created for ${appointmentData.vaccine_type}`;
        icon = '🆕';
        break;
      case 'updated':
        message = `Appointment updated: ${appointmentData.vaccine_type}`;
        icon = '📝';
        break;
      case 'cancelled':
        message = `Appointment cancelled: ${appointmentData.vaccine_type}`;
        icon = '❌';
        break;
      default:
        message = 'Appointment data updated';
        icon = 'ℹ️';
    }

    notification.innerHTML = `
      <div class="flex items-center space-x-3">
        <span class="text-2xl">${icon}</span>
        <div>
          <p class="font-semibold">${message}</p>
          <p class="text-sm opacity-75">${new Date(appointmentData.updated_at).toLocaleString()}</p>
        </div>
        <button onclick="this.parentElement.parentElement.remove()" class="ml-4 text-gray-500 hover:text-gray-700">
          ✕
        </button>
      </div>
    `;

    document.body.appendChild(notification);

    // Auto-remove after 5 seconds
    setTimeout(() => {
      if (notification.parentElement) {
        notification.remove();
      }
    }, 5000);
  };

  const refreshAppointmentData = () => {
    // Refresh available dates and times if needed
    // This could trigger a re-fetch of appointment data
    console.log('Refreshing appointment data...');

    // If we're on the date/time selection step, we might want to refresh availability
    if (currentStep === 4) {
      // Could add logic here to refresh available slots
    }
  };

  // Connect to WebSocket when component mounts
  React.useEffect(() => {
    connectWebSocket();

    return () => {
      disconnectWebSocket();
    };
  }, []);

  // Reconnect when filters change
  React.useEffect(() => {
    if (wsConnection && wsConnected) {
      // Update filters by sending a message
      const filters = {};
      if (parentInfo.email) filters.parent_id = parentInfo.email;
      if (childInfo.name) filters.child_id = childInfo.name;
      if (selectedVaccine) filters.vaccine_type = selectedVaccine.id;

      try {
        wsConnection.send(JSON.stringify({
          type: 'update_filters',
          filters: filters
        }));
      } catch (err) {
        console.error('Failed to update WebSocket filters:', err);
      }
    }
  }, [parentInfo.email, childInfo.name, selectedVaccine]);

  const handleChildInfoChange = (field, value) => {
    setChildInfo(prev => ({ ...prev, [field]: value }));
  };

  const handleParentInfoChange = (field, value) => {
    setParentInfo(prev => ({ ...prev, [field]: value }));
  };

  const handleBooking = async () => {
    setIsBooking(true);
    setError(null);

    try {
      // First, create parent
      const parentPayload = {
        name: parentInfo.name,
        email: parentInfo.email,
        phone: parentInfo.phone,
        address: parentInfo.address
      };

      console.log('Creating parent with payload:', parentPayload);

      const parentResponse = await fetch('http://127.0.0.1:8000/parents', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(parentPayload),
      });

      if (!parentResponse.ok) {
        const errorText = await parentResponse.text();
        console.error('Parent creation failed:', errorText);
        throw new Error(`Failed to save parent information: ${errorText}`);
      }

      const parentData = await parentResponse.json();
      console.log('Parent created successfully:', parentData);

      // Create child record
      const childPayload = {
        parent_id: parentData.id,
        name: childInfo.name,
        date_of_birth: childInfo.dateOfBirth,
        gender: childInfo.gender,
        medical_history: {
          allergies: childInfo.allergies,
          medicalHistory: childInfo.medicalHistory
        }
      };

      console.log('Creating child with payload:', childPayload);

      const childResponse = await fetch('http://127.0.0.1:8000/children', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(childPayload),
      });

      if (!childResponse.ok) {
        const errorText = await childResponse.text();
        console.error('Child creation failed:', errorText);
        throw new Error(`Failed to save child information: ${errorText}`);
      }

      const childData = await childResponse.json();
      console.log('Child created successfully:', childData);

      // Create appointment
      const appointmentPayload = {
        child_id: childData.id,
        vaccine_type: selectedVaccine.id,
        appointment_date: selectedDate.toISOString(),
        notes: `Vaccine appointment for ${childInfo.name} - ${selectedVaccine.name}`
      };

      console.log('Creating appointment with payload:', appointmentPayload);

      const appointmentResponse = await fetch('http://127.0.0.1:8000/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(appointmentPayload),
      });

      if (!appointmentResponse.ok) {
        const errorText = await appointmentResponse.text();
        console.error('Appointment creation failed:', errorText);
        throw new Error(`Failed to book appointment: ${errorText}`);
      }

      const appointmentData = await appointmentResponse.json();
      console.log('Appointment created successfully:', appointmentData);

      // Send notifications
      try {
        const notificationPayload = {
          appointment_id: appointmentData.id,
          patient_name: parentInfo.name,
          patient_email: parentInfo.email,
          patient_phone: parentInfo.phone,
          doctor_name: "Vaccine Clinic",
          appointment_date: selectedDate.toLocaleDateString(),
          appointment_time: selectedTime
        };

        console.log('Sending notifications with payload:', notificationPayload);

        const notificationResponse = await fetch('http://127.0.0.1:8000/send-appointment-notifications', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(notificationPayload),
        });

        if (!notificationResponse.ok) {
          console.warn('Notification sending failed, but continuing...');
        } else {
          console.log('Notifications sent successfully');
        }
      } catch (notificationError) {
        console.error('Notification error:', notificationError);
        // Continue even if notifications fail
      }

      setTimeout(() => {
        setBookingComplete(true);
        setIsBooking(false);

        if (onAppointmentBooked) {
          onAppointmentBooked(appointmentData);
        }
      }, 2000);

    } catch (error) {
      console.error('Booking error:', error);
      setError(error.message);
      setIsBooking(false);
    }
  };

  const canProceedToNext = () => {
    switch (currentStep) {
      case 1: return childInfo.name && childInfo.dateOfBirth && childInfo.gender;
      case 2: return parentInfo.name && parentInfo.email && parentInfo.phone && parentInfo.relationship;
      case 3: return selectedVaccine;
      case 4: return selectedDate && selectedTime;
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
          Child Information
        </h3>
        <p className={cn(
          "text-sm",
          darkMode ? "text-gray-400" : "text-gray-600"
        )}>
          Please provide details about the child
        </p>
      </div>

      <div className="space-y-4">
        {/* Child Name */}
        <div>
          <label className={cn(
            "block text-sm font-medium mb-2",
            darkMode ? "text-gray-300" : "text-gray-700"
          )}>
            Child's Full Name
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Baby className={cn(
                "w-5 h-5",
                darkMode ? "text-gray-400" : "text-gray-500"
              )} />
            </div>
            <input
              type="text"
              value={childInfo.name}
              onChange={(e) => handleChildInfoChange('name', e.target.value)}
              className={cn(
                "w-full pl-12 pr-4 py-3 rounded-xl border-2 transition-all duration-300",
                darkMode
                  ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-400"
                  : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-500 focus:border-blue-500"
              )}
              placeholder="Enter child's full name"
            />
          </div>
        </div>

        {/* Date of Birth */}
        <div>
          <label className={cn(
            "block text-sm font-medium mb-2",
            darkMode ? "text-gray-300" : "text-gray-700"
          )}>
            Date of Birth
          </label>
          <input
            type="date"
            value={childInfo.dateOfBirth}
            onChange={(e) => handleChildInfoChange('dateOfBirth', e.target.value)}
            max={new Date().toISOString().split('T')[0]}
            className={cn(
              "w-full px-4 py-3 rounded-xl border-2 transition-all duration-300",
              darkMode
                ? "bg-gray-700 border-gray-600 text-white focus:border-blue-400"
                : "bg-gray-50 border-gray-200 text-gray-900 focus:border-blue-500"
            )}
          />
        </div>

        {/* Gender */}
        <div>
          <label className={cn(
            "block text-sm font-medium mb-2",
            darkMode ? "text-gray-300" : "text-gray-700"
          )}>
            Gender
          </label>
          <div className="grid grid-cols-3 gap-3">
            {['Male', 'Female', 'Other'].map((gender) => (
              <motion.button
                key={gender}
                onClick={() => handleChildInfoChange('gender', gender)}
                className={cn(
                  "p-3 rounded-xl border-2 transition-all duration-300",
                  childInfo.gender === gender
                    ? darkMode
                      ? "bg-blue-900/50 border-blue-500 text-white"
                      : "bg-blue-50 border-blue-500 text-blue-700"
                    : darkMode
                      ? "bg-gray-700 border-gray-600 text-gray-300 hover:border-gray-500"
                      : "bg-gray-50 border-gray-200 text-gray-700 hover:border-gray-300"
                )}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {gender}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Medical History */}
        <div>
          <label className={cn(
            "block text-sm font-medium mb-2",
            darkMode ? "text-gray-300" : "text-gray-700"
          )}>
            Medical History (Optional)
          </label>
          <textarea
            value={childInfo.medicalHistory}
            onChange={(e) => handleChildInfoChange('medicalHistory', e.target.value)}
            rows={3}
            className={cn(
              "w-full px-4 py-3 rounded-xl border-2 transition-all duration-300",
              darkMode
                ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-400"
                : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-500 focus:border-blue-500"
            )}
            placeholder="Any previous illnesses, surgeries, or medical conditions..."
          />
        </div>

        {/* Allergies */}
        <div>
          <label className={cn(
            "block text-sm font-medium mb-2",
            darkMode ? "text-gray-300" : "text-gray-700"
          )}>
            Allergies (Optional)
          </label>
          <input
            type="text"
            value={childInfo.allergies}
            onChange={(e) => handleChildInfoChange('allergies', e.target.value)}
            className={cn(
              "w-full px-4 py-3 rounded-xl border-2 transition-all duration-300",
              darkMode
                ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-400"
                : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-500 focus:border-blue-500"
            )}
            placeholder="Any known allergies (medications, foods, etc.)"
          />
        </div>
      </div>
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
          Parent/Guardian Information
        </h3>
        <p className={cn(
          "text-sm",
          darkMode ? "text-gray-400" : "text-gray-600"
        )}>
          Please provide your contact details
        </p>
      </div>

      <div className="space-y-4">
        {/* Parent Name */}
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
              value={parentInfo.name}
              onChange={(e) => handleParentInfoChange('name', e.target.value)}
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

        {/* Relationship */}
        <div>
          <label className={cn(
            "block text-sm font-medium mb-2",
            darkMode ? "text-gray-300" : "text-gray-700"
          )}>
            Relationship to Child
          </label>
          <select
            value={parentInfo.relationship}
            onChange={(e) => handleParentInfoChange('relationship', e.target.value)}
            className={cn(
              "w-full px-4 py-3 rounded-xl border-2 transition-all duration-300",
              darkMode
                ? "bg-gray-700 border-gray-600 text-white focus:border-blue-400"
                : "bg-gray-50 border-gray-200 text-gray-900 focus:border-blue-500"
            )}
          >
            <option value="">Select relationship</option>
            <option value="mother">Mother</option>
            <option value="father">Father</option>
            <option value="guardian">Legal Guardian</option>
            <option value="other">Other</option>
          </select>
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
              value={parentInfo.email}
              onChange={(e) => handleParentInfoChange('email', e.target.value)}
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
              value={parentInfo.phone}
              onChange={(e) => handleParentInfoChange('phone', e.target.value)}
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

        {/* Address */}
        <div>
          <label className={cn(
            "block text-sm font-medium mb-2",
            darkMode ? "text-gray-300" : "text-gray-700"
          )}>
            Address
          </label>
          <textarea
            value={parentInfo.address}
            onChange={(e) => handleParentInfoChange('address', e.target.value)}
            rows={2}
            className={cn(
              "w-full px-4 py-3 rounded-xl border-2 transition-all duration-300",
              darkMode
                ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-400"
                : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-500 focus:border-blue-500"
            )}
            placeholder="Enter your full address"
          />
        </div>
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
          Select Vaccine
        </h3>
        <p className={cn(
          "text-sm",
          darkMode ? "text-gray-400" : "text-gray-600"
        )}>
          Choose the vaccine for {childInfo.name}
        </p>
      </div>

      <div className="space-y-3">
        {availableVaccines.map((vaccine) => (
          <motion.div
            key={vaccine.id}
            onClick={() => setSelectedVaccine(vaccine)}
            className={cn(
              "p-4 rounded-xl border-2 cursor-pointer transition-all duration-300",
              selectedVaccine?.id === vaccine.id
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
                  selectedVaccine?.id === vaccine.id
                    ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white"
                    : darkMode
                      ? "bg-gray-700 text-gray-300"
                      : "bg-gray-100 text-gray-600"
                )}
                animate={selectedVaccine?.id === vaccine.id ? { rotate: [0, 5, 0] } : {}}
              >
                <Syringe className="w-6 h-6" />
              </motion.div>

              <div className="flex-1">
                <h4 className={cn(
                  "font-semibold text-lg",
                  darkMode ? "text-white" : "text-gray-900"
                )}>
                  {vaccine.name}
                </h4>
                <p className={cn(
                  "text-sm",
                  darkMode ? "text-gray-400" : "text-gray-600"
                )}>
                  {vaccine.description}
                </p>
                <div className="flex items-center space-x-4 mt-2">
                  <span className={cn(
                    "text-xs px-2 py-1 rounded-full",
                    darkMode ? "bg-gray-600 text-gray-300" : "bg-gray-100 text-gray-600"
                  )}>
                    Age: {vaccine.ageRange}
                  </span>
                  <span className={cn(
                    "text-xs px-2 py-1 rounded-full",
                    darkMode ? "bg-gray-600 text-gray-300" : "bg-gray-100 text-gray-600"
                  )}>
                    {vaccine.schedule}
                  </span>
                </div>
              </div>

              {selectedVaccine?.id === vaccine.id && (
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

  const renderStep4 = () => (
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
          Vaccine Appointment Booked!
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
            <span className={darkMode ? "text-gray-400" : "text-gray-600"}>Child:</span>
            <span className={darkMode ? "text-white" : "text-gray-900"}>{childInfo.name}</span>
          </div>
          <div className="flex justify-between">
            <span className={darkMode ? "text-gray-400" : "text-gray-600"}>Parent:</span>
            <span className={darkMode ? "text-white" : "text-gray-900"}>{parentInfo.name}</span>
          </div>
          <div className="flex justify-between">
            <span className={darkMode ? "text-gray-400" : "text-gray-600"}>Vaccine:</span>
            <span className={darkMode ? "text-white" : "text-gray-900"}>{selectedVaccine?.name}</span>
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
      <div className="flex items-center justify-between">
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
              Book Vaccine Appointment
            </h2>
            <p className={cn(
              "text-sm",
              darkMode ? "text-gray-400" : "text-gray-600"
            )}>
              Schedule vaccination for your child
            </p>
          </div>
        </div>

        {/* WebSocket Connection Status */}
        <div className="flex items-center space-x-2">
          <div className={cn(
            "flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-medium",
            wsConnected
              ? darkMode
                ? "bg-green-900/50 text-green-400 border border-green-600"
                : "bg-green-50 text-green-700 border border-green-200"
              : reconnectAttempts > 0
                ? darkMode
                  ? "bg-yellow-900/50 text-yellow-400 border border-yellow-600"
                  : "bg-yellow-50 text-yellow-700 border border-yellow-200"
                : darkMode
                  ? "bg-red-900/50 text-red-400 border border-red-600"
                  : "bg-red-50 text-red-700 border border-red-200"
          )}>
            <div className={cn(
              "w-2 h-2 rounded-full",
              wsConnected ? "bg-green-500" : reconnectAttempts > 0 ? "bg-yellow-500 animate-pulse" : "bg-red-500"
            )} />
            <span>
              {wsConnected
                ? "Live Updates"
                : reconnectAttempts > 0
                  ? `Reconnecting... (${reconnectAttempts}/${maxReconnectAttempts})`
                  : "Offline"
              }
            </span>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className={cn(
            "p-4 rounded-xl border",
            darkMode
              ? "bg-red-900/20 border-red-600 text-red-400"
              : "bg-red-50 border-red-200 text-red-700"
          )}
        >
          <div className="flex items-center space-x-3">
            <AlertCircle className="w-5 h-5" />
            <span>{error}</span>
          </div>
        </motion.div>
      )}

      {/* Step Indicator */}
      <div className="flex items-center justify-center space-x-4 mb-8">
        {[1, 2, 3, 4, 5].map((step) => (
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
            {step < 5 && (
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
          {currentStep === 4 && renderStep4()}
          {currentStep === 5 && renderBookingConfirmation()}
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

          {currentStep < 4 ? (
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
                  <Syringe className="w-4 h-4" />
                  <span>Book Vaccine Appointment</span>
                </>
              )}
            </motion.button>
          )}
        </div>
      )}
    </div>
  );
};

export default VaccineAppointmentScheduler;