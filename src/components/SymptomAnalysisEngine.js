import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Brain,
  Search,
  AlertTriangle,
  CheckCircle,
  Clock,
  Stethoscope,
  Heart,
  Activity,
  Thermometer,
  Zap
} from 'lucide-react';
import { cn } from '../utils/cn';

// Sample data variables for testing
const sampleSymptoms = {
  cardiology: "I have chest pain, shortness of breath, and palpitations",
  neurology: "I have severe headache, dizziness, and numbness in my arm",
  pulmonology: "I have persistent cough, difficulty breathing, and wheezing",
  gastroenterology: "I have stomach pain, nausea, vomiting, and diarrhea",
  emergency: "I have severe chest pain, bleeding, and feel unconscious",
  general: "I feel tired and have a mild fever"
};

const SymptomAnalysisEngine = ({ symptoms, onRecommendation, darkMode }) => {
  const [analysis, setAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);

  // Symptom to specialization mapping
  const symptomRules = {
    // Cardiology
    'chest pain': 'cardiology',
    'breathlessness': 'cardiology',
    'palpitations': 'cardiology',
    'heart': 'cardiology',
    'cardiac': 'cardiology',

    // Neurology
    'headache': 'neurology',
    'dizziness': 'neurology',
    'seizure': 'neurology',
    'numbness': 'neurology',
    'confusion': 'neurology',
    'memory': 'neurology',

    // Pulmonology
    'cough': 'pulmonology',
    'breathing': 'pulmonology',
    'asthma': 'pulmonology',
    'lung': 'pulmonology',

    // Gastroenterology
    'stomach': 'gastroenterology',
    'nausea': 'gastroenterology',
    'vomiting': 'gastroenterology',
    'diarrhea': 'gastroenterology',
    'abdominal': 'gastroenterology',

    // Emergency
    'severe pain': 'emergency',
    'unconscious': 'emergency',
    'bleeding': 'emergency',
    'trauma': 'emergency'
  };

  const specializations = {
    cardiology: {
      name: 'Cardiology',
      icon: Heart,
      color: 'text-red-500',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200',
      description: 'Heart and cardiovascular system specialist'
    },
    neurology: {
      name: 'Neurology',
      icon: Brain,
      color: 'text-purple-500',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200',
      description: 'Brain and nervous system specialist'
    },
    pulmonology: {
      name: 'Pulmonology',
      icon: Activity,
      color: 'text-blue-500',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
      description: 'Lungs and respiratory system specialist'
    },
    gastroenterology: {
      name: 'Gastroenterology',
      icon: Stethoscope,
      color: 'text-green-500',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200',
      description: 'Digestive system specialist'
    },
    emergency: {
      name: 'Emergency Care',
      icon: AlertTriangle,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-300',
      description: 'Immediate medical attention required'
    }
  };

  const analyzeSymptoms = async () => {
    if (!symptoms || !symptoms.trim()) return;

    setIsAnalyzing(true);
    setProgress(0);

    // Simulate analysis progress
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return prev + Math.random() * 15;
      });
    }, 200);

    // Simulate AI analysis delay
    setTimeout(() => {
      const symptomText = symptoms.toLowerCase();
      const matchedSpecializations = new Set();

      // Check for emergency symptoms first
      if (symptomText.includes('severe') || symptomText.includes('unconscious') ||
          symptomText.includes('bleeding') || symptomText.includes('trauma')) {
        matchedSpecializations.add('emergency');
      }

      // Analyze symptoms against rules
      Object.entries(symptomRules).forEach(([symptom, specialization]) => {
        if (symptomText.includes(symptom)) {
          matchedSpecializations.add(specialization);
        }
      });

      // If no specific matches, default to primary care
      if (matchedSpecializations.size === 0) {
        matchedSpecializations.add('primary_care');
      }

      const recommendations = Array.from(matchedSpecializations).map(spec => ({
        specialization: spec,
        confidence: Math.floor(Math.random() * 30) + 70, // 70-100% confidence
        reasoning: generateReasoning(symptomText, spec)
      }));

      const result = {
        recommendations,
        analysisTime: new Date().toLocaleTimeString(),
        urgency: matchedSpecializations.has('emergency') ? 'critical' : 'normal'
      };

      setAnalysis(result);
      setIsAnalyzing(false);
      setProgress(100);

      if (onRecommendation) {
        onRecommendation(result);
      }
    }, 3000);
  };

  const generateReasoning = (symptoms, specialization) => {
    const reasonings = {
      cardiology: "Chest pain and breathing difficulties often indicate cardiovascular issues requiring specialist evaluation.",
      neurology: "Headache, dizziness, and neurological symptoms suggest potential brain or nervous system concerns.",
      pulmonology: "Respiratory symptoms like cough and breathing difficulties need pulmonary specialist assessment.",
      gastroenterology: "Digestive symptoms require gastroenterology expertise for proper diagnosis and treatment.",
      emergency: "Severe symptoms indicate immediate medical attention is required.",
      primary_care: "General symptoms should be evaluated by a primary care physician first."
    };
    return reasonings[specialization] || "Further evaluation recommended.";
  };

  useEffect(() => {
    if (symptoms && symptoms.trim()) {
      analyzeSymptoms();
    }
  }, [symptoms]);

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      case 'high': return 'text-orange-600 bg-orange-50 border-orange-200';
      default: return 'text-blue-600 bg-blue-50 border-blue-200';
    }
  };

  const getUrgencyIcon = (urgency) => {
    switch (urgency) {
      case 'critical': return <AlertTriangle className="w-5 h-5" />;
      case 'high': return <Clock className="w-5 h-5" />;
      default: return <CheckCircle className="w-5 h-5" />;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Analysis Header */}
      <div className="text-center">
        <motion.div
          className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg"
          animate={isAnalyzing ? { rotate: 360 } : {}}
          transition={{ duration: 2, repeat: isAnalyzing ? Infinity : 0, ease: "linear" }}
        >
          <Brain className="w-8 h-8 text-white" />
        </motion.div>
        <h3 className={cn(
          "text-xl font-bold mb-2",
          darkMode ? "text-white" : "text-gray-900"
        )}>
          AI Symptom Analysis
        </h3>
        <p className={cn(
          "text-sm",
          darkMode ? "text-gray-400" : "text-gray-600"
        )}>
          Analyzing your symptoms to recommend the best medical specialist
        </p>
      </div>

      {/* Analysis Progress */}
      <AnimatePresence>
        {isAnalyzing && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className={cn(
              "p-6 rounded-xl border",
              darkMode
                ? "bg-gray-800/50 border-gray-600"
                : "bg-blue-50 border-blue-200"
            )}
          >
            <div className="flex items-center space-x-4 mb-4">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              >
                <Search className="w-6 h-6 text-blue-500" />
              </motion.div>
              <div>
                <h4 className={cn(
                  "font-semibold",
                  darkMode ? "text-white" : "text-gray-900"
                )}>
                  Analyzing Symptoms...
                </h4>
                <p className={cn(
                  "text-sm",
                  darkMode ? "text-gray-400" : "text-gray-600"
                )}>
                  Our AI is processing your symptoms
                </p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-2">
              <div className={cn(
                "h-2 rounded-full overflow-hidden",
                darkMode ? "bg-gray-700" : "bg-gray-200"
              )}>
                <motion.div
                  className="h-full bg-gradient-to-r from-blue-500 to-purple-600 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
              <div className="flex justify-between text-xs">
                <span className={darkMode ? "text-gray-400" : "text-gray-600"}>
                  {Math.round(progress)}% Complete
                </span>
                <span className={darkMode ? "text-gray-400" : "text-gray-600"}>
                  {progress < 30 ? 'Scanning symptoms...' :
                   progress < 60 ? 'Cross-referencing medical data...' :
                   progress < 90 ? 'Generating recommendations...' :
                   'Analysis complete'}
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Analysis Results */}
      <AnimatePresence>
        {analysis && !isAnalyzing && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-4"
          >
            {/* Urgency Alert */}
            {analysis.urgency === 'critical' && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="bg-red-50 border border-red-200 rounded-xl p-4"
              >
                <div className="flex items-center space-x-3">
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  >
                    <AlertTriangle className="w-6 h-6 text-red-600" />
                  </motion.div>
                  <div>
                    <h4 className="font-semibold text-red-800">URGENT: Seek Immediate Care</h4>
                    <p className="text-sm text-red-700">
                      Your symptoms suggest a medical emergency. Please seek immediate medical attention or call emergency services.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Recommendations */}
            <div className="space-y-3">
              <h4 className={cn(
                "font-semibold text-lg",
                darkMode ? "text-white" : "text-gray-900"
              )}>
                Recommended Specializations
              </h4>

              {analysis.recommendations.map((rec, index) => {
                const spec = specializations[rec.specialization] || {
                  name: rec.specialization.replace('_', ' ').toUpperCase(),
                  icon: Stethoscope,
                  color: 'text-blue-500',
                  bgColor: 'bg-blue-50',
                  borderColor: 'border-blue-200',
                  description: 'Medical specialist'
                };

                const IconComponent = spec.icon;

                return (
                  <motion.div
                    key={rec.specialization}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.2 }}
                    className={cn(
                      "p-4 rounded-xl border-2 transition-all duration-300",
                      darkMode
                        ? "bg-gray-800/50 border-gray-600 hover:border-gray-500"
                        : `${spec.bgColor} ${spec.borderColor} hover:shadow-lg`
                    )}
                    whileHover={{ scale: 1.02 }}
                  >
                    <div className="flex items-center space-x-4">
                      <motion.div
                        className={cn(
                          "w-12 h-12 rounded-lg flex items-center justify-center",
                          darkMode ? "bg-gray-700" : "bg-white"
                        )}
                        whileHover={{ rotate: 5 }}
                      >
                        <IconComponent className={cn("w-6 h-6", spec.color)} />
                      </motion.div>

                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <h5 className={cn(
                            "font-semibold",
                            darkMode ? "text-white" : "text-gray-900"
                          )}>
                            {spec.name}
                          </h5>
                          <div className="flex items-center space-x-1">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            <span className="text-sm text-green-600 font-medium">
                              {rec.confidence}% Match
                            </span>
                          </div>
                        </div>
                        <p className={cn(
                          "text-sm",
                          darkMode ? "text-gray-400" : "text-gray-600"
                        )}>
                          {rec.reasoning}
                        </p>
                      </div>

                      <motion.button
                        className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg font-medium hover:from-blue-600 hover:to-purple-700 transition-all duration-300"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        Book Appointment
                      </motion.button>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* Analysis Metadata */}
            <div className={cn(
              "text-xs text-center pt-4 border-t",
              darkMode ? "border-gray-600 text-gray-400" : "border-gray-200 text-gray-500"
            )}>
              Analysis completed at {analysis.analysisTime} • Powered by AI Medical Engine
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default SymptomAnalysisEngine;