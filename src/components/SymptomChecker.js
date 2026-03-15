import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Stethoscope,
  AlertTriangle,
  CheckCircle,
  ChevronRight,
  ChevronLeft,
  Clock,
  Shield,
  Activity,
  Heart,
  Brain,
  Pill,
  Thermometer,
  Zap,
  Info,
  ArrowRight,
  Calendar,
  User,
  BarChart3
} from 'lucide-react';
import { cn } from '../utils/cn';

const SymptomChecker = ({ darkMode, onAssessmentComplete }) => {
  const [currentStep, setCurrentStep] = useState('selection'); // selection, assessment, results
  const [selectedQuestionnaire, setSelectedQuestionnaire] = useState(null);
  const [questionnaires, setQuestionnaires] = useState([]);
  const [currentAssessment, setCurrentAssessment] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [responses, setResponses] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [assessmentResults, setAssessmentResults] = useState(null);

  useEffect(() => {
    fetchQuestionnaires();
  }, []);

  const fetchQuestionnaires = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://127.0.0.1:8000/questionnaires');
      const data = await response.json();
      setQuestionnaires(data);
    } catch (err) {
      setError('Failed to load questionnaires. Please try again.');
      console.error('Failed to fetch questionnaires:', err);
    } finally {
      setLoading(false);
    }
  };

  const startAssessment = async (questionnaire) => {
    try {
      setLoading(true);
      const response = await fetch('http://127.0.0.1:8000/symptom-assessments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          questionnaire_id: questionnaire.id,
          user_id: 'default'
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to start assessment');
      }

      const assessment = await response.json();
      setCurrentAssessment(assessment);
      setSelectedQuestionnaire(questionnaire);
      setCurrentStep('assessment');
      setCurrentQuestionIndex(0);
      setResponses({});
    } catch (err) {
      setError('Failed to start assessment. Please try again.');
      console.error('Failed to start assessment:', err);
    } finally {
      setLoading(false);
    }
  };

  const submitAssessment = async () => {
    try {
      setLoading(true);
      const responseData = Object.entries(responses).map(([questionId, response]) => ({
        question_id: questionId,
        response_value: response,
        response_metadata: {}
      }));

      const response = await fetch(`http://127.0.0.1:8000/symptom-assessments/${currentAssessment.id}/submit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ responses: responseData }),
      });

      if (!response.ok) {
        throw new Error('Failed to submit assessment');
      }

      const results = await response.json();
      setAssessmentResults(results);

      // Fetch detailed risk assessment
      const riskResponse = await fetch(`http://127.0.0.1:8000/symptom-assessments/${currentAssessment.id}/risk-assessment`);
      if (riskResponse.ok) {
        const riskData = await riskResponse.json();
        setAssessmentResults(prev => ({ ...prev, risk_assessment: riskData }));
      }

      setCurrentStep('results');

      // Notify parent component
      if (onAssessmentComplete) {
        onAssessmentComplete(results);
      }
    } catch (err) {
      setError('Failed to submit assessment. Please try again.');
      console.error('Failed to submit assessment:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleResponse = (questionId, response) => {
    setResponses(prev => ({
      ...prev,
      [questionId]: response
    }));
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < selectedQuestionnaire.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      submitAssessment();
    }
  };

  const prevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const canProceed = () => {
    const currentQuestion = selectedQuestionnaire?.questions[currentQuestionIndex];
    if (!currentQuestion) return false;

    const response = responses[currentQuestion.id];
    return response !== undefined && response !== '';
  };

  const getRiskColor = (level) => {
    switch (level) {
      case 'critical': return 'text-red-600 bg-red-100 border-red-200';
      case 'high': return 'text-orange-600 bg-orange-100 border-orange-200';
      case 'medium': return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-100 border-green-200';
      default: return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const getRiskIcon = (level) => {
    switch (level) {
      case 'critical': return <AlertTriangle className="w-5 h-5" />;
      case 'high': return <AlertTriangle className="w-5 h-5" />;
      case 'medium': return <Info className="w-5 h-5" />;
      case 'low': return <CheckCircle className="w-5 h-5" />;
      default: return <Info className="w-5 h-5" />;
    }
  };

  const renderQuestionnaireSelection = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="text-center mb-8">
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
          <Stethoscope className="w-8 h-8 text-white" />
        </motion.div>
        <h2 className={cn(
          "text-2xl font-bold mb-2",
          darkMode ? "text-white" : "text-gray-900"
        )}>
          Symptom Assessment
        </h2>
        <p className={cn(
          "text-lg",
          darkMode ? "text-gray-300" : "text-gray-600"
        )}>
          Choose an assessment type to get started
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full"
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {questionnaires.map((questionnaire, index) => (
            <motion.div
              key={questionnaire.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={cn(
                "backdrop-blur-lg rounded-3xl p-6 shadow-2xl border cursor-pointer transition-all duration-300",
                darkMode
                  ? "bg-gray-800/90 border-gray-600/70 hover:border-blue-400"
                  : "bg-white/90 border-white/50 hover:shadow-xl"
              )}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => startAssessment(questionnaire)}
            >
              <div className="flex items-center space-x-4 mb-4">
                <motion.div
                  className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center"
                  whileHover={{ rotate: 5 }}
                >
                  {questionnaire.category === 'cardiovascular' ? (
                    <Heart className="w-6 h-6 text-white" />
                  ) : questionnaire.category === 'general' ? (
                    <Activity className="w-6 h-6 text-white" />
                  ) : (
                    <Stethoscope className="w-6 h-6 text-white" />
                  )}
                </motion.div>
                <div>
                  <h3 className={cn(
                    "text-lg font-semibold",
                    darkMode ? "text-white" : "text-gray-900"
                  )}>
                    {questionnaire.name}
                  </h3>
                  <p className={cn(
                    "text-sm",
                    darkMode ? "text-gray-400" : "text-gray-600"
                  )}>
                    {questionnaire.questions?.length || 0} questions
                  </p>
                </div>
              </div>
              <p className={cn(
                "text-sm mb-4",
                darkMode ? "text-gray-300" : "text-gray-700"
              )}>
                {questionnaire.description}
              </p>
              <div className="flex items-center justify-between">
                <span className={cn(
                  "text-xs px-2 py-1 rounded-full",
                  darkMode ? "bg-gray-700 text-gray-300" : "bg-gray-100 text-gray-600"
                )}>
                  {questionnaire.category}
                </span>
                <ArrowRight className="w-5 h-5 text-blue-500" />
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {error && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-red-50 border border-red-200 rounded-lg p-4"
        >
          <p className="text-red-600">{error}</p>
        </motion.div>
      )}
    </motion.div>
  );

  const renderAssessment = () => {
    const currentQuestion = selectedQuestionnaire.questions[currentQuestionIndex];
    const progress = ((currentQuestionIndex + 1) / selectedQuestionnaire.questions.length) * 100;

    return (
      <motion.div
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -50 }}
        className="space-y-6"
      >
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className={cn(
              "text-sm font-medium",
              darkMode ? "text-gray-300" : "text-gray-700"
            )}>
              Question {currentQuestionIndex + 1} of {selectedQuestionnaire.questions.length}
            </span>
            <span className={cn(
              "text-sm",
              darkMode ? "text-gray-400" : "text-gray-600"
            )}>
              {Math.round(progress)}% Complete
            </span>
          </div>
          <div className={cn(
            "w-full h-2 rounded-full",
            darkMode ? "bg-gray-700" : "bg-gray-200"
          )}>
            <motion.div
              className="h-full bg-gradient-to-r from-blue-500 to-purple-600 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>

        {/* Question Card */}
        <motion.div
          key={currentQuestion.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={cn(
            "backdrop-blur-lg rounded-3xl p-8 shadow-2xl border",
            darkMode
              ? "bg-gray-800/90 border-gray-600/70"
              : "bg-white/90 border-white/50"
          )}
        >
          <div className="mb-6">
            <h3 className={cn(
              "text-xl font-semibold mb-2",
              darkMode ? "text-white" : "text-gray-900"
            )}>
              {currentQuestion.question_text}
            </h3>
            {currentQuestion.category && (
              <span className={cn(
                "text-xs px-2 py-1 rounded-full",
                darkMode ? "bg-gray-700 text-gray-300" : "bg-gray-100 text-gray-600"
              )}>
                {currentQuestion.category}
              </span>
            )}
          </div>

          {/* Answer Options */}
          <div className="space-y-3">
            {currentQuestion.question_type === 'yes_no' && (
              <div className="flex space-x-4">
                {['Yes', 'No'].map((option) => (
                  <motion.button
                    key={option}
                    onClick={() => handleResponse(currentQuestion.id, option)}
                    className={cn(
                      "px-6 py-3 rounded-xl font-medium transition-all duration-300 flex-1",
                      responses[currentQuestion.id] === option
                        ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg"
                        : darkMode
                          ? "bg-gray-700 text-gray-300 hover:bg-gray-600"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    )}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {option}
                  </motion.button>
                ))}
              </div>
            )}

            {currentQuestion.question_type === 'multiple_choice' && (
              <div className="space-y-2">
                {currentQuestion.options.map((option, index) => (
                  <motion.button
                    key={index}
                    onClick={() => handleResponse(currentQuestion.id, option)}
                    className={cn(
                      "w-full p-4 rounded-xl text-left transition-all duration-300",
                      responses[currentQuestion.id] === option
                        ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg"
                        : darkMode
                          ? "bg-gray-700 text-gray-300 hover:bg-gray-600"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    )}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                  >
                    {option}
                  </motion.button>
                ))}
              </div>
            )}

            {currentQuestion.question_type === 'scale' && (
              <div className="space-y-2">
                {currentQuestion.options.map((option, index) => (
                  <motion.button
                    key={index}
                    onClick={() => handleResponse(currentQuestion.id, option)}
                    className={cn(
                      "w-full p-4 rounded-xl text-left transition-all duration-300",
                      responses[currentQuestion.id] === option
                        ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg"
                        : darkMode
                          ? "bg-gray-700 text-gray-300 hover:bg-gray-600"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    )}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                  >
                    {option}
                  </motion.button>
                ))}
              </div>
            )}

            {currentQuestion.question_type === 'text' && (
              <textarea
                value={responses[currentQuestion.id] || ''}
                onChange={(e) => handleResponse(currentQuestion.id, e.target.value)}
                className={cn(
                  "w-full px-4 py-3 rounded-xl border-2 transition-all duration-300",
                  darkMode
                    ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-400"
                    : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-500 focus:border-blue-500"
                )}
                rows={4}
                placeholder="Please describe..."
              />
            )}

            {currentQuestion.question_type === 'number' && (
              <input
                type="number"
                value={responses[currentQuestion.id] || ''}
                onChange={(e) => handleResponse(currentQuestion.id, e.target.value)}
                className={cn(
                  "w-full px-4 py-3 rounded-xl border-2 transition-all duration-300",
                  darkMode
                    ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:border-blue-400"
                    : "bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-500 focus:border-blue-500"
                )}
                placeholder="Enter a number..."
              />
            )}
          </div>
        </motion.div>

        {/* Navigation */}
        <div className="flex justify-between">
          <motion.button
            onClick={prevQuestion}
            disabled={currentQuestionIndex === 0}
            className={cn(
              "px-6 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center space-x-2",
              currentQuestionIndex === 0
                ? "opacity-50 cursor-not-allowed"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            )}
            whileHover={currentQuestionIndex > 0 ? { scale: 1.05 } : {}}
            whileTap={currentQuestionIndex > 0 ? { scale: 0.95 } : {}}
          >
            <ChevronLeft className="w-5 h-5" />
            <span>Previous</span>
          </motion.button>

          <motion.button
            onClick={nextQuestion}
            disabled={!canProceed() || loading}
            className={cn(
              "px-6 py-3 rounded-xl font-semibold text-white transition-all duration-300 flex items-center space-x-2",
              canProceed() && !loading
                ? "bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 shadow-lg"
                : "bg-gray-400 cursor-not-allowed"
            )}
            whileHover={canProceed() && !loading ? { scale: 1.05 } : {}}
            whileTap={canProceed() && !loading ? { scale: 0.95 } : {}}
          >
            {loading ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
              />
            ) : currentQuestionIndex === selectedQuestionnaire.questions.length - 1 ? (
              <>
                <span>Complete Assessment</span>
                <CheckCircle className="w-5 h-5" />
              </>
            ) : (
              <>
                <span>Next</span>
                <ChevronRight className="w-5 h-5" />
              </>
            )}
          </motion.button>
        </div>
      </motion.div>
    );
  };

  const renderResults = () => (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="space-y-6"
    >
      {/* Results Header */}
      <div className="text-center mb-8">
        <motion.div
          className={cn(
            "w-20 h-20 mx-auto mb-4 rounded-2xl flex items-center justify-center shadow-lg",
            getRiskColor(assessmentResults?.risk_level)
          )}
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
          {getRiskIcon(assessmentResults?.risk_level)}
        </motion.div>
        <h2 className={cn(
          "text-3xl font-bold mb-2",
          darkMode ? "text-white" : "text-gray-900"
        )}>
          Assessment Complete
        </h2>
        <p className={cn(
          "text-lg",
          darkMode ? "text-gray-300" : "text-gray-600"
        )}>
          Your symptom assessment has been analyzed
        </p>
      </div>

      {/* Risk Level Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className={cn(
          "backdrop-blur-lg rounded-3xl p-6 shadow-2xl border",
          darkMode
            ? "bg-gray-800/90 border-gray-600/70"
            : "bg-white/90 border-white/50"
        )}
      >
        <div className="text-center mb-6">
          <h3 className={cn(
            "text-xl font-semibold mb-2",
            darkMode ? "text-white" : "text-gray-900"
          )}>
            Risk Assessment
          </h3>
          <div className={cn(
            "inline-flex items-center space-x-2 px-4 py-2 rounded-full text-sm font-semibold",
            getRiskColor(assessmentResults?.risk_level)
          )}>
            {getRiskIcon(assessmentResults?.risk_level)}
            <span className="capitalize">{assessmentResults?.risk_level} Risk</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="text-center">
            <div className={cn(
              "text-2xl font-bold",
              darkMode ? "text-white" : "text-gray-900"
            )}>
              {assessmentResults?.total_score?.toFixed(1)}
            </div>
            <div className={cn(
              "text-sm",
              darkMode ? "text-gray-400" : "text-gray-600"
            )}>
              Risk Score
            </div>
          </div>
          <div className="text-center">
            <div className={cn(
              "text-2xl font-bold",
              darkMode ? "text-white" : "text-gray-900"
            )}>
              {assessmentResults?.risk_assessment?.confidence_score ?
                `${(assessmentResults.risk_assessment.confidence_score * 100).toFixed(0)}%` : 'N/A'}
            </div>
            <div className={cn(
              "text-sm",
              darkMode ? "text-gray-400" : "text-gray-600"
            )}>
              AI Confidence
            </div>
          </div>
          <div className="text-center">
            <div className={cn(
              "text-2xl font-bold",
              darkMode ? "text-white" : "text-gray-900"
            )}>
              {assessmentResults?.risk_assessment?.urgency_level === 'immediate' ? 'Now' :
               assessmentResults?.risk_assessment?.urgency_level === 'within_24h' ? '24h' :
               assessmentResults?.risk_assessment?.urgency_level === 'within_week' ? '1 Week' : 'Routine'}
            </div>
            <div className={cn(
              "text-sm",
              darkMode ? "text-gray-400" : "text-gray-600"
            )}>
              Recommended Action
            </div>
          </div>
        </div>
      </motion.div>

      {/* AI Analysis */}
      {assessmentResults?.ai_analysis && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className={cn(
            "backdrop-blur-lg rounded-3xl p-6 shadow-2xl border",
            darkMode
              ? "bg-gray-800/90 border-gray-600/70"
              : "bg-white/90 border-white/50"
          )}
        >
          <h3 className={cn(
            "text-lg font-semibold mb-4 flex items-center space-x-2",
            darkMode ? "text-white" : "text-gray-900"
          )}>
            <Brain className="w-5 h-5" />
            <span>AI Analysis</span>
          </h3>
          <p className={cn(
            "text-sm mb-4",
            darkMode ? "text-gray-300" : "text-gray-700"
          )}>
            {assessmentResults.ai_analysis.analysis}
          </p>
          {assessmentResults.ai_analysis.potential_conditions && (
            <div className="mb-4">
              <h4 className={cn(
                "text-sm font-medium mb-2",
                darkMode ? "text-gray-300" : "text-gray-700"
              )}>
                Potential Conditions:
              </h4>
              <ul className="text-sm text-gray-600 space-y-1">
                {assessmentResults.ai_analysis.potential_conditions.map((condition, index) => (
                  <li key={index} className="flex items-center space-x-2">
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                    <span>{condition}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </motion.div>
      )}

      {/* Recommendations */}
      {assessmentResults?.recommendations && assessmentResults.recommendations.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className={cn(
            "backdrop-blur-lg rounded-3xl p-6 shadow-2xl border",
            darkMode
              ? "bg-gray-800/90 border-gray-600/70"
              : "bg-white/90 border-white/50"
          )}
        >
          <h3 className={cn(
            "text-lg font-semibold mb-4 flex items-center space-x-2",
            darkMode ? "text-white" : "text-gray-900"
          )}>
            <CheckCircle className="w-5 h-5" />
            <span>Recommendations</span>
          </h3>
          <ul className="space-y-2">
            {assessmentResults.recommendations.map((rec, index) => (
              <motion.li
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.8 + index * 0.1 }}
                className={cn(
                  "flex items-start space-x-3 p-3 rounded-lg",
                  darkMode ? "bg-gray-700/50" : "bg-gray-50"
                )}
              >
                <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                <span className={cn(
                  "text-sm",
                  darkMode ? "text-gray-300" : "text-gray-700"
                )}>
                  {rec}
                </span>
              </motion.li>
            ))}
          </ul>
        </motion.div>
      )}

      {/* Action Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.0 }}
        className="flex flex-col sm:flex-row gap-4 justify-center"
      >
        <motion.button
          onClick={() => setCurrentStep('selection')}
          className={cn(
            "px-6 py-3 rounded-xl font-semibold transition-all duration-300 flex items-center justify-center space-x-2",
            darkMode
              ? "bg-gray-700 text-gray-300 hover:bg-gray-600"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300"
          )}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Stethoscope className="w-5 h-5" />
          <span>Take Another Assessment</span>
        </motion.button>

        {assessmentResults?.risk_level !== 'low' && assessmentResults?.risk_level !== 'minimal' && (
          <motion.button
            className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-semibold hover:from-blue-600 hover:to-purple-700 transition-all duration-300 flex items-center justify-center space-x-2 shadow-lg"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Calendar className="w-5 h-5" />
            <span>Book Appointment</span>
          </motion.button>
        )}
      </motion.div>
    </motion.div>
  );

  return (
    <div className="max-w-4xl mx-auto p-6">
      <AnimatePresence mode="wait">
        {currentStep === 'selection' && renderQuestionnaireSelection()}
        {currentStep === 'assessment' && renderAssessment()}
        {currentStep === 'results' && renderResults()}
      </AnimatePresence>
    </div>
  );
};

export default SymptomChecker;