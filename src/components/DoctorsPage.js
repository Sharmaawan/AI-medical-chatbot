import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  Stethoscope,
  Video,
  UserCheck,
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  Search,
  Filter,
  AlertCircle,
  Phone,
  MapPin
} from 'lucide-react';
import { cn } from '../utils/cn';

const DoctorsPage = ({ darkMode }) => {
  const [activeTab, setActiveTab] = useState('patients');
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      setLoading(true);
      const response = await fetch('/doctor/patients');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();

      // Transform API data to component format
      const transformedPatients = data.map(patient => ({
        id: patient.case_id,
        patientName: `Patient ${patient.case_id.slice(-6)}`, // Generate name from case ID
        age: patient.patient_age,
        gender: patient.patient_gender,
        symptoms: patient.patient_symptoms,
        diagnosis: patient.final_diagnosis || 'Pending diagnosis',
        consultationType: patient.consultation_type,
        consultationDate: patient.consultation_date ? patient.consultation_date.split('T')[0] : null,
        consultationTime: patient.consultation_date ? patient.consultation_date.split('T')[1]?.slice(0, 5) : null,
        status: patient.consultation_status,
        doctorNotes: patient.doctor_notes || 'No notes yet',
        location: patient.consultation_location || 'Not specified',
        doctorId: patient.doctor_id,
        doctorName: patient.doctor_name
      }));

      setPatients(transformedPatients);
    } catch (error) {
      console.error('Error fetching patients:', error);
      // Fallback to mock data if API fails
      setPatients([
        {
          id: 'case_20250919_181224',
          patientName: 'John Doe',
          age: 35,
          gender: 'male',
          symptoms: 'Severe headache and nausea',
          diagnosis: 'Migraine with aura',
          consultationType: 'video',
          consultationDate: '2025-09-19',
          consultationTime: '14:30',
          status: 'completed',
          doctorNotes: 'Patient responded well to triptan medication. Follow-up in 2 weeks.',
          location: 'Virtual Consultation'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const updatePatientConsultation = async (caseId, updateData) => {
    try {
      const response = await fetch(`/doctor/patients/${caseId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Refresh patient list
      await fetchPatients();
      return true;
    } catch (error) {
      console.error('Error updating patient:', error);
      return false;
    }
  };

  const filteredPatients = patients.filter(patient => {
    const matchesSearch = patient.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         patient.symptoms.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         patient.diagnosis.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesFilter = filterStatus === 'all' || patient.status === filterStatus;

    return matchesSearch && matchesFilter;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100';
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'cancelled': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getConsultationIcon = (type) => {
    return type === 'video' ? <Video className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />;
  };

  const PatientCard = ({ patient }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "backdrop-blur-lg rounded-xl p-6 shadow-lg border transition-all duration-300 cursor-pointer",
        darkMode
          ? "bg-gray-800/90 border-gray-600/70 hover:border-gray-500"
          : "bg-white/90 border-white/50 hover:border-gray-300 hover:shadow-xl"
      )}
      whileHover={{ scale: 1.02 }}
      onClick={() => setSelectedPatient(patient)}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className={cn(
            "w-12 h-12 rounded-full flex items-center justify-center",
            darkMode ? "bg-gray-700" : "bg-gray-100"
          )}>
            <Users className="w-6 h-6 text-gray-600" />
          </div>
          <div>
            <h3 className={cn(
              "font-semibold text-lg",
              darkMode ? "text-white" : "text-gray-900"
            )}>
              {patient.patientName}
            </h3>
            <p className={cn(
              "text-sm",
              darkMode ? "text-gray-400" : "text-gray-600"
            )}>
              {patient.age} years old • {patient.gender}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          {getConsultationIcon(patient.consultationType)}
          <span className={cn(
            "px-3 py-1 rounded-full text-xs font-medium capitalize",
            getStatusColor(patient.status)
          )}>
            {patient.status}
          </span>
        </div>
      </div>

      <div className="space-y-2">
        <p className={cn(
          "text-sm",
          darkMode ? "text-gray-300" : "text-gray-700"
        )}>
          <strong>Symptoms:</strong> {patient.symptoms}
        </p>
        <p className={cn(
          "text-sm",
          darkMode ? "text-gray-300" : "text-gray-700"
        )}>
          <strong>Diagnosis:</strong> {patient.diagnosis}
        </p>
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1">
              <Calendar className="w-4 h-4" />
              <span>{patient.consultationDate}</span>
            </div>
            <div className="flex items-center space-x-1">
              <Clock className="w-4 h-4" />
              <span>{patient.consultationTime}</span>
            </div>
          </div>
          <div className="flex items-center space-x-1">
            {patient.consultationType === 'video' ? (
              <Video className="w-4 h-4 text-blue-500" />
            ) : (
              <MapPin className="w-4 h-4 text-green-500" />
            )}
            <span className="text-xs capitalize">{patient.consultationType}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );

  const PatientDetailsModal = ({ patient, onClose }) => (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className={cn(
          "max-w-2xl w-full max-h-[90vh] overflow-y-auto rounded-2xl p-6",
          darkMode ? "bg-gray-800 border-gray-600" : "bg-white border-gray-200"
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className={cn(
            "text-2xl font-bold",
            darkMode ? "text-white" : "text-gray-900"
          )}>
            Patient Details
          </h2>
          <button
            onClick={onClose}
            className={cn(
              "p-2 rounded-full hover:bg-gray-100",
              darkMode ? "hover:bg-gray-700" : ""
            )}
          >
            <XCircle className="w-6 h-6" />
          </button>
        </div>

        <div className="space-y-6">
          {/* Patient Info */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={cn(
                "block text-sm font-medium mb-1",
                darkMode ? "text-gray-300" : "text-gray-700"
              )}>
                Patient Name
              </label>
              <p className={cn(
                "text-lg font-semibold",
                darkMode ? "text-white" : "text-gray-900"
              )}>
                {patient.patientName}
              </p>
            </div>
            <div>
              <label className={cn(
                "block text-sm font-medium mb-1",
                darkMode ? "text-gray-300" : "text-gray-700"
              )}>
                Age & Gender
              </label>
              <p className={cn(
                "text-lg",
                darkMode ? "text-white" : "text-gray-900"
              )}>
                {patient.age} years • {patient.gender}
              </p>
            </div>
          </div>

          {/* Consultation Details */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={cn(
                "block text-sm font-medium mb-1",
                darkMode ? "text-gray-300" : "text-gray-700"
              )}>
                Consultation Type
              </label>
              <div className="flex items-center space-x-2">
                {getConsultationIcon(patient.consultationType)}
                <span className="capitalize">{patient.consultationType}</span>
              </div>
            </div>
            <div>
              <label className={cn(
                "block text-sm font-medium mb-1",
                darkMode ? "text-gray-300" : "text-gray-700"
              )}>
                Status
              </label>
              <span className={cn(
                "px-3 py-1 rounded-full text-sm font-medium capitalize",
                getStatusColor(patient.status)
              )}>
                {patient.status}
              </span>
            </div>
          </div>

          {/* Symptoms & Diagnosis */}
          <div>
            <label className={cn(
              "block text-sm font-medium mb-2",
              darkMode ? "text-gray-300" : "text-gray-700"
            )}>
              Symptoms
            </label>
            <p className={cn(
              "p-3 rounded-lg",
              darkMode ? "bg-gray-700 text-white" : "bg-gray-50 text-gray-900"
            )}>
              {patient.symptoms}
            </p>
          </div>

          <div>
            <label className={cn(
              "block text-sm font-medium mb-2",
              darkMode ? "text-gray-300" : "text-gray-700"
            )}>
              Diagnosis
            </label>
            <p className={cn(
              "p-3 rounded-lg",
              darkMode ? "bg-gray-700 text-white" : "bg-gray-50 text-gray-900"
            )}>
              {patient.diagnosis}
            </p>
          </div>

          {/* Doctor Notes */}
          <div>
            <label className={cn(
              "block text-sm font-medium mb-2",
              darkMode ? "text-gray-300" : "text-gray-700"
            )}>
              Doctor Notes
            </label>
            <p className={cn(
              "p-3 rounded-lg",
              darkMode ? "bg-gray-700 text-white" : "bg-gray-50 text-gray-900"
            )}>
              {patient.doctorNotes}
            </p>
          </div>

          {/* Location */}
          <div>
            <label className={cn(
              "block text-sm font-medium mb-2",
              darkMode ? "text-gray-300" : "text-gray-700"
            )}>
              Consultation Location
            </label>
            <p className={cn(
              "p-3 rounded-lg",
              darkMode ? "bg-gray-700 text-white" : "bg-gray-50 text-gray-900"
            )}>
              {patient.location}
            </p>
          </div>

          {/* Consultation Update Form */}
          <div className="border-t pt-6">
            <h3 className={cn(
              "text-lg font-semibold mb-4",
              darkMode ? "text-white" : "text-gray-900"
            )}>
              Update Consultation Details
            </h3>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className={cn(
                  "block text-sm font-medium mb-2",
                  darkMode ? "text-gray-300" : "text-gray-700"
                )}>
                  Consultation Type
                </label>
                <select
                  className={cn(
                    "w-full px-3 py-2 rounded-lg border",
                    darkMode
                      ? "bg-gray-700 border-gray-600 text-white"
                      : "bg-white border-gray-300 text-gray-900"
                  )}
                  defaultValue={patient.consultationType}
                  onChange={(e) => {
                    const updateData = { consultation_type: e.target.value };
                    updatePatientConsultation(patient.id, updateData);
                  }}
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
                  className={cn(
                    "w-full px-3 py-2 rounded-lg border",
                    darkMode
                      ? "bg-gray-700 border-gray-600 text-white"
                      : "bg-white border-gray-300 text-gray-900"
                  )}
                  defaultValue={patient.status}
                  onChange={(e) => {
                    const updateData = { consultation_status: e.target.value };
                    updatePatientConsultation(patient.id, updateData);
                  }}
                >
                  <option value="pending">Pending</option>
                  <option value="completed">Completed</option>
                  <option value="verified">Verified</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            <div className="mb-4">
              <label className={cn(
                "block text-sm font-medium mb-2",
                darkMode ? "text-gray-300" : "text-gray-700"
              )}>
                Doctor Notes
              </label>
              <textarea
                className={cn(
                  "w-full px-3 py-2 rounded-lg border resize-none",
                  darkMode
                    ? "bg-gray-700 border-gray-600 text-white"
                    : "bg-white border-gray-300 text-gray-900"
                )}
                rows={3}
                defaultValue={patient.doctorNotes}
                placeholder="Add your consultation notes..."
                onBlur={(e) => {
                  if (e.target.value !== patient.doctorNotes) {
                    const updateData = { doctor_notes: e.target.value };
                    updatePatientConsultation(patient.id, updateData);
                  }
                }}
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3 pt-4">
            {!patient.doctorId && (
              <motion.button
                className="flex-1 bg-purple-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-purple-700 transition-colors"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  const updateData = {
                    doctor_id: 'dr-current', // In real app, get from auth
                    doctor_name: 'Dr. Current User', // In real app, get from auth
                    consultation_status: 'pending' // Keep as pending until consultation
                  };
                  updatePatientConsultation(patient.id, updateData);
                }}
              >
                Assign Patient
              </motion.button>
            )}
            {patient.doctorId && (
              <>
                <motion.button
                  className="flex-1 bg-green-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-green-700 transition-colors"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    const updateData = {
                      consultation_status: 'completed',
                      doctor_name: patient.doctorName || 'Dr. Current User'
                    };
                    updatePatientConsultation(patient.id, updateData);
                  }}
                >
                  Mark as Completed
                </motion.button>
                <motion.button
                  className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    const updateData = {
                      consultation_status: 'verified',
                      doctor_name: patient.doctorName || 'Dr. Current User'
                    };
                    updatePatientConsultation(patient.id, updateData);
                  }}
                >
                  Verify Consultation
                </motion.button>
              </>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );

  return (
    <div className="max-w-6xl mx-auto p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <h1 className={cn(
          "text-3xl font-bold mb-2",
          darkMode ? "text-white" : "text-gray-900"
        )}>
          Doctor's Dashboard
        </h1>
        <p className={cn(
          "text-lg",
          darkMode ? "text-gray-300" : "text-gray-600"
        )}>
          Manage patient consultations and verify appointment details
        </p>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className={cn(
            "backdrop-blur-lg rounded-xl p-6 shadow-lg border",
            darkMode ? "bg-gray-800/90 border-gray-600/70" : "bg-white/90 border-white/50"
          )}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className={cn(
                "text-sm font-medium",
                darkMode ? "text-gray-400" : "text-gray-600"
              )}>
                Total Patients
              </p>
              <p className={cn(
                "text-2xl font-bold",
                darkMode ? "text-white" : "text-gray-900"
              )}>
                {patients.length}
              </p>
            </div>
            <Users className="w-8 h-8 text-blue-500" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className={cn(
            "backdrop-blur-lg rounded-xl p-6 shadow-lg border",
            darkMode ? "bg-gray-800/90 border-gray-600/70" : "bg-white/90 border-white/50"
          )}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className={cn(
                "text-sm font-medium",
                darkMode ? "text-gray-400" : "text-gray-600"
              )}>
                Video Consultations
              </p>
              <p className={cn(
                "text-2xl font-bold",
                darkMode ? "text-white" : "text-gray-900"
              )}>
                {patients.filter(p => p.consultationType === 'video').length}
              </p>
            </div>
            <Video className="w-8 h-8 text-green-500" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className={cn(
            "backdrop-blur-lg rounded-xl p-6 shadow-lg border",
            darkMode ? "bg-gray-800/90 border-gray-600/70" : "bg-white/90 border-white/50"
          )}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className={cn(
                "text-sm font-medium",
                darkMode ? "text-gray-400" : "text-gray-600"
              )}>
                In-Person Visits
              </p>
              <p className={cn(
                "text-2xl font-bold",
                darkMode ? "text-white" : "text-gray-900"
              )}>
                {patients.filter(p => p.consultationType === 'in-person').length}
              </p>
            </div>
            <UserCheck className="w-8 h-8 text-purple-500" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className={cn(
            "backdrop-blur-lg rounded-xl p-6 shadow-lg border",
            darkMode ? "bg-gray-800/90 border-gray-600/70" : "bg-white/90 border-white/50"
          )}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className={cn(
                "text-sm font-medium",
                darkMode ? "text-gray-400" : "text-gray-600"
              )}>
                Pending Reviews
              </p>
              <p className={cn(
                "text-2xl font-bold",
                darkMode ? "text-white" : "text-gray-900"
              )}>
                {patients.filter(p => p.status === 'pending').length}
              </p>
            </div>
            <AlertCircle className="w-8 h-8 text-yellow-500" />
          </div>
        </motion.div>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search patients by name, symptoms, or diagnosis..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={cn(
              "w-full pl-10 pr-4 py-3 rounded-xl border-2 transition-all duration-300",
              darkMode
                ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-400"
                : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-500 focus:border-blue-500"
            )}
          />
        </div>
        <div className="flex items-center space-x-2">
          <Filter className="w-5 h-5 text-gray-400" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className={cn(
              "px-4 py-3 rounded-xl border-2 transition-all duration-300",
              darkMode
                ? "bg-gray-700 border-gray-600 text-white focus:border-blue-400"
                : "bg-gray-50 border-gray-200 text-gray-900 focus:border-blue-500"
            )}
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Patient List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPatients.map((patient) => (
          <PatientCard key={patient.id} patient={patient} />
        ))}
      </div>

      {/* Patient Details Modal */}
      <AnimatePresence>
        {selectedPatient && (
          <PatientDetailsModal
            patient={selectedPatient}
            onClose={() => setSelectedPatient(null)}
          />
        )}
      </AnimatePresence>

      {filteredPatients.length === 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className={cn(
            "text-center p-12 rounded-xl border-2 border-dashed",
            darkMode ? "bg-gray-800/50 border-gray-600" : "bg-gray-50 border-gray-300"
          )}
        >
          <Users className="w-16 h-16 mx-auto mb-4 text-gray-400" />
          <h3 className={cn(
            "text-xl font-semibold mb-2",
            darkMode ? "text-white" : "text-gray-900"
          )}>
            No Patients Found
          </h3>
          <p className={cn(
            "text-gray-600",
            darkMode ? "text-gray-400" : ""
          )}>
            {searchTerm || filterStatus !== 'all'
              ? "Try adjusting your search or filter criteria"
              : "Patient consultations will appear here"
            }
          </p>
        </motion.div>
      )}
    </div>
  );
};

export default DoctorsPage;