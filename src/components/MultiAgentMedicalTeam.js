import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  Stethoscope,
  Heart,
  Brain,
  Pill,
  Activity,
  Clock,
  AlertTriangle,
  CheckCircle,
  Info,
  ArrowRight,
  Calendar,
  User,
  Zap,
  ChevronDown,
  Shield,
  Eye,
  EyeOff
} from 'lucide-react';
import SymptomAnalysisEngine from './SymptomAnalysisEngine';
import DoctorAvailabilityChecker from './DoctorAvailabilityChecker';
import AppointmentScheduler from './AppointmentScheduler';
import NotificationSystem from './NotificationSystem';
import DoctorsPage from './DoctorsPage';
import { cn } from '../utils/cn';

const MultiAgentMedicalTeam = ({ darkMode }) => {
  const [activeTab, setActiveTab] = useState('new-case');
  const [workflowStep, setWorkflowStep] = useState('case-creation'); // case-creation, analysis, doctor-selection, scheduling, notifications, case-history
  const [showCaseHistory, setShowCaseHistory] = useState(false);

  // Mode state
  const [currentMode, setCurrentMode] = useState('patient'); // 'patient' or 'doctors-dashboard'

  // Doctor functionality state
  const [showDoctorDropdown, setShowDoctorDropdown] = useState(false);
  const [isDoctorMode, setIsDoctorMode] = useState(false);
  const [doctorPatients, setDoctorPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [doctorLoading, setDoctorLoading] = useState(false);
  const [caseData, setCaseData] = useState({
    symptoms: '',
    age: '',
    gender: '',
    medical_history: '',
    current_medications: '',
    vital_signs: {
      heart_rate: '',
      blood_pressure_systolic: '',
      blood_pressure_diastolic: '',
      temperature: '',
      oxygen_saturation: ''
    }
  });
  const [currentCase, setCurrentCase] = useState(null);
  const [caseList, setCaseList] = useState([]);
  const [agentStatus, setAgentStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Workflow state
  const [analysisResult, setAnalysisResult] = useState(null);
  const [selectedSpecialization, setSelectedSpecialization] = useState(null);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [appointmentData, setAppointmentData] = useState(null);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    fetchAgentStatus();
    fetchCaseList();
  }, []);

  const fetchAgentStatus = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/agent-team/status');
      const data = await response.json();
      setAgentStatus(data);
    } catch (err) {
      console.error('Failed to fetch agent status:', err);
    }
  };

  const fetchCaseList = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/medical-cases');
      const data = await response.json();
      setCaseList(data);
    } catch (err) {
      console.error('Failed to fetch case list:', err);
    }
  };

  // Workflow handlers
  const handleAnalysisComplete = (result) => {
    setAnalysisResult(result);
    setWorkflowStep('doctor-selection');
    // Auto-select the first recommended specialization
    if (result.recommendations.length > 0) {
      setSelectedSpecialization(result.recommendations[0].specialization);
    }
  };

  const handleDoctorSelect = (doctor) => {
    setSelectedDoctor(doctor);
    setWorkflowStep('scheduling');
  };

  const handleAppointmentBooked = (appointment) => {
    setAppointmentData(appointment);
    setWorkflowStep('notifications');
    setShowNotifications(true);
  };

  const handleNotificationsComplete = () => {
    setShowNotifications(false);
    setWorkflowStep('completed');
  };

  const resetWorkflow = () => {
    setWorkflowStep('case-creation');
    setAnalysisResult(null);
    setSelectedSpecialization(null);
    setSelectedDoctor(null);
    setAppointmentData(null);
    setShowNotifications(false);
    setShowCaseHistory(false);
    setCaseData({
      symptoms: '',
      age: '',
      gender: '',
      medical_history: '',
      current_medications: '',
      vital_signs: {
        heart_rate: '',
        blood_pressure_systolic: '',
        blood_pressure_diastolic: '',
        temperature: '',
        oxygen_saturation: ''
      }
    });
  };

  const showCaseHistoryView = () => {
    setWorkflowStep('case-history');
    setShowCaseHistory(true);
  };

  // Doctor functionality functions
  const toggleDoctorMode = async () => {
    if (!isDoctorMode) {
      setDoctorLoading(true);
      try {
        const response = await fetch('http://127.0.0.1:8000/doctor/patients');
        const data = await response.json();
        setDoctorPatients(data);
        setIsDoctorMode(true);
        setWorkflowStep('doctor-dashboard');
      } catch (err) {
        console.error('Failed to fetch doctor patients:', err);
        alert('Failed to load doctor dashboard. Please try again.');
      } finally {
        setDoctorLoading(false);
      }
    } else {
      setIsDoctorMode(false);
      setWorkflowStep('case-creation');
      setSelectedPatient(null);
    }
    setShowDoctorDropdown(false);
  };

  const selectPatient = async (patient) => {
    setSelectedPatient(patient);
    setWorkflowStep('doctor-patient-details');
  };

  const updatePatientConsultation = async (caseId, updateData) => {
    try {
      const response = await fetch(`http://127.0.0.1:8000/doctor/patients/${caseId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const updatedPatient = await response.json();

      // Update the patient in the list
      setDoctorPatients(prev => prev.map(p =>
        p.case_id === caseId ? updatedPatient : p
      ));

      alert('Patient consultation updated successfully!');
    } catch (err) {
      console.error('Failed to update patient:', err);
      alert('Failed to update patient consultation. Please try again.');
    }
  };

  const backToDoctorDashboard = () => {
    setSelectedPatient(null);
    setWorkflowStep('doctor-dashboard');
  };

  const createMedicalCase = async () => {
    setLoading(true);
    setError('');

    try {
      const requestData = {
        symptoms: caseData.symptoms,
        age: caseData.age ? parseInt(caseData.age) : null,
        gender: caseData.gender || null,
        medical_history: caseData.medical_history ? caseData.medical_history.split(',').map(s => s.trim()) : [],
        current_medications: caseData.current_medications ? caseData.current_medications.split(',').map(s => s.trim()) : [],
        vital_signs: caseData.vital_signs ? Object.fromEntries(
          Object.entries(caseData.vital_signs).filter(([_, value]) => value !== '')
        ) : {}
      };

      const response = await fetch('http://127.0.0.1:8000/medical-case', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      setCurrentCase(result);
      setWorkflowStep('analysis');
      await fetchCaseList();
    } catch (err) {
      setError(`Failed to create medical case: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case 'critical': return 'text-red-600 bg-red-100';
      case 'high': return 'text-orange-600 bg-orange-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getUrgencyIcon = (urgency) => {
    switch (urgency) {
      case 'critical': return <AlertTriangle className="w-4 h-4" />;
      case 'high': return <AlertTriangle className="w-4 h-4" />;
      case 'medium': return <Info className="w-4 h-4" />;
      case 'low': return <CheckCircle className="w-4 h-4" />;
      default: return <Info className="w-4 h-4" />;
    }
  };

  const getAgentIcon = (agentType) => {
    switch (agentType) {
      case 'primary_care': return <Stethoscope className="w-5 h-5" />;
      case 'cardiology': return <Heart className="w-5 h-5" />;
      case 'neurology': return <Brain className="w-5 h-5" />;
      case 'pharmacy': return <Pill className="w-5 h-5" />;
      default: return <Users className="w-5 h-5" />;
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8 relative"
      >
        <div className="flex items-center justify-center mb-4">
          <h1 className={cn(
            "text-3xl font-bold mr-4",
            darkMode ? "text-white" : "text-gray-900"
          )}>
            {currentMode === 'doctors-dashboard' ? "Doctor's Dashboard" : isDoctorMode ? "Doctor Dashboard" : "Multi-Agent Medical Team"}
          </h1>

          {/* Doctor Dropdown */}
          <div className="relative">
            <motion.button
              onClick={() => setShowDoctorDropdown(!showDoctorDropdown)}
              className={cn(
                "flex items-center space-x-2 px-4 py-2 rounded-lg border-2 transition-all duration-300",
                darkMode
                  ? "bg-gray-800 border-gray-600 text-white hover:border-blue-400"
                  : "bg-white border-gray-300 text-gray-700 hover:border-blue-500"
              )}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Shield className="w-5 h-5" />
              <span className="text-sm font-medium">Doctor</span>
              <ChevronDown className={cn(
                "w-4 h-4 transition-transform duration-300",
                showDoctorDropdown ? "rotate-180" : ""
              )} />
            </motion.button>

            {/* Dropdown Menu */}
            <AnimatePresence>
              {showDoctorDropdown && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  className={cn(
                    "absolute right-0 mt-2 w-48 rounded-lg shadow-lg border-2 z-50",
                    darkMode
                      ? "bg-gray-800 border-gray-600"
                      : "bg-white border-gray-300"
                  )}
                >
                  <div className="py-1">
                    <button
                      onClick={() => {
                        setCurrentMode('patient');
                        setIsDoctorMode(false);
                        setWorkflowStep('case-creation');
                        setShowDoctorDropdown(false);
                      }}
                      className={cn(
                        "flex items-center space-x-2 w-full px-4 py-3 text-sm transition-colors duration-200",
                        darkMode
                          ? "text-gray-300 hover:bg-gray-700"
                          : "text-gray-700 hover:bg-gray-100",
                        currentMode === 'patient' && "bg-blue-100 text-blue-800"
                      )}
                    >
                      <Users className="w-4 h-4" />
                      <span>Patient Mode</span>
                    </button>
                    <button
                      onClick={() => {
                        setCurrentMode('doctors-dashboard');
                        setIsDoctorMode(false);
                        setWorkflowStep('case-creation');
                        setShowDoctorDropdown(false);
                      }}
                      className={cn(
                        "flex items-center space-x-2 w-full px-4 py-3 text-sm transition-colors duration-200",
                        darkMode
                          ? "text-gray-300 hover:bg-gray-700"
                          : "text-gray-700 hover:bg-gray-100",
                        currentMode === 'doctors-dashboard' && "bg-blue-100 text-blue-800"
                      )}
                    >
                      <Stethoscope className="w-4 h-4" />
                      <span>Doctor's Dashboard</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <p className={cn(
          "text-lg",
          darkMode ? "text-gray-300" : "text-gray-600"
        )}>
          {currentMode === 'doctors-dashboard'
            ? "Manage patient consultations and verify appointment details"
            : isDoctorMode
              ? "Manage patient consultations and medical cases"
              : "Complete healthcare workflow from symptoms to appointment"
          }
        </p>
      </motion.div>

      {/* Conditional Content Rendering */}
      {currentMode === 'doctors-dashboard' ? (
        <DoctorsPage darkMode={darkMode} />
      ) : (
        <>
          {/* Agent Team Status */}
          {agentStatus && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 mb-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-800">Medical Team Status</h2>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span className="text-sm text-gray-600">{agentStatus.system_status}</span>
            </div>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {agentStatus.agent_expertise && Object.entries(agentStatus.agent_expertise).map(([agentType, expertise]) => (
              <div key={agentType} className="bg-white rounded-lg p-4 shadow-sm">
                <div className="flex items-center space-x-2 mb-2">
                  {getAgentIcon(agentType)}
                  <span className="font-medium text-gray-800 capitalize">
                    {agentType.replace('_', ' ')}
                  </span>
                </div>
                <div className="text-sm text-gray-600">
                  {expertise.slice(0, 2).join(', ')}
                  {expertise.length > 2 && '...'}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Workflow Progress */}
      <div className="mb-8">
        <div className="flex items-center justify-center space-x-4 mb-6">
          {[
            { id: 'case-creation', label: 'Case Creation', icon: <Stethoscope className="w-5 h-5" />, step: 1 },
            { id: 'analysis', label: 'AI Analysis', icon: <Brain className="w-5 h-5" />, step: 2 },
            { id: 'doctor-selection', label: 'Doctor Selection', icon: <User className="w-5 h-5" />, step: 3 },
            { id: 'scheduling', label: 'Appointment', icon: <Calendar className="w-5 h-5" />, step: 4 },
            { id: 'notifications', label: 'Notifications', icon: <CheckCircle className="w-5 h-5" />, step: 5 },
            { id: 'case-history', label: 'Case History', icon: <Clock className="w-5 h-5" />, step: 6 }
          ].map((step, index) => (
            <div key={step.id} className="flex items-center">
              <motion.div
                className={cn(
                  "w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300",
                  workflowStep === step.id || (workflowStep === 'completed' && index < 4)
                    ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg"
                    : darkMode
                      ? "bg-gray-700 text-gray-400"
                      : "bg-gray-200 text-gray-600"
                )}
                animate={workflowStep === step.id ? { scale: [1, 1.1, 1] } : {}}
                transition={{ duration: 0.5, repeat: workflowStep === step.id ? Infinity : 0 }}
              >
                {step.icon}
              </motion.div>
              {index < 5 && (
                <motion.div
                  className={cn(
                    "w-12 h-1 mx-2 transition-colors duration-300",
                    workflowStep === step.id || (workflowStep === 'completed' && index < 5)
                      ? "bg-gradient-to-r from-blue-500 to-purple-600"
                      : darkMode ? "bg-gray-600" : "bg-gray-300"
                  )}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: workflowStep === step.id || (workflowStep === 'completed' && index < 5) ? 1 : 0 }}
                  transition={{ delay: index * 0.2 }}
                />
              )}
            </div>
          ))}
        </div>

        {/* Current Step Info */}
        <motion.div
          key={workflowStep}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <h2 className={cn(
            "text-xl font-semibold mb-1",
            darkMode ? "text-white" : "text-gray-900"
          )}>
            {workflowStep === 'case-creation' && 'Create Medical Case'}
            {workflowStep === 'analysis' && 'AI Symptom Analysis'}
            {workflowStep === 'doctor-selection' && 'Select Your Doctor'}
            {workflowStep === 'scheduling' && 'Schedule Appointment'}
            {workflowStep === 'notifications' && 'Send Notifications'}
            {workflowStep === 'case-history' && 'Case History'}
            {workflowStep === 'completed' && 'Appointment Confirmed!'}
          </h2>
          <p className={cn(
            "text-sm",
            darkMode ? "text-gray-400" : "text-gray-600"
          )}>
            {workflowStep === 'case-creation' && 'Describe your symptoms to get started'}
            {workflowStep === 'analysis' && 'Our AI is analyzing your symptoms'}
            {workflowStep === 'doctor-selection' && 'Choose from available specialists'}
            {workflowStep === 'scheduling' && 'Pick your preferred date and time'}
            {workflowStep === 'notifications' && 'Confirm and send notifications'}
            {workflowStep === 'case-history' && 'Review your medical case history'}
            {workflowStep === 'completed' && 'Your appointment has been booked successfully'}
          </p>
        </motion.div>
      </div>

      {/* Workflow Content */}
      <AnimatePresence mode="wait">
        {/* Case Creation Step */}
        {workflowStep === 'case-creation' && (
          <motion.div
            key="case-creation"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className={cn(
              "backdrop-blur-lg rounded-3xl p-8 shadow-2xl border",
              darkMode
                ? "bg-gray-800/90 border-gray-600/70"
                : "bg-white/90 border-white/50"
            )}
          >
            <div className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className={cn(
                    "block text-sm font-medium mb-2",
                    darkMode ? "text-gray-300" : "text-gray-700"
                  )}>
                    Symptoms Description *
                  </label>
                  <textarea
                    value={caseData.symptoms}
                    onChange={(e) => setCaseData({...caseData, symptoms: e.target.value})}
                    className={cn(
                      "w-full px-4 py-3 rounded-xl border-2 transition-all duration-300",
                      darkMode
                        ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-400"
                        : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-500 focus:border-blue-500"
                    )}
                    rows={4}
                    placeholder="Describe your symptoms in detail..."
                  />
                </div>

                <div className="space-y-4">
                  <div>
                    <label className={cn(
                      "block text-sm font-medium mb-2",
                      darkMode ? "text-gray-300" : "text-gray-700"
                    )}>
                      Age
                    </label>
                    <input
                      type="number"
                      value={caseData.age}
                      onChange={(e) => setCaseData({...caseData, age: e.target.value})}
                      className={cn(
                        "w-full px-4 py-3 rounded-xl border-2 transition-all duration-300",
                        darkMode
                          ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-400"
                          : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-500 focus:border-blue-500"
                      )}
                      placeholder="Enter age"
                    />
                  </div>

                  <div>
                    <label className={cn(
                      "block text-sm font-medium mb-2",
                      darkMode ? "text-gray-300" : "text-gray-700"
                    )}>
                      Gender
                    </label>
                    <select
                      value={caseData.gender}
                      onChange={(e) => setCaseData({...caseData, gender: e.target.value})}
                      className={cn(
                        "w-full px-4 py-3 rounded-xl border-2 transition-all duration-300",
                        darkMode
                          ? "bg-gray-700 border-gray-600 text-white focus:border-blue-400"
                          : "bg-gray-50 border-gray-200 text-gray-900 focus:border-blue-500"
                      )}
                    >
                      <option value="">Select gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Medical History & Medications */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className={cn(
                    "block text-sm font-medium mb-2",
                    darkMode ? "text-gray-300" : "text-gray-700"
                  )}>
                    Medical History
                  </label>
                  <textarea
                    value={caseData.medical_history}
                    onChange={(e) => setCaseData({...caseData, medical_history: e.target.value})}
                    className={cn(
                      "w-full px-4 py-3 rounded-xl border-2 transition-all duration-300",
                      darkMode
                        ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-400"
                        : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-500 focus:border-blue-500"
                    )}
                    rows={3}
                    placeholder="Previous conditions, surgeries, etc. (comma-separated)"
                  />
                </div>

                <div>
                  <label className={cn(
                    "block text-sm font-medium mb-2",
                    darkMode ? "text-gray-300" : "text-gray-700"
                  )}>
                    Current Medications
                  </label>
                  <textarea
                    value={caseData.current_medications}
                    onChange={(e) => setCaseData({...caseData, current_medications: e.target.value})}
                    className={cn(
                      "w-full px-4 py-3 rounded-xl border-2 transition-all duration-300",
                      darkMode
                        ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-400"
                        : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-500 focus:border-blue-500"
                    )}
                    rows={3}
                    placeholder="Current medications (comma-separated)"
                  />
                </div>
              </div>

              {/* Vital Signs */}
              <div>
                <label className={cn(
                  "block text-sm font-medium mb-4",
                  darkMode ? "text-gray-300" : "text-gray-700"
                )}>
                  Vital Signs (Optional)
                </label>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  {caseData.vital_signs && Object.entries(caseData.vital_signs).map(([key, value]) => (
                    <div key={key}>
                      <label className={cn(
                        "block text-xs mb-1 capitalize",
                        darkMode ? "text-gray-400" : "text-gray-600"
                      )}>
                        {key.replace('_', ' ')}
                      </label>
                      <input
                        type="text"
                        value={value}
                        onChange={(e) => setCaseData({
                          ...caseData,
                          vital_signs: {...caseData.vital_signs, [key]: e.target.value}
                        })}
                        className={cn(
                          "w-full px-3 py-2 rounded-lg border-2 transition-all duration-300 text-sm",
                          darkMode
                            ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-400"
                            : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-500 focus:border-blue-500"
                        )}
                        placeholder={key === 'temperature' ? '98.6°F' : key === 'oxygen_saturation' ? '98%' : ''}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {error && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-red-50 border border-red-200 rounded-lg p-4"
                >
                  <p className="text-red-600">{error}</p>
                </motion.div>
              )}

              <motion.button
                onClick={createMedicalCase}
                disabled={loading || !caseData.symptoms.trim()}
                className={cn(
                  "w-full py-4 px-6 rounded-xl font-semibold text-white transition-all duration-300 flex items-center justify-center space-x-2",
                  "bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700",
                  "shadow-lg hover:shadow-xl transform hover:scale-105",
                  loading && "opacity-75 cursor-not-allowed"
                )}
                whileHover={!loading ? { scale: 1.02 } : {}}
                whileTap={!loading ? { scale: 0.98 } : {}}
              >
                {loading ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                  />
                ) : (
                  <>
                    <span>Start AI Analysis</span>
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* Analysis Step */}
        {workflowStep === 'analysis' && (
          <motion.div
            key="analysis"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
          >
            <SymptomAnalysisEngine
              symptoms={caseData.symptoms}
              onRecommendation={handleAnalysisComplete}
              darkMode={darkMode}
            />
          </motion.div>
        )}

        {/* Doctor Selection Step */}
        {workflowStep === 'doctor-selection' && selectedSpecialization && (
          <motion.div
            key="doctor-selection"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
          >
            <DoctorAvailabilityChecker
              specialization={selectedSpecialization}
              onDoctorSelect={handleDoctorSelect}
              darkMode={darkMode}
            />
          </motion.div>
        )}

        {/* Scheduling Step */}
        {workflowStep === 'scheduling' && selectedDoctor && (
          <motion.div
            key="scheduling"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
          >
            <AppointmentScheduler
              doctor={selectedDoctor}
              onAppointmentBooked={handleAppointmentBooked}
              onBack={() => setWorkflowStep('doctor-selection')}
              darkMode={darkMode}
            />
          </motion.div>
        )}

        {/* Notifications Step */}
        {workflowStep === 'notifications' && appointmentData && (
          <motion.div
            key="notifications"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
          >
            <NotificationSystem
              appointment={appointmentData}
              onClose={handleNotificationsComplete}
              darkMode={darkMode}
            />
          </motion.div>
        )}

        {/* Case History Step */}
        {workflowStep === 'case-history' && (
          <motion.div
            key="case-history"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className={cn(
              "backdrop-blur-lg rounded-3xl p-8 shadow-2xl border",
              darkMode
                ? "bg-gray-800/90 border-gray-600/70"
                : "bg-white/90 border-white/50"
            )}
          >
            <div className="space-y-6">
              <div className="text-center">
                <motion.div
                  className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg"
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
                  <Clock className="w-8 h-8 text-white" />
                </motion.div>
                <h2 className={cn(
                  "text-xl font-bold mb-2",
                  darkMode ? "text-white" : "text-gray-900"
                )}>
                  Medical Case History
                </h2>
                <p className={cn(
                  "text-sm",
                  darkMode ? "text-gray-400" : "text-gray-600"
                )}>
                  Review your previous medical cases and appointments
                </p>
              </div>

              {caseList.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={cn(
                    "text-center p-8 rounded-xl border-2 border-dashed",
                    darkMode ? "bg-gray-800/50 border-gray-600" : "bg-gray-50 border-gray-300"
                  )}
                >
                  <Clock className={cn(
                    "w-12 h-12 mx-auto mb-4",
                    darkMode ? "text-gray-400" : "text-gray-400"
                  )} />
                  <h4 className={cn(
                    "font-semibold mb-2",
                    darkMode ? "text-white" : "text-gray-900"
                  )}>
                    No Cases Found
                  </h4>
                  <p className={cn(
                    "text-sm mb-4",
                    darkMode ? "text-gray-400" : "text-gray-600"
                  )}>
                    You haven't created any medical cases yet.
                  </p>
                  <motion.button
                    onClick={resetWorkflow}
                    className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-semibold hover:from-blue-600 hover:to-purple-700 transition-all duration-300"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Create Your First Case
                  </motion.button>
                </motion.div>
              ) : (
                <div className="space-y-4">
                  <h4 className={cn(
                    "font-semibold",
                    darkMode ? "text-white" : "text-gray-900"
                  )}>
                    Your Medical Cases ({caseList.length})
                  </h4>

                  {caseList.map((caseId, index) => (
                    <motion.div
                      key={caseId}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className={cn(
                        "p-4 rounded-xl border-2 transition-all duration-300 cursor-pointer",
                        darkMode
                          ? "bg-gray-800/50 border-gray-600 hover:border-gray-500"
                          : "bg-white border-gray-200 hover:border-gray-300 hover:shadow-md"
                      )}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <motion.div
                            className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center"
                            whileHover={{ rotate: 5 }}
                          >
                            <Stethoscope className="w-5 h-5 text-white" />
                          </motion.div>

                          <div>
                            <h5 className={cn(
                              "font-semibold",
                              darkMode ? "text-white" : "text-gray-900"
                            )}>
                              Case ID: {caseId}
                            </h5>
                            <p className={cn(
                              "text-sm",
                              darkMode ? "text-gray-400" : "text-gray-600"
                            )}>
                              Click to view case details and analysis
                            </p>
                          </div>
                        </div>

                        <motion.button
                          onClick={(e) => {
                            e.stopPropagation();
                            // Fetch case details and switch to analysis tab
                            fetch(`http://127.0.0.1:8000/medical-case/${caseId}`)
                              .then(res => res.json())
                              .then(data => {
                                setCurrentCase(data);
                                setCaseData({
                                  ...caseData,
                                  symptoms: data.symptoms || '',
                                  age: data.age || '',
                                  gender: data.gender || '',
                                  medical_history: data.medical_history ? data.medical_history.join(', ') : '',
                                  current_medications: data.current_medications ? data.current_medications.join(', ') : '',
                                  vital_signs: data.vital_signs || caseData.vital_signs
                                });
                                setWorkflowStep('analysis');
                              })
                              .catch(err => console.error('Failed to fetch case:', err));
                          }}
                          className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white text-sm rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-300"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          View Details
                        </motion.button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}

              <div className="flex justify-center">
                <motion.button
                  onClick={resetWorkflow}
                  className={cn(
                    "px-6 py-3 rounded-xl font-semibold transition-all duration-300",
                    darkMode
                      ? "bg-gray-700 text-gray-300 hover:bg-gray-600"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  )}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Start New Case
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Completed Step */}
        {workflowStep === 'completed' && (
          <motion.div
            key="completed"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className={cn(
              "backdrop-blur-lg rounded-3xl p-8 shadow-2xl border text-center",
              darkMode
                ? "bg-gray-800/90 border-gray-600/70"
                : "bg-white/90 border-white/50"
            )}
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring" }}
              className="w-20 h-20 bg-gradient-to-r from-green-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-6"
            >
              <CheckCircle className="w-10 h-10 text-white" />
            </motion.div>

            <h2 className={cn(
              "text-2xl font-bold mb-4",
              darkMode ? "text-white" : "text-gray-900"
            )}>
              Appointment Successfully Booked!
            </h2>

            <p className={cn(
              "text-lg mb-6",
              darkMode ? "text-gray-300" : "text-gray-600"
            )}>
              Your healthcare journey has been seamlessly arranged from symptom analysis to appointment confirmation.
            </p>

            <div className="flex space-x-4 justify-center">
              <motion.button
                onClick={resetWorkflow}
                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-semibold hover:from-blue-600 hover:to-purple-700 transition-all duration-300"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Start New Case
              </motion.button>

              <motion.button
                onClick={showCaseHistoryView}
                className={cn(
                  "px-6 py-3 rounded-xl font-semibold transition-all duration-300",
                  darkMode
                    ? "bg-gray-700 text-gray-300 hover:bg-gray-600"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                )}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                View Case History
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* Doctor Dashboard Step */}
        {workflowStep === 'doctor-dashboard' && isDoctorMode && (
          <motion.div
            key="doctor-dashboard"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className={cn(
              "backdrop-blur-lg rounded-3xl p-8 shadow-2xl border",
              darkMode
                ? "bg-gray-800/90 border-gray-600/70"
                : "bg-white/90 border-white/50"
            )}
          >
            <div className="space-y-6">
              <div className="text-center">
                <motion.div
                  className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg"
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
                  <Shield className="w-8 h-8 text-white" />
                </motion.div>
                <h2 className={cn(
                  "text-xl font-bold mb-2",
                  darkMode ? "text-white" : "text-gray-900"
                )}>
                  Doctor Dashboard
                </h2>
                <p className={cn(
                  "text-sm",
                  darkMode ? "text-gray-400" : "text-gray-600"
                )}>
                  Manage patient consultations and medical cases
                </p>
              </div>

              {doctorPatients.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={cn(
                    "text-center p-8 rounded-xl border-2 border-dashed",
                    darkMode ? "bg-gray-800/50 border-gray-600" : "bg-gray-50 border-gray-300"
                  )}
                >
                  <Shield className={cn(
                    "w-12 h-12 mx-auto mb-4",
                    darkMode ? "text-gray-400" : "text-gray-400"
                  )} />
                  <h4 className={cn(
                    "font-semibold mb-2",
                    darkMode ? "text-white" : "text-gray-900"
                  )}>
                    No Patients Found
                  </h4>
                  <p className={cn(
                    "text-sm mb-4",
                    darkMode ? "text-gray-400" : "text-gray-600"
                  )}>
                    No patient cases have been created yet.
                  </p>
                </motion.div>
              ) : (
                <div className="space-y-4">
                  <h4 className={cn(
                    "font-semibold",
                    darkMode ? "text-white" : "text-gray-900"
                  )}>
                    Patient Cases ({doctorPatients.length})
                  </h4>

                  {doctorPatients.map((patient, index) => (
                    <motion.div
                      key={patient.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className={cn(
                        "p-4 rounded-xl border-2 transition-all duration-300 cursor-pointer",
                        darkMode
                          ? "bg-gray-800/50 border-gray-600 hover:border-gray-500"
                          : "bg-white border-gray-200 hover:border-gray-300 hover:shadow-md"
                      )}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => selectPatient(patient)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <motion.div
                            className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center"
                            whileHover={{ rotate: 5 }}
                          >
                            <User className="w-5 h-5 text-white" />
                          </motion.div>

                          <div>
                            <h5 className={cn(
                              "font-semibold",
                              darkMode ? "text-white" : "text-gray-900"
                            )}>
                              Case ID: {patient.case_id}
                            </h5>
                            <p className={cn(
                              "text-sm",
                              darkMode ? "text-gray-400" : "text-gray-600"
                            )}>
                              Age: {patient.patient_age || 'N/A'} | Gender: {patient.patient_gender || 'N/A'}
                            </p>
                            <p className={cn(
                              "text-xs mt-1",
                              darkMode ? "text-gray-500" : "text-gray-500"
                            )}>
                              Status: {patient.consultation_status || 'pending'}
                            </p>
                          </div>
                        </div>

                        <div className="text-right">
                          <div className={cn(
                            "text-xs px-2 py-1 rounded-full",
                            patient.consultation_status === 'completed'
                              ? "bg-green-100 text-green-800"
                              : patient.consultation_status === 'verified'
                              ? "bg-blue-100 text-blue-800"
                              : "bg-yellow-100 text-yellow-800"
                          )}>
                            {patient.consultation_status || 'pending'}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}

              <div className="flex justify-center">
                <motion.button
                  onClick={() => setIsDoctorMode(false)}
                  className={cn(
                    "px-6 py-3 rounded-xl font-semibold transition-all duration-300",
                    darkMode
                      ? "bg-gray-700 text-gray-300 hover:bg-gray-600"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  )}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Exit Doctor Mode
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Doctor Patient Details Step */}
        {workflowStep === 'doctor-patient-details' && selectedPatient && (
          <motion.div
            key="doctor-patient-details"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className={cn(
              "backdrop-blur-lg rounded-3xl p-8 shadow-2xl border",
              darkMode
                ? "bg-gray-800/90 border-gray-600/70"
                : "bg-white/90 border-white/50"
            )}
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <motion.button
                  onClick={backToDoctorDashboard}
                  className={cn(
                    "flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-300",
                    darkMode
                      ? "bg-gray-700 text-gray-300 hover:bg-gray-600"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  )}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <ArrowRight className="w-4 h-4 rotate-180" />
                  <span>Back to Dashboard</span>
                </motion.button>

                <h2 className={cn(
                  "text-xl font-bold",
                  darkMode ? "text-white" : "text-gray-900"
                )}>
                  Patient Details - {selectedPatient.case_id}
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Patient Information */}
                <div className="space-y-4">
                  <h3 className={cn(
                    "text-lg font-semibold",
                    darkMode ? "text-white" : "text-gray-900"
                  )}>
                    Patient Information
                  </h3>

                  <div className="space-y-3">
                    <div>
                      <label className={cn(
                        "block text-sm font-medium",
                        darkMode ? "text-gray-300" : "text-gray-700"
                      )}>
                        Age
                      </label>
                      <p className={cn(
                        "text-sm",
                        darkMode ? "text-gray-400" : "text-gray-600"
                      )}>
                        {selectedPatient.patient_age || 'Not specified'}
                      </p>
                    </div>

                    <div>
                      <label className={cn(
                        "block text-sm font-medium",
                        darkMode ? "text-gray-300" : "text-gray-700"
                      )}>
                        Gender
                      </label>
                      <p className={cn(
                        "text-sm",
                        darkMode ? "text-gray-400" : "text-gray-600"
                      )}>
                        {selectedPatient.patient_gender || 'Not specified'}
                      </p>
                    </div>

                    <div>
                      <label className={cn(
                        "block text-sm font-medium",
                        darkMode ? "text-gray-300" : "text-gray-700"
                      )}>
                        Symptoms
                      </label>
                      <p className={cn(
                        "text-sm",
                        darkMode ? "text-gray-400" : "text-gray-600"
                      )}>
                        {selectedPatient.patient_symptoms}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Medical History */}
                <div className="space-y-4">
                  <h3 className={cn(
                    "text-lg font-semibold",
                    darkMode ? "text-white" : "text-gray-900"
                  )}>
                    Medical History
                  </h3>

                  <div className="space-y-3">
                    <div>
                      <label className={cn(
                        "block text-sm font-medium",
                        darkMode ? "text-gray-300" : "text-gray-700"
                      )}>
                        Previous Conditions
                      </label>
                      <p className={cn(
                        "text-sm",
                        darkMode ? "text-gray-400" : "text-gray-600"
                      )}>
                        {selectedPatient.medical_history && selectedPatient.medical_history.length > 0
                          ? selectedPatient.medical_history.join(', ')
                          : 'None specified'
                        }
                      </p>
                    </div>

                    <div>
                      <label className={cn(
                        "block text-sm font-medium",
                        darkMode ? "text-gray-300" : "text-gray-700"
                      )}>
                        Current Medications
                      </label>
                      <p className={cn(
                        "text-sm",
                        darkMode ? "text-gray-400" : "text-gray-600"
                      )}>
                        {selectedPatient.current_medications && selectedPatient.current_medications.length > 0
                          ? selectedPatient.current_medications.join(', ')
                          : 'None specified'
                        }
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Consultation Management */}
              <div className="space-y-4">
                <h3 className={cn(
                  "text-lg font-semibold",
                  darkMode ? "text-white" : "text-gray-900"
                )}>
                  Consultation Management
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className={cn(
                      "block text-sm font-medium mb-2",
                      darkMode ? "text-gray-300" : "text-gray-700"
                    )}>
                      Consultation Type
                    </label>
                    <select
                      value={selectedPatient.consultation_type || 'video'}
                      onChange={(e) => {
                        const updatedPatient = {...selectedPatient, consultation_type: e.target.value};
                        setSelectedPatient(updatedPatient);
                      }}
                      className={cn(
                        "w-full px-3 py-2 rounded-lg border-2 transition-all duration-300",
                        darkMode
                          ? "bg-gray-700 border-gray-600 text-white"
                          : "bg-gray-50 border-gray-200 text-gray-900"
                      )}
                    >
                      <option value="video">Video Call</option>
                      <option value="in-person">In-Person</option>
                    </select>
                  </div>

                  <div>
                    <label className={cn(
                      "block text-sm font-medium mb-2",
                      darkMode ? "text-gray-300" : "text-gray-700"
                    )}>
                      Status
                    </label>
                    <select
                      value={selectedPatient.consultation_status || 'pending'}
                      onChange={(e) => {
                        const updatedPatient = {...selectedPatient, consultation_status: e.target.value};
                        setSelectedPatient(updatedPatient);
                      }}
                      className={cn(
                        "w-full px-3 py-2 rounded-lg border-2 transition-all duration-300",
                        darkMode
                          ? "bg-gray-700 border-gray-600 text-white"
                          : "bg-gray-50 border-gray-200 text-gray-900"
                      )}
                    >
                      <option value="pending">Pending</option>
                      <option value="completed">Completed</option>
                      <option value="verified">Verified</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>

                  <div>
                    <label className={cn(
                      "block text-sm font-medium mb-2",
                      darkMode ? "text-gray-300" : "text-gray-700"
                    )}>
                      Consultation Date
                    </label>
                    <input
                      type="datetime-local"
                      value={selectedPatient.consultation_date || ''}
                      onChange={(e) => {
                        const updatedPatient = {...selectedPatient, consultation_date: e.target.value};
                        setSelectedPatient(updatedPatient);
                      }}
                      className={cn(
                        "w-full px-3 py-2 rounded-lg border-2 transition-all duration-300",
                        darkMode
                          ? "bg-gray-700 border-gray-600 text-white"
                          : "bg-gray-50 border-gray-200 text-gray-900"
                      )}
                    />
                  </div>
                </div>

                <div>
                  <label className={cn(
                    "block text-sm font-medium mb-2",
                    darkMode ? "text-gray-300" : "text-gray-700"
                  )}>
                    Doctor Notes
                  </label>
                  <textarea
                    value={selectedPatient.doctor_notes || ''}
                    onChange={(e) => {
                      const updatedPatient = {...selectedPatient, doctor_notes: e.target.value};
                      setSelectedPatient(updatedPatient);
                    }}
                    className={cn(
                      "w-full px-4 py-3 rounded-xl border-2 transition-all duration-300",
                      darkMode
                        ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400"
                        : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-500"
                    )}
                    rows={4}
                    placeholder="Add consultation notes, diagnosis, treatment plan..."
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-4">
                <motion.button
                  onClick={() => {
                    const updateData = {
                      consultation_type: selectedPatient.consultation_type,
                      consultation_status: selectedPatient.consultation_status,
                      consultation_date: selectedPatient.consultation_date,
                      doctor_notes: selectedPatient.doctor_notes,
                      doctor_id: "dr-current", // In production, get from authentication
                      doctor_name: "Dr. Current User" // In production, get from authentication
                    };
                    updatePatientConsultation(selectedPatient.case_id, updateData);
                  }}
                  className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-semibold hover:from-blue-600 hover:to-purple-700 transition-all duration-300"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Update Consultation
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      </>
    )}
  </div>
);
};

export default MultiAgentMedicalTeam;
