import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Bot, User, Sparkles, Clock, Volume2, VolumeX } from 'lucide-react';
import { cn } from '../utils/cn';

const ChatMessage = ({ message }) => {
  const isUser = message.type === 'user';
  const isAI = message.type === 'ai';
  const [isSpeaking, setIsSpeaking] = useState(false);

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const formatDate = (timestamp) => {
    const today = new Date();
    const messageDate = new Date(timestamp);
    const isToday = messageDate.toDateString() === today.toDateString();
    
    if (isToday) {
      return 'Today';
    } else {
      return messageDate.toLocaleDateString();
    }
  };

  const speakMessage = () => {
    if (!('speechSynthesis' in window)) {
      alert('Text-to-speech is not supported in your browser');
      return;
    }

    // Extract only the main content without disclaimers
    let textToSpeak = message.content.split('\n\n**Disclaimer:**')[0].trim();
    
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.volume = 1;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "flex items-start space-x-3 mb-6",
        isUser && "flex-row-reverse space-x-reverse"
      )}
    >
      {/* Avatar */}
      <div className={cn(
        "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center",
        isUser 
          ? "bg-gradient-to-r from-primary-500 to-primary-600" 
          : "bg-gradient-to-r from-ai-500 to-ai-600"
      )}>
        {isUser ? (
          <User className="w-4 h-4 text-white" />
        ) : (
          <Bot className="w-4 h-4 text-white" />
        )}
      </div>

      {/* Message Content */}
      <div className={cn(
        "flex-1 max-w-[80%] md:max-w-[70%] lg:max-w-[60%]",
        isUser && "text-right"
      )}>
        {/* Message Bubble */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          className={cn(
            "rounded-2xl px-4 py-3 shadow-sm relative",
            isUser 
              ? "bg-gradient-to-r from-primary-500 to-primary-600 text-white ml-auto" 
              : "bg-white text-gray-800 border border-gray-200"
          )}
        >
          {/* AI Confidence Indicator */}
          {isAI && message.confidence && (
            <div className="absolute -top-2 -right-2 bg-gradient-to-r from-green-400 to-green-500 text-white text-xs px-2 py-1 rounded-full flex items-center space-x-1">
              <Sparkles className="w-3 h-3" />
              <span>{Math.round(message.confidence * 100)}%</span>
            </div>
          )}

          {/* Image Display */}
          {message.image && (
            <div className="mb-3">
              <img
                src={message.image}
                alt="Uploaded medical image"
                className="max-w-full max-h-64 rounded-lg shadow-md object-contain"
              />
            </div>
          )}

          {/* Message Text */}
          <div className="prose prose-sm max-w-none">
            <p className="text-sm leading-relaxed whitespace-pre-wrap">
              {message.content}
            </p>
          </div>

          {/* Speaker Button for AI Messages */}
          {!isUser && (
            <motion.button
              onClick={speakMessage}
              className={cn(
                "mt-2 p-2 rounded-lg transition-all",
                isSpeaking
                  ? "bg-blue-100 text-blue-600"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              )}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              title={isSpeaking ? "Stop reading" : "Read message aloud"}
            >
              {isSpeaking ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </motion.button>
          )}          {/* Timestamp - Hide for welcome messages and null timestamps */}
          {message.timestamp !== null && !message.isWelcome && (
            <div className={cn(
              "flex items-center space-x-1 mt-2 text-xs opacity-70",
              isUser ? "justify-end" : "justify-start"
            )}>
              <Clock className="w-3 h-3" />
              <span>{formatTime(message.timestamp)}</span>
              <span>•</span>
              <span>{formatDate(message.timestamp)}</span>
            </div>
          )}
        </motion.div>

        {/* Additional AI Features */}
        {isAI && message.confidence && (
          <div className="mt-2 space-y-3">
            {/* Confidence and Reliability */}
            <div className="flex items-center space-x-2 text-xs text-gray-500">
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>High confidence response</span>
              </div>
              {message.confidence > 0.8 && (
                <div className="flex items-center space-x-1 text-green-600">
                  <Sparkles className="w-3 h-3" />
                  <span>Reliable</span>
                </div>
              )}
            </div>

            {/* Diagnosis Display */}
            {message.diagnosis && (
              <div className="flex items-center space-x-1 text-xs">
                <span className="font-medium">Diagnosis:</span>
                <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full">
                  {message.diagnosis.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </span>
              </div>
            )}

            {/* Severity Indicator */}
            {message.severity && (
              <div className="flex items-center space-x-1 text-xs">
                <span className="font-medium">Severity:</span>
                <span className={cn(
                  "px-2 py-1 rounded-full text-white",
                  message.severity === 'high' && "bg-red-500",
                  message.severity === 'moderate' && "bg-yellow-500",
                  message.severity === 'low' && "bg-green-500"
                )}>
                  {message.severity.charAt(0).toUpperCase() + message.severity.slice(1)}
                </span>
              </div>
            )}

            {/* Duration */}
            {message.duration && (
              <div className="flex items-center space-x-1 text-xs text-gray-600">
                <span className="font-medium">Expected duration:</span>
                <span>{message.duration}</span>
              </div>
            )}

            {/* Enhanced Advice Display */}
            {message.advice && message.advice.length > 0 && (
              <div className="space-y-2">
                {message.advice.map((adviceItem, index) => {
                  // Check if this is a home remedies section
                  if (adviceItem.includes('🏠 **Home Remedies')) {
                    return (
                      <div key={index} className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                        <h4 className="text-xs font-semibold text-blue-800 mb-2">🏠 Home Remedies:</h4>
                        <ul className="space-y-1 text-xs text-blue-700">
                          {message.advice.slice(index + 1, index + 4).map((remedy, remedyIndex) => {
                            if (remedy.startsWith('• ')) {
                              return (
                                <li key={remedyIndex} className="flex items-start space-x-2">
                                  <span className="text-blue-500 mt-0.5">•</span>
                                  <span>{remedy.replace('• ', '')}</span>
                                </li>
                              );
                            }
                            return null;
                          })}
                        </ul>
                      </div>
                    );
                  }
                  
                  // Check if this is an OTC medicines section
                  if (adviceItem.includes('💊 **OTC Medicines')) {
                    return (
                      <div key={index} className="bg-green-50 border border-green-200 rounded-lg p-3">
                        <h4 className="text-xs font-semibold text-green-800 mb-2">💊 Over-the-Counter Medicines:</h4>
                        <ul className="space-y-1 text-xs text-green-700">
                          {message.advice.slice(index + 1, index + 4).map((medicine, medicineIndex) => {
                            if (medicine.startsWith('• ')) {
                              return (
                                <li key={medicineIndex} className="flex items-start space-x-2">
                                  <span className="text-green-500 mt-0.5">•</span>
                                  <span>{medicine.replace('• ', '')}</span>
                                </li>
                              );
                            }
                            return null;
                          })}
                        </ul>
                      </div>
                    );
                  }
                  
                  // Check if this is a warning section
                  if (adviceItem.includes('⚠️ **Warning:')) {
                    return (
                      <div key={index} className="bg-red-50 border border-red-200 rounded-lg p-3">
                        <h4 className="text-xs font-semibold text-red-800 mb-2">⚠️ Warning:</h4>
                        <p className="text-xs text-red-700">{adviceItem.replace('⚠️ **Warning:** ', '')}</p>
                      </div>
                    );
                  }
                  
                  return null;
                })}
              </div>
            )}

            {/* Legacy support for old format */}
            {message.remedies && message.remedies.length > 0 && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <h4 className="text-xs font-semibold text-blue-800 mb-2">🏠 Home Remedies:</h4>
                <ul className="space-y-1 text-xs text-blue-700">
                  {message.remedies.map((remedy, index) => (
                    <li key={index} className="flex items-start space-x-2">
                      <span className="text-blue-500 mt-0.5">•</span>
                      <span>{remedy}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {message.otc_medicines && message.otc_medicines.length > 0 && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                <h4 className="text-xs font-semibold text-green-800 mb-2">💊 Over-the-Counter Medicines:</h4>
                <ul className="space-y-1 text-xs text-green-700">
                  {message.otc_medicines.map((medicine, index) => (
                    <li key={index} className="flex items-start space-x-2">
                      <span className="text-green-500 mt-0.5">•</span>
                      <span>{medicine}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* When to See Doctor */}
            {message.when_to_see_doctor && (
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                <h4 className="text-xs font-semibold text-orange-800 mb-2">👨‍⚕️ When to See a Doctor:</h4>
                <p className="text-xs text-orange-700">{message.when_to_see_doctor}</p>
              </div>
            )}

            {/* Conditions Detected */}
            {message.detected_conditions && message.detected_conditions.length > 0 && (
              <div className="flex items-center space-x-1 text-xs text-gray-600">
                <span className="font-medium">Conditions detected:</span>
                <div className="flex flex-wrap gap-1">
                  {message.detected_conditions.map((condition, index) => (
                    <span key={index} className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-xs">
                      {condition.replace('_', ' ')}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Disclaimer */}
            {message.disclaimer && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-2 text-xs text-yellow-800">
                <div className="flex items-start space-x-1">
                  <span className="text-yellow-600">⚠️</span>
                  <span>{message.disclaimer}</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default ChatMessage; 