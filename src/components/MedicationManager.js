import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Pill,
  Plus,
  Clock,
  Calendar,
  Bell,
  Edit,
  Trash2,
  CheckCircle,
  AlertTriangle,
  Volume2,
  VolumeX,
  Search,
  Filter,
  RefreshCw,
  Zap,
  Shield,
  TrendingUp,
  Lightbulb,
  Activity,
  Heart,
  Brain,
  Apple,
  Timer,
  BarChart3,
  AlertCircle,
  Info
} from 'lucide-react';
import { cn } from '../utils/cn';

const MedicationManager = ({ darkMode }) => {
  const [medications, setMedications] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingMedication, setEditingMedication] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [isListening, setIsListening] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');

  // AI-powered features state
  const [drugInteractions, setDrugInteractions] = useState(null);
  const [selectedMedications, setSelectedMedications] = useState([]);
  const [aiSuggestions, setAiSuggestions] = useState(null);
  const [adherenceStats, setAdherenceStats] = useState(null);
  const [showInteractionsModal, setShowInteractionsModal] = useState(false);
  const [showSuggestionsModal, setShowSuggestionsModal] = useState(false);
  const [showAdherenceModal, setShowAdherenceModal] = useState(false);
  const [loadingAI, setLoadingAI] = useState(false);
  const [selectedMedicationForAI, setSelectedMedicationForAI] = useState(null);

  // Fetch medications from API
  const fetchMedications = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/medications');
      if (response.ok) {
        const data = await response.json();
        // Transform API data to match component format
        const transformedData = data.map(med => ({
          id: med.id,
          name: med.name,
          dosage: med.dosage,
          frequency: med.frequency,
          times: med.times,
          startDate: med.start_date,
          endDate: med.end_date,
          instructions: med.instructions,
          remainingDoses: med.remaining_doses,
          totalDoses: med.total_doses,
          reminders: med.reminders_enabled,
          status: med.status,
          lastTaken: med.last_taken
        }));
        setMedications(transformedData);
      }
    } catch (error) {
      console.error('Error fetching medications:', error);
    }
  };

  useEffect(() => {
    fetchMedications();
  }, []);

  const handleAddMedication = async (medicationData) => {
    try {
      const response = await fetch('http://127.0.0.1:8000/medications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(medicationData),
      });

      if (response.ok) {
        await fetchMedications(); // Refresh the list
        setShowAddForm(false);
      } else {
        console.error('Failed to add medication');
      }
    } catch (error) {
      console.error('Error adding medication:', error);
    }
  };

  const handleUpdateMedication = async (id, updates) => {
    try {
      const response = await fetch(`http://127.0.0.1:8000/medications/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });

      if (response.ok) {
        await fetchMedications(); // Refresh the list
        setEditingMedication(null);
      } else {
        console.error('Failed to update medication');
      }
    } catch (error) {
      console.error('Error updating medication:', error);
    }
  };

  const handleDeleteMedication = async (id) => {
    try {
      const response = await fetch(`http://127.0.0.1:8000/medications/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await fetchMedications(); // Refresh the list
      } else {
        console.error('Failed to delete medication');
      }
    } catch (error) {
      console.error('Error deleting medication:', error);
    }
  };

  const handleMarkTaken = async (id) => {
    try {
      const response = await fetch(`http://127.0.0.1:8000/medications/${id}/mark-taken`, {
        method: 'POST',
      });

      if (response.ok) {
        await fetchMedications(); // Refresh the list
      } else {
        console.error('Failed to mark medication as taken');
      }
    } catch (error) {
      console.error('Error marking medication as taken:', error);
    }
  };

  // AI-powered features functions
  const checkDrugInteractions = async () => {
    if (selectedMedications.length < 2) {
      alert('Please select at least 2 medications to check for interactions');
      return;
    }

    setLoadingAI(true);
    try {
      const medicationNames = selectedMedications.map(id => {
        const med = medications.find(m => m.id === id);
        return med ? med.name : '';
      }).filter(name => name);

      const response = await fetch('http://127.0.0.1:8000/medications/check-interactions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(medicationNames),
      });

      if (response.ok) {
        const data = await response.json();
        setDrugInteractions(data);
        setShowInteractionsModal(true);
      } else {
        console.error('Failed to check drug interactions');
      }
    } catch (error) {
      console.error('Error checking drug interactions:', error);
    } finally {
      setLoadingAI(false);
    }
  };

  const getAISuggestions = async (medicationId) => {
    setLoadingAI(true);
    setSelectedMedicationForAI(medicationId);
    try {
      const response = await fetch(`http://127.0.0.1:8000/medications/${medicationId}/ai-suggestions`);

      if (response.ok) {
        const data = await response.json();
        setAiSuggestions(data);
        setShowSuggestionsModal(true);
      } else {
        console.error('Failed to get AI suggestions');
      }
    } catch (error) {
      console.error('Error getting AI suggestions:', error);
    } finally {
      setLoadingAI(false);
    }
  };

  const getAdherenceStats = async (medicationId) => {
    setLoadingAI(true);
    setSelectedMedicationForAI(medicationId);
    try {
      const response = await fetch(`http://127.0.0.1:8000/medications/${medicationId}/adherence-stats`);

      if (response.ok) {
        const data = await response.json();
        setAdherenceStats(data);
        setShowAdherenceModal(true);
      } else {
        console.error('Failed to get adherence stats');
      }
    } catch (error) {
      console.error('Error getting adherence stats:', error);
    } finally {
      setLoadingAI(false);
    }
  };

  const toggleMedicationSelection = (medicationId) => {
    setSelectedMedications(prev =>
      prev.includes(medicationId)
        ? prev.filter(id => id !== medicationId)
        : [...prev, medicationId]
    );
  };

  const filteredMedications = medications.filter(med => {
    const matchesSearch = med.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || med.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-50 border-green-200';
      case 'low_stock': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'expired': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active': return <CheckCircle className="w-4 h-4" />;
      case 'low_stock': return <AlertTriangle className="w-4 h-4" />;
      case 'expired': return <AlertTriangle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="text-center">
        <motion.div
          className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg"
          whileHover={{ scale: 1.05, rotate: 5 }}
        >
          <Pill className="w-8 h-8 text-white" />
        </motion.div>
        <h3 className={cn(
          "text-xl font-bold mb-2",
          darkMode ? "text-white" : "text-gray-900"
        )}>
          Medication Manager
        </h3>
        <p className={cn(
          "text-sm",
          darkMode ? "text-gray-400" : "text-gray-600"
        )}>
          Track your medications, set reminders, and manage your health
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-4">
        {/* Search */}
        <div className="flex-1 relative">
          <Search className={cn(
            "absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4",
            darkMode ? "text-gray-400" : "text-gray-500"
          )} />
          <input
            type="text"
            placeholder="Search medications..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={cn(
              "w-full pl-10 pr-4 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300",
              darkMode
                ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:ring-blue-400"
                : "border-gray-300 focus:ring-blue-500"
            )}
          />
        </div>

        {/* Filter */}
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className={cn(
            "px-4 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300",
            darkMode
              ? "bg-gray-700 border-gray-600 text-white focus:ring-blue-400"
              : "border-gray-300 focus:ring-blue-500"
          )}
        >
          <option value="all">All Medications</option>
          <option value="active">Active</option>
          <option value="low_stock">Low Stock</option>
          <option value="expired">Expired</option>
        </select>

        {/* Add Button */}
        <motion.button
          onClick={() => setShowAddForm(true)}
          className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-300 flex items-center space-x-2"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Plus className="w-4 h-4" />
          <span>Add Medication</span>
        </motion.button>
      </div>

      {/* AI-Powered Features */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Drug Interaction Checker */}
        <motion.div
          className={cn(
            "p-4 rounded-xl border-2 transition-all duration-300 cursor-pointer",
            darkMode
              ? "bg-gray-800/50 border-gray-600 hover:border-red-400"
              : "bg-white border-gray-200 hover:border-red-400 hover:shadow-lg"
          )}
          whileHover={{ scale: 1.02 }}
          onClick={checkDrugInteractions}
        >
          <div className="flex items-center space-x-3">
            <Shield className="w-8 h-8 text-red-500" />
            <div>
              <h3 className={cn(
                "font-semibold",
                darkMode ? "text-white" : "text-gray-900"
              )}>
                Drug Interactions
              </h3>
              <p className={cn(
                "text-sm",
                darkMode ? "text-gray-400" : "text-gray-600"
              )}>
                Check {selectedMedications.length} selected meds
              </p>
            </div>
          </div>
          {loadingAI && (
            <div className="mt-2">
              <div className="animate-pulse h-2 bg-red-200 rounded"></div>
            </div>
          )}
        </motion.div>

        {/* AI Suggestions */}
        <motion.div
          className={cn(
            "p-4 rounded-xl border-2 transition-all duration-300",
            darkMode
              ? "bg-gray-800/50 border-gray-600"
              : "bg-white border-gray-200"
          )}
        >
          <div className="flex items-center space-x-3">
            <Lightbulb className="w-8 h-8 text-yellow-500" />
            <div>
              <h3 className={cn(
                "font-semibold",
                darkMode ? "text-white" : "text-gray-900"
              )}>
                AI Suggestions
              </h3>
              <p className={cn(
                "text-sm",
                darkMode ? "text-gray-400" : "text-gray-600"
              )}>
                Timing & food guidance
              </p>
            </div>
          </div>
        </motion.div>

        {/* Adherence Tracking */}
        <motion.div
          className={cn(
            "p-4 rounded-xl border-2 transition-all duration-300",
            darkMode
              ? "bg-gray-800/50 border-gray-600"
              : "bg-white border-gray-200"
          )}
        >
          <div className="flex items-center space-x-3">
            <TrendingUp className="w-8 h-8 text-green-500" />
            <div>
              <h3 className={cn(
                "font-semibold",
                darkMode ? "text-white" : "text-gray-900"
              )}>
                Adherence Stats
              </h3>
              <p className={cn(
                "text-sm",
                darkMode ? "text-gray-400" : "text-gray-600"
              )}>
                Track your progress
              </p>
            </div>
          </div>
        </motion.div>

        {/* Side Effects Monitor */}
        <motion.div
          className={cn(
            "p-4 rounded-xl border-2 transition-all duration-300",
            darkMode
              ? "bg-gray-800/50 border-gray-600"
              : "bg-white border-gray-200"
          )}
        >
          <div className="flex items-center space-x-3">
            <Activity className="w-8 h-8 text-orange-500" />
            <div>
              <h3 className={cn(
                "font-semibold",
                darkMode ? "text-white" : "text-gray-900"
              )}>
                Side Effects
              </h3>
              <p className={cn(
                "text-sm",
                darkMode ? "text-gray-400" : "text-gray-600"
              )}>
                Monitor & report
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Voice Commands */}
      <div className={cn(
        "p-4 rounded-xl border",
        darkMode ? "bg-gray-800/50 border-gray-600" : "bg-blue-50 border-blue-200"
      )}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Volume2 className="w-5 h-5 text-blue-500" />
            <div>
              <h4 className={cn(
                "font-medium",
                darkMode ? "text-white" : "text-gray-900"
              )}>
                Voice Commands
              </h4>
              <p className={cn(
                "text-sm",
                darkMode ? "text-gray-400" : "text-gray-600"
              )}>
                Try: "Add medication" or "Mark aspirin as taken"
              </p>
            </div>
          </div>
          <motion.button
            onClick={() => setIsListening(!isListening)}
            className={cn(
              "px-4 py-2 rounded-lg transition-all duration-300 flex items-center space-x-2",
              isListening
                ? 'bg-red-500 text-white hover:bg-red-600'
                : 'bg-blue-500 text-white hover:bg-blue-600'
            )}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {isListening ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span>{isListening ? 'Stop' : 'Start'}</span>
          </motion.button>
        </div>
        {voiceTranscript && (
          <div className="mt-3 p-3 bg-white/50 rounded-lg">
            <p className="text-sm text-gray-700">{voiceTranscript}</p>
          </div>
        )}
      </div>

      {/* Medications List */}
      <div className="space-y-4">
        <AnimatePresence>
          {filteredMedications.map((medication, index) => (
            <motion.div
              key={medication.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: index * 0.1 }}
              className={cn(
                "p-6 rounded-xl border-2 transition-all duration-300",
                darkMode
                  ? "bg-gray-800/50 border-gray-600"
                  : "bg-white border-gray-200 hover:shadow-lg"
              )}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4 flex-1">
                  {/* Selection Checkbox */}
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      checked={selectedMedications.includes(medication.id)}
                      onChange={() => toggleMedicationSelection(medication.id)}
                      className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                    />
                  </div>

                  {/* Medication Icon */}
                  <motion.div
                    className={cn(
                      "w-12 h-12 rounded-lg flex items-center justify-center",
                      darkMode ? "bg-gray-700" : "bg-blue-50"
                    )}
                    whileHover={{ scale: 1.1, rotate: 5 }}
                  >
                    <Pill className="w-6 h-6 text-blue-500" />
                  </motion.div>

                  {/* Medication Details */}
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h4 className={cn(
                        "text-lg font-semibold",
                        darkMode ? "text-white" : "text-gray-900"
                      )}>
                        {medication.name}
                      </h4>
                      <span className={cn(
                        "px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1",
                        getStatusColor(medication.status)
                      )}>
                        {getStatusIcon(medication.status)}
                        <span className="capitalize">
                          {medication.status.replace('_', ' ')}
                        </span>
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                      <div className="space-y-1">
                        <p className={cn(
                          "text-sm",
                          darkMode ? "text-gray-400" : "text-gray-600"
                        )}>
                          <strong>Dosage:</strong> {medication.dosage}
                        </p>
                        <p className={cn(
                          "text-sm",
                          darkMode ? "text-gray-400" : "text-gray-600"
                        )}>
                          <strong>Frequency:</strong> {medication.frequency}
                        </p>
                        <p className={cn(
                          "text-sm",
                          darkMode ? "text-gray-400" : "text-gray-600"
                        )}>
                          <strong>Times:</strong> {medication.times.join(', ')}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <p className={cn(
                          "text-sm",
                          darkMode ? "text-gray-400" : "text-gray-600"
                        )}>
                          <strong>Remaining:</strong> {medication.remainingDoses} doses
                        </p>
                        <p className={cn(
                          "text-sm",
                          darkMode ? "text-gray-400" : "text-gray-600"
                        )}>
                          <strong>Instructions:</strong> {medication.instructions}
                        </p>
                        {medication.lastTaken && (
                          <p className={cn(
                            "text-sm",
                            darkMode ? "text-gray-400" : "text-gray-600"
                          )}>
                            <strong>Last taken:</strong> {new Date(medication.lastTaken).toLocaleString()}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Progress Bar for remaining doses */}
                    <div className="mb-3">
                      <div className="flex justify-between text-xs mb-1">
                        <span className={darkMode ? "text-gray-400" : "text-gray-600"}>
                          Doses Remaining
                        </span>
                        <span className={darkMode ? "text-gray-400" : "text-gray-600"}>
                          {medication.remainingDoses}/{medication.totalDoses}
                        </span>
                      </div>
                      <div className={cn(
                        "h-2 rounded-full overflow-hidden",
                        darkMode ? "bg-gray-700" : "bg-gray-200"
                      )}>
                        <motion.div
                          className="h-full bg-gradient-to-r from-blue-500 to-purple-600 rounded-full"
                          initial={{ width: 0 }}
                          animate={{
                            width: `${(medication.remainingDoses / medication.totalDoses) * 100}%`
                          }}
                          transition={{ duration: 1 }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center space-x-2">
                  <motion.button
                    onClick={() => handleMarkTaken(medication.id)}
                    className="px-3 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-all duration-300 flex items-center space-x-1"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span className="text-sm">Taken</span>
                  </motion.button>

                  {/* AI Action Buttons */}
                  <motion.button
                    onClick={() => getAISuggestions(medication.id)}
                    className={cn(
                      "p-2 rounded-lg transition-all duration-300",
                      darkMode
                        ? "text-yellow-400 hover:text-yellow-300 hover:bg-gray-700"
                        : "text-yellow-600 hover:text-yellow-800 hover:bg-yellow-50"
                    )}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    title="AI Suggestions"
                  >
                    <Lightbulb className="w-4 h-4" />
                  </motion.button>

                  <motion.button
                    onClick={() => getAdherenceStats(medication.id)}
                    className={cn(
                      "p-2 rounded-lg transition-all duration-300",
                      darkMode
                        ? "text-green-400 hover:text-green-300 hover:bg-gray-700"
                        : "text-green-600 hover:text-green-800 hover:bg-green-50"
                    )}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    title="Adherence Stats"
                  >
                    <BarChart3 className="w-4 h-4" />
                  </motion.button>

                  <motion.button
                    onClick={() => setEditingMedication(medication)}
                    className={cn(
                      "p-2 rounded-lg transition-all duration-300",
                      darkMode
                        ? "text-gray-400 hover:text-white hover:bg-gray-700"
                        : "text-gray-600 hover:text-gray-800 hover:bg-gray-100"
                    )}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <Edit className="w-4 h-4" />
                  </motion.button>

                  <motion.button
                    onClick={() => handleDeleteMedication(medication.id)}
                    className="p-2 text-red-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-300"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </motion.button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {filteredMedications.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <Pill className={cn(
              "w-16 h-16 mx-auto mb-4",
              darkMode ? "text-gray-600" : "text-gray-400"
            )} />
            <h4 className={cn(
              "text-lg font-medium mb-2",
              darkMode ? "text-gray-400" : "text-gray-600"
            )}>
              No medications found
            </h4>
            <p className={cn(
              "text-sm",
              darkMode ? "text-gray-500" : "text-gray-500"
            )}>
              {searchTerm || filterStatus !== 'all'
                ? 'Try adjusting your search or filter criteria'
                : 'Add your first medication to get started'
              }
            </p>
          </motion.div>
        )}
      </div>

      {/* Add/Edit Medication Modal */}
      <AnimatePresence>
        {(showAddForm || editingMedication) && (
          <MedicationForm
            medication={editingMedication}
            onSave={editingMedication ? (data) => handleUpdateMedication(editingMedication.id, data) : handleAddMedication}
            onCancel={() => {
              setShowAddForm(false);
              setEditingMedication(null);
            }}
            darkMode={darkMode}
          />
        )}
      </AnimatePresence>

      {/* Drug Interactions Modal */}
      <AnimatePresence>
        {showInteractionsModal && drugInteractions && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowInteractionsModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className={cn(
                "w-full max-w-2xl rounded-3xl shadow-2xl p-6 max-h-[80vh] overflow-y-auto",
                darkMode ? "bg-gray-800" : "bg-white"
              )}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <Shield className="w-8 h-8 text-red-500" />
                  <h3 className={cn(
                    "text-xl font-bold",
                    darkMode ? "text-white" : "text-gray-900"
                  )}>
                    Drug Interaction Analysis
                  </h3>
                </div>
                <button
                  onClick={() => setShowInteractionsModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  ✕
                </button>
              </div>

              {/* Severity Indicator */}
              <div className="mb-6">
                <div className={cn(
                  "inline-flex items-center px-4 py-2 rounded-full text-sm font-medium",
                  drugInteractions.severity === 'major' ? 'bg-red-100 text-red-800' :
                  drugInteractions.severity === 'moderate' ? 'bg-orange-100 text-orange-800' :
                  'bg-green-100 text-green-800'
                )}>
                  <AlertTriangle className="w-4 h-4 mr-2" />
                  Severity: {drugInteractions.severity.toUpperCase()}
                </div>
              </div>

              {/* Interactions List */}
              {drugInteractions.interactions && drugInteractions.interactions.length > 0 && (
                <div className="mb-6">
                  <h4 className={cn(
                    "text-lg font-semibold mb-3",
                    darkMode ? "text-white" : "text-gray-900"
                  )}>
                    Detected Interactions
                  </h4>
                  <div className="space-y-3">
                    {drugInteractions.interactions.map((interaction, index) => (
                      <div key={index} className={cn(
                        "p-4 rounded-lg border",
                        darkMode ? "bg-gray-700 border-gray-600" : "bg-gray-50 border-gray-200"
                      )}>
                        <div className="flex items-center space-x-2 mb-2">
                          <AlertCircle className="w-5 h-5 text-red-500" />
                          <span className="font-medium">
                            {interaction.drugs.join(' + ')}
                          </span>
                          <span className={cn(
                            "px-2 py-1 rounded text-xs",
                            interaction.severity === 'major' ? 'bg-red-100 text-red-800' :
                            interaction.severity === 'moderate' ? 'bg-orange-100 text-orange-800' :
                            'bg-yellow-100 text-yellow-800'
                          )}>
                            {interaction.severity}
                          </span>
                        </div>
                        <p className={cn(
                          "text-sm",
                          darkMode ? "text-gray-300" : "text-gray-700"
                        )}>
                          {interaction.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Warnings */}
              {drugInteractions.warnings && drugInteractions.warnings.length > 0 && (
                <div className="mb-6">
                  <h4 className={cn(
                    "text-lg font-semibold mb-3 flex items-center",
                    darkMode ? "text-white" : "text-gray-900"
                  )}>
                    <AlertTriangle className="w-5 h-5 text-orange-500 mr-2" />
                    Important Warnings
                  </h4>
                  <ul className="space-y-2">
                    {drugInteractions.warnings.map((warning, index) => (
                      <li key={index} className={cn(
                        "flex items-start space-x-2 text-sm",
                        darkMode ? "text-gray-300" : "text-gray-700"
                      )}>
                        <span className="text-orange-500 mt-1">•</span>
                        <span>{warning}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Recommendations */}
              {drugInteractions.recommendations && drugInteractions.recommendations.length > 0 && (
                <div className="mb-6">
                  <h4 className={cn(
                    "text-lg font-semibold mb-3 flex items-center",
                    darkMode ? "text-white" : "text-gray-900"
                  )}>
                    <Info className="w-5 h-5 text-blue-500 mr-2" />
                    Recommendations
                  </h4>
                  <ul className="space-y-2">
                    {drugInteractions.recommendations.map((rec, index) => (
                      <li key={index} className={cn(
                        "flex items-start space-x-2 text-sm",
                        darkMode ? "text-gray-300" : "text-gray-700"
                      )}>
                        <span className="text-blue-500 mt-1">•</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* AI Suggestions Modal */}
      <AnimatePresence>
        {showSuggestionsModal && aiSuggestions && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowSuggestionsModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className={cn(
                "w-full max-w-2xl rounded-3xl shadow-2xl p-6 max-h-[80vh] overflow-y-auto",
                darkMode ? "bg-gray-800" : "bg-white"
              )}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <Lightbulb className="w-8 h-8 text-yellow-500" />
                  <h3 className={cn(
                    "text-xl font-bold",
                    darkMode ? "text-white" : "text-gray-900"
                  )}>
                    AI Medication Guidance
                  </h3>
                </div>
                <button
                  onClick={() => setShowSuggestionsModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  ✕
                </button>
              </div>

              {/* Timing Suggestions */}
              {aiSuggestions.timing_suggestions && (
                <div className="mb-6">
                  <h4 className={cn(
                    "text-lg font-semibold mb-3 flex items-center",
                    darkMode ? "text-white" : "text-gray-900"
                  )}>
                    <Timer className="w-5 h-5 text-blue-500 mr-2" />
                    Timing Suggestions
                  </h4>
                  <div className={cn(
                    "p-4 rounded-lg",
                    darkMode ? "bg-gray-700" : "bg-blue-50"
                  )}>
                    <p className={cn(
                      "text-sm",
                      darkMode ? "text-gray-300" : "text-gray-700"
                    )}>
                      {aiSuggestions.timing_suggestions}
                    </p>
                  </div>
                </div>
              )}

              {/* Food Interactions */}
              {aiSuggestions.food_interactions && (
                <div className="mb-6">
                  <h4 className={cn(
                    "text-lg font-semibold mb-3 flex items-center",
                    darkMode ? "text-white" : "text-gray-900"
                  )}>
                    <Apple className="w-5 h-5 text-green-500 mr-2" />
                    Food Interactions
                  </h4>
                  <div className={cn(
                    "p-4 rounded-lg",
                    darkMode ? "bg-gray-700" : "bg-green-50"
                  )}>
                    <p className={cn(
                      "text-sm",
                      darkMode ? "text-gray-300" : "text-gray-700"
                    )}>
                      {aiSuggestions.food_interactions}
                    </p>
                  </div>
                </div>
              )}

              {/* Lifestyle Recommendations */}
              {aiSuggestions.lifestyle_recommendations && (
                <div className="mb-6">
                  <h4 className={cn(
                    "text-lg font-semibold mb-3 flex items-center",
                    darkMode ? "text-white" : "text-gray-900"
                  )}>
                    <Heart className="w-5 h-5 text-pink-500 mr-2" />
                    Lifestyle Recommendations
                  </h4>
                  <div className={cn(
                    "p-4 rounded-lg",
                    darkMode ? "bg-gray-700" : "bg-pink-50"
                  )}>
                    <p className={cn(
                      "text-sm",
                      darkMode ? "text-gray-300" : "text-gray-700"
                    )}>
                      {aiSuggestions.lifestyle_recommendations}
                    </p>
                  </div>
                </div>
              )}

              {/* Side Effects */}
              {aiSuggestions.side_effects && (
                <div className="mb-6">
                  <h4 className={cn(
                    "text-lg font-semibold mb-3 flex items-center",
                    darkMode ? "text-white" : "text-gray-900"
                  )}>
                    <Activity className="w-5 h-5 text-orange-500 mr-2" />
                    Common Side Effects to Monitor
                  </h4>
                  <div className={cn(
                    "p-4 rounded-lg",
                    darkMode ? "bg-gray-700" : "bg-orange-50"
                  )}>
                    <p className={cn(
                      "text-sm",
                      darkMode ? "text-gray-300" : "text-gray-700"
                    )}>
                      {aiSuggestions.side_effects}
                    </p>
                  </div>
                </div>
              )}

              {/* When to Contact Doctor */}
              {aiSuggestions.when_to_contact_doctor && (
                <div className="mb-6">
                  <h4 className={cn(
                    "text-lg font-semibold mb-3 flex items-center",
                    darkMode ? "text-white" : "text-gray-900"
                  )}>
                    <AlertTriangle className="w-5 h-5 text-red-500 mr-2" />
                    When to Contact Your Doctor
                  </h4>
                  <div className={cn(
                    "p-4 rounded-lg border-2",
                    darkMode ? "bg-gray-700 border-red-400" : "bg-red-50 border-red-200"
                  )}>
                    <p className={cn(
                      "text-sm",
                      darkMode ? "text-gray-300" : "text-red-800"
                    )}>
                      {aiSuggestions.when_to_contact_doctor}
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Adherence Stats Modal */}
      <AnimatePresence>
        {showAdherenceModal && adherenceStats && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowAdherenceModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className={cn(
                "w-full max-w-2xl rounded-3xl shadow-2xl p-6 max-h-[80vh] overflow-y-auto",
                darkMode ? "bg-gray-800" : "bg-white"
              )}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <BarChart3 className="w-8 h-8 text-green-500" />
                  <div>
                    <h3 className={cn(
                      "text-xl font-bold",
                      darkMode ? "text-white" : "text-gray-900"
                    )}>
                      Medication Adherence
                    </h3>
                    <p className={cn(
                      "text-sm",
                      darkMode ? "text-gray-400" : "text-gray-600"
                    )}>
                      {adherenceStats.medication_name}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowAdherenceModal(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  ✕
                </button>
              </div>

              {/* Overall Adherence */}
              <div className="mb-6">
                <h4 className={cn(
                  "text-lg font-semibold mb-3",
                  darkMode ? "text-white" : "text-gray-900"
                )}>
                  Overall Adherence
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className={cn(
                    "p-4 rounded-lg text-center",
                    darkMode ? "bg-gray-700" : "bg-blue-50"
                  )}>
                    <div className="text-3xl font-bold text-blue-600">
                      {adherenceStats.overall_adherence.rate}%
                    </div>
                    <div className={cn(
                      "text-sm",
                      darkMode ? "text-gray-300" : "text-gray-600"
                    )}>
                      {adherenceStats.overall_adherence.taken}/{adherenceStats.overall_adherence.total} doses
                    </div>
                  </div>
                  <div className={cn(
                    "p-4 rounded-lg text-center",
                    darkMode ? "bg-gray-700" : "bg-green-50"
                  )}>
                    <div className="text-3xl font-bold text-green-600">
                      {adherenceStats.weekly_adherence.rate}%
                    </div>
                    <div className={cn(
                      "text-sm",
                      darkMode ? "text-gray-300" : "text-gray-600"
                    )}>
                      This week
                    </div>
                  </div>
                </div>
              </div>

              {/* Current Streak */}
              <div className="mb-6">
                <h4 className={cn(
                  "text-lg font-semibold mb-3",
                  darkMode ? "text-white" : "text-gray-900"
                )}>
                  Current Streak
                </h4>
                <div className={cn(
                  "p-4 rounded-lg text-center",
                  darkMode ? "bg-gray-700" : "bg-purple-50"
                )}>
                  <div className="text-4xl font-bold text-purple-600">
                    {adherenceStats.streaks.current}
                  </div>
                  <div className={cn(
                    "text-sm",
                    darkMode ? "text-gray-300" : "text-gray-600"
                  )}>
                    consecutive days
                  </div>
                </div>
              </div>

              {/* Insights */}
              {adherenceStats.insights && adherenceStats.insights.length > 0 && (
                <div className="mb-6">
                  <h4 className={cn(
                    "text-lg font-semibold mb-3 flex items-center",
                    darkMode ? "text-white" : "text-gray-900"
                  )}>
                    <Brain className="w-5 h-5 text-purple-500 mr-2" />
                    AI Insights
                  </h4>
                  <div className="space-y-2">
                    {adherenceStats.insights.map((insight, index) => (
                      <div key={index} className={cn(
                        "p-3 rounded-lg flex items-start space-x-2",
                        darkMode ? "bg-gray-700" : "bg-purple-50"
                      )}>
                        <Lightbulb className="w-4 h-4 text-purple-500 mt-1 flex-shrink-0" />
                        <p className={cn(
                          "text-sm",
                          darkMode ? "text-gray-300" : "text-gray-700"
                        )}>
                          {insight}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recommendations */}
              {adherenceStats.recommendations && adherenceStats.recommendations.length > 0 && (
                <div className="mb-6">
                  <h4 className={cn(
                    "text-lg font-semibold mb-3 flex items-center",
                    darkMode ? "text-white" : "text-gray-900"
                  )}>
                    <Info className="w-5 h-5 text-blue-500 mr-2" />
                    Recommendations
                  </h4>
                  <ul className="space-y-2">
                    {adherenceStats.recommendations.map((rec, index) => (
                      <li key={index} className={cn(
                        "flex items-start space-x-2 text-sm",
                        darkMode ? "text-gray-300" : "text-gray-700"
                      )}>
                        <span className="text-blue-500 mt-1">•</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// Medication Form Component
const MedicationForm = ({ medication, onSave, onCancel, darkMode }) => {
  const [formData, setFormData] = useState({
    name: medication?.name || '',
    dosage: medication?.dosage || '',
    frequency: medication?.frequency || 'Once daily',
    times: medication?.times || ['08:00'],
    startDate: medication?.startDate || new Date().toISOString().split('T')[0],
    endDate: medication?.endDate || '',
    instructions: medication?.instructions || '',
    totalDoses: medication?.totalDoses || 30,
    reminders: medication?.reminders ?? true
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...formData,
      remainingDoses: medication?.remainingDoses || formData.totalDoses
    });
  };

  const addTime = () => {
    setFormData(prev => ({
      ...prev,
      times: [...prev.times, '08:00']
    }));
  };

  const removeTime = (index) => {
    setFormData(prev => ({
      ...prev,
      times: prev.times.filter((_, i) => i !== index)
    }));
  };

  const updateTime = (index, time) => {
    setFormData(prev => ({
      ...prev,
      times: prev.times.map((t, i) => i === index ? time : t)
    }));
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onCancel}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className={cn(
          "w-full max-w-md rounded-3xl shadow-2xl p-6",
          darkMode ? "bg-gray-800" : "bg-white"
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className={cn(
          "text-xl font-bold mb-6",
          darkMode ? "text-white" : "text-gray-900"
        )}>
          {medication ? 'Edit Medication' : 'Add New Medication'}
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className={cn(
              "block text-sm font-medium mb-2",
              darkMode ? "text-gray-300" : "text-gray-700"
            )}>
              Medication Name
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              className={cn(
                "w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300",
                darkMode
                  ? "bg-gray-700 border-gray-600 text-white focus:ring-blue-400"
                  : "border-gray-300 focus:ring-blue-500"
              )}
              placeholder="e.g., Aspirin"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={cn(
                "block text-sm font-medium mb-2",
                darkMode ? "text-gray-300" : "text-gray-700"
              )}>
                Dosage
              </label>
              <input
                type="text"
                required
                value={formData.dosage}
                onChange={(e) => setFormData(prev => ({ ...prev, dosage: e.target.value }))}
                className={cn(
                  "w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300",
                  darkMode
                    ? "bg-gray-700 border-gray-600 text-white focus:ring-blue-400"
                    : "border-gray-300 focus:ring-blue-500"
                )}
                placeholder="e.g., 10mg"
              />
            </div>

            <div>
              <label className={cn(
                "block text-sm font-medium mb-2",
                darkMode ? "text-gray-300" : "text-gray-700"
              )}>
                Total Doses
              </label>
              <input
                type="number"
                required
                min="1"
                value={formData.totalDoses}
                onChange={(e) => setFormData(prev => ({ ...prev, totalDoses: parseInt(e.target.value) }))}
                className={cn(
                  "w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300",
                  darkMode
                    ? "bg-gray-700 border-gray-600 text-white focus:ring-blue-400"
                    : "border-gray-300 focus:ring-blue-500"
                )}
              />
            </div>
          </div>

          <div>
            <label className={cn(
              "block text-sm font-medium mb-2",
              darkMode ? "text-gray-300" : "text-gray-700"
            )}>
              Frequency
            </label>
            <select
              value={formData.frequency}
              onChange={(e) => setFormData(prev => ({ ...prev, frequency: e.target.value }))}
              className={cn(
                "w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300",
                darkMode
                  ? "bg-gray-700 border-gray-600 text-white focus:ring-blue-400"
                  : "border-gray-300 focus:ring-blue-500"
              )}
            >
              <option value="Once daily">Once daily</option>
              <option value="Twice daily">Twice daily</option>
              <option value="Three times daily">Three times daily</option>
              <option value="Four times daily">Four times daily</option>
              <option value="As needed">As needed</option>
            </select>
          </div>

          <div>
            <label className={cn(
              "block text-sm font-medium mb-2",
              darkMode ? "text-gray-300" : "text-gray-700"
            )}>
              Reminder Times
            </label>
            <div className="space-y-2">
              {formData.times.map((time, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <input
                    type="time"
                    value={time}
                    onChange={(e) => updateTime(index, e.target.value)}
                    className={cn(
                      "flex-1 px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300",
                      darkMode
                        ? "bg-gray-700 border-gray-600 text-white focus:ring-blue-400"
                        : "border-gray-300 focus:ring-blue-500"
                    )}
                  />
                  {formData.times.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeTime(index)}
                      className="p-2 text-red-500 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
              {formData.times.length < 4 && (
                <button
                  type="button"
                  onClick={addTime}
                  className="text-blue-500 hover:text-blue-600 text-sm flex items-center space-x-1"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add time</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={cn(
                "block text-sm font-medium mb-2",
                darkMode ? "text-gray-300" : "text-gray-700"
              )}>
                Start Date
              </label>
              <input
                type="date"
                required
                value={formData.startDate}
                onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                className={cn(
                  "w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300",
                  darkMode
                    ? "bg-gray-700 border-gray-600 text-white focus:ring-blue-400"
                    : "border-gray-300 focus:ring-blue-500"
                )}
              />
            </div>

            <div>
              <label className={cn(
                "block text-sm font-medium mb-2",
                darkMode ? "text-gray-300" : "text-gray-700"
              )}>
                End Date (Optional)
              </label>
              <input
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
                className={cn(
                  "w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300",
                  darkMode
                    ? "bg-gray-700 border-gray-600 text-white focus:ring-blue-400"
                    : "border-gray-300 focus:ring-blue-500"
                )}
              />
            </div>
          </div>

          <div>
            <label className={cn(
              "block text-sm font-medium mb-2",
              darkMode ? "text-gray-300" : "text-gray-700"
            )}>
              Instructions
            </label>
            <textarea
              value={formData.instructions}
              onChange={(e) => setFormData(prev => ({ ...prev, instructions: e.target.value }))}
              className={cn(
                "w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300",
                darkMode
                  ? "bg-gray-700 border-gray-600 text-white focus:ring-blue-400"
                  : "border-gray-300 focus:ring-blue-500"
              )}
              rows="3"
              placeholder="e.g., Take with food, avoid alcohol"
            />
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="reminders"
              checked={formData.reminders}
              onChange={(e) => setFormData(prev => ({ ...prev, reminders: e.target.checked }))}
              className="rounded"
            />
            <label htmlFor="reminders" className={cn(
              "text-sm font-medium",
              darkMode ? "text-gray-300" : "text-gray-700"
            )}>
              Enable reminders
            </label>
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className={cn(
                "flex-1 px-4 py-2 rounded-lg font-medium transition-all duration-300",
                darkMode
                  ? "bg-gray-700 text-gray-300 hover:bg-gray-600"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"
              )}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-300 font-medium"
            >
              {medication ? 'Update' : 'Add'} Medication
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default MedicationManager;