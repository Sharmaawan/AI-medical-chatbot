import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  Clock,
  Video,
  MapPin,
  Star,
  Phone,
  Mail,
  Calendar,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';
import { cn } from '../utils/cn';

const DoctorAvailabilityChecker = ({ specialization, onDoctorSelect, darkMode }) => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  // Mock doctor data - in real app, this would come from API
  const mockDoctors = {
    cardiology: [
      {
        id: 1,
        name: "Dr. Sarah Johnson",
        specialization: "Cardiology",
        experience: "15 years",
        rating: 4.9,
        reviews: 234,
        availability: "online",
        nextSlot: "Today, 2:00 PM",
        location: "Medical Center, Downtown",
        consultationTypes: ["online", "in-person"],
        languages: ["English", "Spanish"],
        image: "👩‍⚕️"
      },
      {
        id: 2,
        name: "Dr. Michael Chen",
        specialization: "Cardiology",
        experience: "12 years",
        rating: 4.7,
        reviews: 189,
        availability: "busy",
        nextSlot: "Tomorrow, 9:00 AM",
        location: "Heart Institute, Uptown",
        consultationTypes: ["online"],
        languages: ["English", "Mandarin"],
        image: "👨‍⚕️"
      },
      {
        id: 3,
        name: "Dr. Emily Rodriguez",
        specialization: "Cardiology",
        experience: "18 years",
        rating: 4.8,
        reviews: 312,
        availability: "offline",
        nextSlot: "Next Week",
        location: "Cardiac Care Center",
        consultationTypes: ["in-person"],
        languages: ["English", "French"],
        image: "👩‍⚕️"
      }
    ],
    neurology: [
      {
        id: 4,
        name: "Dr. David Park",
        specialization: "Neurology",
        experience: "14 years",
        rating: 4.9,
        reviews: 198,
        availability: "online",
        nextSlot: "Today, 4:30 PM",
        location: "Brain & Spine Center",
        consultationTypes: ["online", "in-person"],
        languages: ["English", "Korean"],
        image: "👨‍⚕️"
      }
    ],
    dermatology: [
      {
        id: 6,
        name: "Dr. Lisa Thompson",
        specialization: "Dermatology",
        experience: "10 years",
        rating: 4.8,
        reviews: 156,
        availability: "online",
        nextSlot: "Today, 3:15 PM",
        location: "Skin Care Clinic",
        consultationTypes: ["online", "in-person"],
        languages: ["English"],
        image: "👩‍⚕️"
      }
    ],
    orthopedics: [
      {
        id: 7,
        name: "Dr. James Wilson",
        specialization: "Orthopedics",
        experience: "16 years",
        rating: 4.7,
        reviews: 203,
        availability: "online",
        nextSlot: "Tomorrow, 10:30 AM",
        location: "Bone & Joint Center",
        consultationTypes: ["online", "in-person"],
        languages: ["English", "Spanish"],
        image: "👨‍⚕️"
      }
    ],
    pediatrics: [
      {
        id: 8,
        name: "Dr. Maria Garcia",
        specialization: "Pediatrics",
        experience: "13 years",
        rating: 4.9,
        reviews: 287,
        availability: "online",
        nextSlot: "Today, 1:45 PM",
        location: "Children's Medical Center",
        consultationTypes: ["online", "in-person"],
        languages: ["English", "Spanish"],
        image: "👩‍⚕️"
      }
    ],
    psychiatry: [
      {
        id: 9,
        name: "Dr. Robert Lee",
        specialization: "Psychiatry",
        experience: "11 years",
        rating: 4.6,
        reviews: 142,
        availability: "online",
        nextSlot: "Today, 5:00 PM",
        location: "Mental Health Center",
        consultationTypes: ["online"],
        languages: ["English", "Korean"],
        image: "👨‍⚕️"
      }
    ],
    gynecology: [
      {
        id: 10,
        name: "Dr. Jennifer Adams",
        specialization: "Gynecology",
        experience: "14 years",
        rating: 4.8,
        reviews: 198,
        availability: "busy",
        nextSlot: "Tomorrow, 11:00 AM",
        location: "Women's Health Center",
        consultationTypes: ["online", "in-person"],
        languages: ["English"],
        image: "👩‍⚕️"
      }
    ],
    general_practice: [
      {
        id: 11,
        name: "Dr. Thomas Brown",
        specialization: "General Practice",
        experience: "20 years",
        rating: 4.7,
        reviews: 456,
        availability: "online",
        nextSlot: "Today, 11:30 AM",
        location: "Family Medical Center",
        consultationTypes: ["online", "in-person"],
        languages: ["English", "French"],
        image: "👨‍⚕️"
      }
    ],
    primary_care: [
      {
        id: 12,
        name: "Dr. Sarah Mitchell",
        specialization: "Primary Care",
        experience: "18 years",
        rating: 4.8,
        reviews: 523,
        availability: "online",
        nextSlot: "Today, 10:15 AM",
        location: "Primary Care Clinic",
        consultationTypes: ["online", "in-person"],
        languages: ["English", "Spanish"],
        image: "👩‍⚕️"
      },
      {
        id: 13,
        name: "Dr. James Wilson",
        specialization: "Primary Care",
        experience: "22 years",
        rating: 4.6,
        reviews: 387,
        availability: "busy",
        nextSlot: "Tomorrow, 8:30 AM",
        location: "Community Health Center",
        consultationTypes: ["online", "in-person"],
        languages: ["English"],
        image: "👨‍⚕️"
      }
    ],
    emergency: [
      {
        id: 5,
        name: "Emergency Services",
        specialization: "Emergency Medicine",
        experience: "24/7 Available",
        rating: 4.6,
        reviews: 1250,
        availability: "online",
        nextSlot: "Immediate",
        location: "City General Hospital",
        consultationTypes: ["emergency"],
        languages: ["English", "Multiple"],
        image: "🚑"
      }
    ]
  };

  useEffect(() => {
    if (specialization) {
      setLoading(true);
      // Simulate API call
      setTimeout(() => {
        let doctorsList = mockDoctors[specialization] || [];

        // If no doctors found for this specialization, provide general practitioners
        if (doctorsList.length === 0) {
          doctorsList = mockDoctors['general_practice'] || [];
          // Update doctor specializations to match the requested one
          doctorsList = doctorsList.map(doctor => ({
            ...doctor,
            specialization: specialization.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()),
            id: doctor.id + Math.floor(Math.random() * 1000) // Ensure unique IDs
          }));
        }

        setDoctors(doctorsList);
        setLoading(false);
      }, 1200); // Reduced loading time for better UX
    }
  }, [specialization]);

  const getAvailabilityColor = (status) => {
    switch (status) {
      case 'online': return 'text-green-600 bg-green-50 border-green-200';
      case 'busy': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'offline': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getAvailabilityIcon = (status) => {
    switch (status) {
      case 'online': return <CheckCircle className="w-4 h-4" />;
      case 'busy': return <Clock className="w-4 h-4" />;
      case 'offline': return <XCircle className="w-4 h-4" />;
      default: return <AlertCircle className="w-4 h-4" />;
    }
  };

  const handleDoctorSelect = (doctor) => {
    setSelectedDoctor(doctor);
    if (onDoctorSelect) {
      onDoctorSelect(doctor);
    }
  };

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-4"
      >
        <div className="text-center">
          <motion.div
            animate={{
              rotate: 360,
              scale: [1, 1.1, 1]
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="w-12 h-12 border-3 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"
          />
          <motion.h3
            className={cn(
              "text-lg font-semibold mb-2",
              darkMode ? "text-white" : "text-gray-900"
            )}
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            Finding Available Doctors
          </motion.h3>
          <p className={cn(
            "text-sm",
            darkMode ? "text-gray-400" : "text-gray-600"
          )}>
            Searching for specialists in {specialization?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()) || 'your area'}...
          </p>
        </div>

        {/* Enhanced skeleton loading */}
        {[1, 2, 3].map((i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className={cn(
              "p-4 rounded-xl border-2",
              darkMode ? "bg-gray-800/50 border-gray-600" : "bg-gray-50 border-gray-200"
            )}
          >
            <div className="animate-pulse space-y-3">
              <div className="flex items-center space-x-4">
                <div className={cn(
                  "w-12 h-12 rounded-lg",
                  darkMode ? "bg-gray-600" : "bg-gray-300"
                )}></div>
                <div className="flex-1 space-y-2">
                  <div className={cn(
                    "h-4 rounded w-40",
                    darkMode ? "bg-gray-600" : "bg-gray-300"
                  )}></div>
                  <div className={cn(
                    "h-3 rounded w-32",
                    darkMode ? "bg-gray-600" : "bg-gray-300"
                  )}></div>
                </div>
                <div className={cn(
                  "w-20 h-6 rounded-full",
                  darkMode ? "bg-gray-600" : "bg-gray-300"
                )}></div>
              </div>
              <div className="space-y-2">
                <div className={cn(
                  "h-3 rounded w-full",
                  darkMode ? "bg-gray-600" : "bg-gray-300"
                )}></div>
                <div className={cn(
                  "h-3 rounded w-3/4",
                  darkMode ? "bg-gray-600" : "bg-gray-300"
                )}></div>
              </div>
            </div>
          </motion.div>
        ))}

        {/* Progress indicator */}
        <motion.div
          className="text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <div className="flex justify-center space-x-1 mb-2">
            {[0, 1, 2].map((dot) => (
              <motion.div
                key={dot}
                className="w-2 h-2 bg-blue-500 rounded-full"
                animate={{ scale: [1, 1.5, 1] }}
                transition={{
                  duration: 1,
                  repeat: Infinity,
                  delay: dot * 0.2
                }}
              />
            ))}
          </div>
          <p className={cn(
            "text-xs",
            darkMode ? "text-gray-500" : "text-gray-500"
          )}>
            This may take a few seconds...
          </p>
        </motion.div>
      </motion.div>
    );
  }

  if (doctors.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className={cn(
          "text-center p-8 rounded-xl border-2 border-dashed",
          darkMode ? "bg-gray-800/50 border-gray-600" : "bg-gray-50 border-gray-300"
        )}
      >
        <User className={cn(
          "w-12 h-12 mx-auto mb-4",
          darkMode ? "text-gray-400" : "text-gray-400"
        )} />
        <h4 className={cn(
          "font-semibold mb-2",
          darkMode ? "text-white" : "text-gray-900"
        )}>
          No Doctors Available
        </h4>
        <p className={cn(
          "text-sm",
          darkMode ? "text-gray-400" : "text-gray-600"
        )}>
          We're working to find doctors in this specialization. Please try again later.
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-4"
    >
      <div className="text-center mb-6">
        <h3 className={cn(
          "text-xl font-bold mb-2",
          darkMode ? "text-white" : "text-gray-900"
        )}>
          Available Doctors
        </h3>
        <p className={cn(
          "text-sm",
          darkMode ? "text-gray-400" : "text-gray-600"
        )}>
          Select a doctor for your consultation
        </p>
      </div>

      <div className="space-y-3">
        {doctors.map((doctor, index) => (
          <motion.div
            key={doctor.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={cn(
              "p-4 rounded-xl border-2 transition-all duration-300 cursor-pointer",
              selectedDoctor?.id === doctor.id
                ? darkMode
                  ? "bg-blue-900/50 border-blue-500 shadow-lg"
                  : "bg-blue-50 border-blue-500 shadow-lg"
                : darkMode
                  ? "bg-gray-800/50 border-gray-600 hover:border-gray-500"
                  : "bg-white border-gray-200 hover:border-gray-300 hover:shadow-md"
            )}
            onClick={() => handleDoctorSelect(doctor)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="flex items-start space-x-4">
              {/* Doctor Avatar */}
              <motion.div
                className={cn(
                  "w-12 h-12 rounded-lg flex items-center justify-center text-2xl",
                  darkMode ? "bg-gray-700" : "bg-gray-100"
                )}
                whileHover={{ scale: 1.1 }}
              >
                {doctor.image}
              </motion.div>

              {/* Doctor Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <h4 className={cn(
                      "font-semibold text-lg",
                      darkMode ? "text-white" : "text-gray-900"
                    )}>
                      {doctor.name}
                    </h4>
                    <p className={cn(
                      "text-sm",
                      darkMode ? "text-gray-400" : "text-gray-600"
                    )}>
                      {doctor.specialization} • {doctor.experience}
                    </p>
                  </div>

                  {/* Availability Status */}
                  <motion.div
                    className={cn(
                      "px-3 py-1 rounded-full text-xs font-medium flex items-center space-x-1",
                      getAvailabilityColor(doctor.availability)
                    )}
                    animate={doctor.availability === 'online' ? {
                      scale: [1, 1.05, 1],
                    } : {}}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  >
                    {getAvailabilityIcon(doctor.availability)}
                    <span className="capitalize">{doctor.availability}</span>
                  </motion.div>
                </div>

                {/* Rating */}
                <div className="flex items-center space-x-2 mb-2">
                  <div className="flex items-center space-x-1">
                    <Star className="w-4 h-4 text-yellow-500 fill-current" />
                    <span className={cn(
                      "text-sm font-medium",
                      darkMode ? "text-white" : "text-gray-900"
                    )}>
                      {doctor.rating}
                    </span>
                  </div>
                  <span className={cn(
                    "text-sm",
                    darkMode ? "text-gray-400" : "text-gray-600"
                  )}>
                    ({doctor.reviews} reviews)
                  </span>
                </div>

                {/* Next Available Slot */}
                <div className="flex items-center space-x-2 mb-3">
                  <Calendar className="w-4 h-4 text-blue-500" />
                  <span className={cn(
                    "text-sm",
                    darkMode ? "text-gray-300" : "text-gray-700"
                  )}>
                    Next available: {doctor.nextSlot}
                  </span>
                </div>

                {/* Location */}
                <div className="flex items-center space-x-2 mb-3">
                  <MapPin className="w-4 h-4 text-gray-500" />
                  <span className={cn(
                    "text-sm",
                    darkMode ? "text-gray-400" : "text-gray-600"
                  )}>
                    {doctor.location}
                  </span>
                </div>

                {/* Consultation Types */}
                <div className="flex items-center space-x-2">
                  <span className={cn(
                    "text-xs font-medium",
                    darkMode ? "text-gray-400" : "text-gray-600"
                  )}>
                    Available for:
                  </span>
                  <div className="flex space-x-2">
                    {doctor.consultationTypes.map((type) => (
                      <motion.span
                        key={type}
                        className={cn(
                          "px-2 py-1 rounded-full text-xs font-medium",
                          type === 'online'
                            ? 'bg-green-100 text-green-800'
                            : type === 'in-person'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-red-100 text-red-800'
                        )}
                        whileHover={{ scale: 1.05 }}
                      >
                        {type === 'online' && <Video className="w-3 h-3 inline mr-1" />}
                        {type === 'in-person' && <MapPin className="w-3 h-3 inline mr-1" />}
                        {type === 'emergency' && <AlertCircle className="w-3 h-3 inline mr-1" />}
                        {type.replace('-', ' ')}
                      </motion.span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Selection Confirmation */}
      <AnimatePresence>
        {selectedDoctor && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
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
                  Selected: {selectedDoctor.name}
                </p>
                <p className={cn(
                  "text-sm",
                  darkMode ? "text-gray-400" : "text-gray-600"
                )}>
                  Next available: {selectedDoctor.nextSlot}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default DoctorAvailabilityChecker;