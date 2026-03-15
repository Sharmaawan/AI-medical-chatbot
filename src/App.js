import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Upload, FileText, Users, Stethoscope, Heart, Mic, MicOff, AlertCircle, Moon, Sun, Calendar, Pill, Brain, Volume2, VolumeX } from 'lucide-react';
import ChatMessage from './components/ChatMessage';
import PrescriptionUpload from './components/PrescriptionUpload';
import MultiAgentMedicalTeam from './components/MultiAgentMedicalTeam';
import VaccineAppointmentScheduler from './components/VaccineAppointmentScheduler';
import MedicationManager from './components/MedicationManager';
import TypingIndicator from './components/TypingIndicator';
import VoiceInput from './components/VoiceInput';
import MedicalBackground from './components/MedicalBackground';
import Login from './components/Login';
import SignUp from './components/SignUp';
import SymptomChecker from './components/SymptomChecker';
import HealthTimeline from './components/HealthTimeline';
import MentalHealthCompanion from './components/MentalHealthCompanion';
import { cn } from './utils/cn';

function App() {
  const [activeTab, setActiveTab] = useState('chat');
  const [darkMode, setDarkMode] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [authToken, setAuthToken] = useState(null);

  useEffect(() => {
    try {
      const t = localStorage.getItem('authToken');
      if (t) setAuthToken(t);
    } catch (e) {}
  }, []);
  const [authView, setAuthView] = useState('login'); // 'login' or 'signup'
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'bot',
      content: "👋 Welcome to MediCare AI!\n\n🏥 I'm your intelligent medical assistant, here to help you understand your symptoms and get preliminary health insights.\n\n💬 Simply describe what you're experiencing, and I'll provide guidance based on the latest medical knowledge.\n\n⚠️ Remember: This is for informational purposes only and should not replace professional medical advice. Always consult healthcare professionals for proper diagnosis and treatment.",
      timestamp: null,
      isWelcome: true
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const fileInputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleImageSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedImage(file);

      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() && !selectedImage) return;

    let messageContent = inputMessage;
    let imageData = null;
    let imageType = null;

    // Handle image if selected
    if (selectedImage) {
      const reader = new FileReader();
      imageData = await new Promise((resolve) => {
        reader.onload = (e) => resolve(e.target.result.split(',')[1]); // Remove data:image/jpeg;base64, prefix
        reader.readAsDataURL(selectedImage);
      });
      imageType = selectedImage.type;
      messageContent = inputMessage || "Please analyze this medical image";
    }

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: messageContent,
      timestamp: new Date(),
      avatar: 'user',
      image: selectedImage ? imagePreview : null
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setSelectedImage(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setIsTyping(true);

    try {
      // Prepare request data
      const requestData = {
        message: messageContent,
        user_id: "default"
      };

      if (imageData) {
        requestData.image_data = imageData;
        requestData.image_type = imageType;
      }

      // Call the Flask backend with enhanced features
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { 'Authorization': `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify(requestData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
      }

      const aiResponse = await response.json();

      const botMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: aiResponse.response,
        timestamp: new Date(),
        avatar: 'bot',
        disclaimer: aiResponse.disclaimer
      };

      setMessages(prev => [...prev, botMessage]);

      // Auto-speak response if enabled
      if (autoSpeak && 'speechSynthesis' in window) {
        setTimeout(() => {
          const textToSpeak = aiResponse.response.split('\n\n**Disclaimer:**')[0].trim();
          const utterance = new SpeechSynthesisUtterance(textToSpeak);
          utterance.rate = 1;
          utterance.pitch = 1;
          utterance.volume = 1;
          window.speechSynthesis.speak(utterance);
        }, 500);
      }
    } catch (error) {
      console.error('Error calling API:', error);

      const fallbackResponse = {
        id: Date.now() + 1,
        type: 'bot',
        content: `Error: ${error.message}`,
        timestamp: new Date(),
        avatar: 'bot',
      };

      setMessages(prev => [...prev, fallbackResponse]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleVoiceInput = (transcript) => {
    setInputMessage(transcript);
    inputRef.current?.focus();
  };

  const handleLogin = (userData) => {
    setCurrentUser(userData);
    setIsAuthenticated(true);
    if (userData.token) {
      setAuthToken(userData.token);
      try { localStorage.setItem('authToken', userData.token); } catch (e) {}
    }
    // Update welcome message with user's name
    setMessages(prev => [{
      id: 1,
      type: 'bot',
      content: `👋 Welcome back, ${userData.email}!\n\n🏥 I'm your intelligent medical assistant, ready to help you understand your symptoms.\n\n💬 Tell me what you're experiencing, and I'll provide preliminary insights based on medical knowledge.\n\n⚠️ Important: This is informational only—always consult healthcare professionals for proper diagnosis.`,
      timestamp: null,
      isWelcome: true
    }]);
  };

  const handleSignUp = (userData) => {
    setCurrentUser(userData);
    setIsAuthenticated(true);
    if (userData.token) {
      setAuthToken(userData.token);
      try { localStorage.setItem('authToken', userData.token); } catch (e) {}
    }
    setMessages(prev => [{
      id: 1,
      type: 'bot',
      content: `🎉 Welcome to MediCare AI, ${userData.email}!\n\n🏥 Join our medical community and get instant health insights.\n\n💬 Tell me about your symptoms, and I'll help you understand what might be going on.\n\n⚠️ Disclaimer: This is informational—consult real healthcare professionals for diagnosis and treatment.`,
      timestamp: null,
      isWelcome: true
    }]);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
    setAuthView('login');
    setAuthToken(null);
    try { localStorage.removeItem('authToken'); } catch (e) {}
    setMessages([{
      id: 1,
      type: 'bot',
      content: "👋 Welcome to MediCare AI!\n\n🏥 I'm your intelligent medical assistant, here to help you understand your symptoms and get preliminary health insights.\n\n💬 Simply describe what you're experiencing, and I'll provide guidance based on the latest medical knowledge.\n\n⚠️ Remember: This is for informational purposes only and should not replace professional medical advice. Always consult healthcare professionals for proper diagnosis and treatment.",
      timestamp: null,
      isWelcome: true
    }]);
  };

  const switchToSignUp = () => setAuthView('signup');
  const switchToLogin = () => setAuthView('login');

  // Allow access to prescription tab without authentication for testing
  const allowUnauthenticatedAccess = activeTab === 'prescription';

  // Render authentication views if not authenticated and not accessing prescription
  if (!isAuthenticated && !allowUnauthenticatedAccess) {
    return (
      <div className={cn(
        "min-h-screen transition-all duration-500 relative overflow-hidden",
        darkMode
          ? "bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900"
          : "bg-gradient-to-br from-primary-50 via-white to-ai-50"
      )}>
        {/* Medical gradient overlay */}
        <div className="absolute inset-0 medical-gradient-bg pointer-events-none" />
        {/* Animated Medical Background */}
        <MedicalBackground darkMode={darkMode} />

        {/* Dark Mode Toggle for Auth Pages */}
        <motion.button
          onClick={() => setDarkMode(!darkMode)}
          className={cn(
            "fixed top-6 right-6 z-50 p-3 rounded-full transition-all duration-300 shadow-lg",
            darkMode
              ? "bg-gray-700 text-yellow-400 hover:bg-gray-600"
              : "bg-white/20 text-gray-600 hover:bg-white/30 backdrop-blur-sm"
          )}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {darkMode ? <Sun className="w-6 h-6" /> : <Moon className="w-6 h-6" />}
        </motion.button>

        <AnimatePresence mode="wait">
          {authView === 'login' ? (
            <Login
              key="login"
              onLogin={handleLogin}
              onSwitchToSignUp={switchToSignUp}
              darkMode={darkMode}
            />
          ) : (
            <SignUp
              key="signup"
              onSignUp={handleSignUp}
              onSwitchToLogin={switchToLogin}
              darkMode={darkMode}
            />
          )}
        </AnimatePresence>
      </div>
    );
  }

  // Render main app (authenticated or prescription access)
  return (
    <>
      <div className={cn(
        "min-h-screen transition-all duration-500 relative overflow-hidden flex",
        darkMode
          ? "bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 dark-highlight"
          : "bg-gradient-to-br from-primary-50 via-white to-ai-50"
      )}>
      {/* Medical gradient overlay */}
      <div className="absolute inset-0 medical-gradient-bg pointer-events-none" />
      {/* Animated Medical Background */}
      <MedicalBackground darkMode={darkMode} />


      {/* Sidebar */}
      <motion.div
        initial={{ x: -300 }}
        animate={{ x: 0 }}
        className={cn(
          "w-16 h-screen fixed left-0 top-0 z-40 transition-all duration-300 overflow-y-auto",
          darkMode
            ? "bg-gray-800/95 border-r border-gray-600/70 backdrop-blur-lg"
            : "bg-white/95 border-r border-gray-200/70 backdrop-blur-lg"
        )}
      >
        {/* Header in Sidebar */}
        <div className="p-3 border-b border-gray-200/20 flex justify-center">
          <motion.div
            className={cn(
              "w-8 h-8 rounded-lg flex items-center justify-center shadow-lg",
              darkMode
                ? "bg-gradient-to-r from-blue-500 to-purple-600 neon-glow"
                : "bg-gradient-to-r from-primary-500 to-ai-500 medical-glow"
            )}
            whileHover={{ scale: 1.05, rotate: 5 }}
            whileTap={{ scale: 0.95 }}
            animate={{
              scale: [1, 1.05, 1],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            <Heart className="w-5 h-5 text-white heartbeat" />
          </motion.div>
        </div>

        {/* Navigation Tabs - Icons Only */}
        <div className="p-2 space-y-1">
          <motion.button
            onClick={() => setActiveTab('chat')}
            className={cn(
              "w-full flex items-center justify-center p-3 rounded-lg transition-all duration-300",
              activeTab === 'chat'
                ? darkMode
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg neon-glow'
                  : 'bg-blue-100 text-blue-700 shadow-sm'
                : darkMode
                  ? 'text-gray-300 hover:text-white hover:bg-gray-700/50'
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
            )}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            title="AI Chat"
          >
            <Bot className="w-5 h-5 flex-shrink-0" />
          </motion.button>

          <motion.button
            onClick={() => setActiveTab('mental-health')}
            className={cn(
              "w-full flex items-center justify-center p-3 rounded-lg transition-all duration-300",
              activeTab === 'mental-health'
                ? darkMode
                  ? 'bg-gradient-to-r from-pink-600 to-purple-600 text-white shadow-lg neon-glow-pink'
                  : 'bg-pink-100 text-pink-700 shadow-sm'
                : darkMode
                  ? 'text-gray-300 hover:text-white hover:bg-gray-700/50'
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
            )}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            title="Mental Health"
          >
            <Brain className="w-5 h-5 flex-shrink-0" />
          </motion.button>

          <motion.button
            onClick={() => setActiveTab('prescription')}
            className={cn(
              "w-full flex items-center justify-center p-3 rounded-lg transition-all duration-300",
              activeTab === 'prescription'
                ? darkMode
                  ? 'bg-gradient-to-r from-green-600 to-blue-600 text-white shadow-lg neon-glow-green'
                  : 'bg-green-100 text-green-700 shadow-sm'
                : darkMode
                  ? 'text-gray-300 hover:text-white hover:bg-gray-700/50'
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
            )}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            title="Prescription OCR"
          >
            <Upload className="w-5 h-5 flex-shrink-0" />
          </motion.button>

          <motion.button
            onClick={() => setActiveTab('multi-agent')}
            className={cn(
              "w-full flex items-center justify-center p-3 rounded-lg transition-all duration-300",
              activeTab === 'multi-agent'
                ? darkMode
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg neon-glow-purple'
                  : 'bg-purple-100 text-purple-700 shadow-sm'
                : darkMode
                  ? 'text-gray-300 hover:text-white hover:bg-gray-700/50'
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
            )}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            title="Multi-Agent Team"
          >
            <Users className="w-5 h-5 flex-shrink-0" />
          </motion.button>

          <motion.button
            onClick={() => setActiveTab('vaccines')}
            className={cn(
              "w-full flex items-center justify-center p-3 rounded-lg transition-all duration-300",
              activeTab === 'vaccines'
                ? darkMode
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg neon-glow-emerald'
                  : 'bg-emerald-100 text-emerald-700 shadow-sm'
                : darkMode
                  ? 'text-gray-300 hover:text-white hover:bg-gray-700/50'
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
            )}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            title="Vaccine Appointments"
          >
            <Calendar className="w-5 h-5 flex-shrink-0" />
          </motion.button>

          <motion.button
            onClick={() => setActiveTab('medications')}
            className={cn(
              "w-full flex items-center justify-center p-3 rounded-lg transition-all duration-300",
              activeTab === 'medications'
                ? darkMode
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg neon-glow-indigo'
                  : 'bg-indigo-100 text-indigo-700 shadow-sm'
                : darkMode
                  ? 'text-gray-300 hover:text-white hover:bg-gray-700/50'
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
            )}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            title="Medications"
          >
            <Pill className="w-5 h-5 flex-shrink-0" />
          </motion.button>

          <motion.button
            onClick={() => setActiveTab('symptom-checker')}
            className={cn(
              "w-full flex items-center justify-center p-3 rounded-lg transition-all duration-300",
              activeTab === 'symptom-checker'
                ? darkMode
                  ? 'bg-gradient-to-r from-red-600 to-pink-600 text-white shadow-lg neon-glow-red'
                  : 'bg-red-100 text-red-700 shadow-sm'
                : darkMode
                  ? 'text-gray-300 hover:text-white hover:bg-gray-700/50'
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
            )}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            title="Symptom Checker"
          >
            <Stethoscope className="w-5 h-5 flex-shrink-0" />
          </motion.button>

          <motion.button
            onClick={() => setActiveTab('timeline')}
            className={cn(
              "w-full flex items-center justify-center p-3 rounded-lg transition-all duration-300",
              activeTab === 'timeline'
                ? darkMode
                  ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-lg neon-glow-cyan'
                  : 'bg-cyan-100 text-cyan-700 shadow-sm'
                : darkMode
                  ? 'text-gray-300 hover:text-white hover:bg-gray-700/50'
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
            )}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            title="Health Timeline"
          >
            <Calendar className="w-5 h-5 flex-shrink-0" />
          </motion.button>
        </div>

        {/* Bottom Controls */}
        <div className="absolute bottom-0 left-0 right-0 p-2 space-y-1">
          {/* Dark Mode Toggle */}
          <motion.button
            onClick={() => setDarkMode(!darkMode)}
            className={cn(
              "w-full p-3 rounded-lg transition-all duration-300 shadow-lg flex items-center justify-center",
              darkMode
                ? "bg-gray-700 text-yellow-400 hover:bg-gray-600"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            )}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            title={darkMode ? 'Light Mode' : 'Dark Mode'}
          >
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </motion.button>

          {/* Logout Button - only show if authenticated */}
          {isAuthenticated && (
            <motion.button
              onClick={handleLogout}
              className={cn(
                "w-full p-3 rounded-lg transition-all duration-300 shadow-lg flex items-center justify-center",
                darkMode
                  ? "bg-red-600 text-white hover:bg-red-700"
                  : "bg-red-500 text-white hover:bg-red-600"
              )}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              title="Logout"
            >
              <span className="text-lg">×</span>
            </motion.button>
          )}
        </div>
      </motion.div>

      {/* Main Content Area */}
      <div className="flex-1 ml-16 min-h-screen">
        <div className="p-6">
          {/* Tab Content */}
          <AnimatePresence mode="wait">
            {activeTab === 'chat' && (
              <motion.div
                key="chat"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className={cn(
                  "backdrop-blur-lg rounded-3xl shadow-2xl border overflow-hidden transition-all duration-300 max-w-4xl mx-auto",
                  darkMode
                    ? "bg-gray-800/95 border-gray-600/70 dark-border-highlight"
                    : "bg-white/80 border-white/20"
                )}
              >
                {/* Messages Area */}
                <div className="h-80 overflow-y-auto p-6 space-y-4">
                  <AnimatePresence>
                    {messages.map((message) => (
                      <ChatMessage key={message.id} message={message} />
                    ))}
                  </AnimatePresence>
                  {isTyping && <TypingIndicator />}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className={cn(
                  "border-t p-4 transition-colors duration-300",
                  darkMode ? "border-gray-700" : "border-gray-200"
                )}>
                  {/* Image Preview */}
                  {imagePreview && (
                    <div className="mb-4 relative inline-block">
                      <img
                        src={imagePreview}
                        alt="Selected"
                        className="max-w-32 max-h-32 rounded-lg shadow-md"
                      />
                      <motion.button
                        onClick={removeImage}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-lg"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                      >
                        <span className="text-xs">×</span>
                      </motion.button>
                    </div>
                  )}

                  <div className="flex items-center space-x-3">
                    <div className="flex-1 relative">
                      <input
                        type="text"
                        value={inputMessage}
                        onChange={(e) => setInputMessage(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && !selectedImage && handleSendMessage()}
                        placeholder={selectedImage ? "Describe this image (optional)..." : "Describe your symptoms or upload an image..."}
                        className={cn(
                          "w-full px-4 py-3 rounded-full focus:outline-none focus:ring-2 transition-all duration-300",
                          darkMode
                            ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:ring-blue-400 focus:border-transparent"
                            : "border-gray-300 focus:ring-blue-500 focus:border-transparent"
                        )}
                      />
                    </div>

                    {/* Image Upload Button */}
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleImageSelect}
                      accept="image/*"
                      className="hidden"
                    />
                    <motion.button
                      onClick={() => fileInputRef.current?.click()}
                      className={cn(
                        "p-3 rounded-full transition-all duration-300 shadow-lg",
                        selectedImage
                          ? 'bg-green-500 text-white hover:bg-green-600'
                          : darkMode
                            ? 'bg-gray-600 text-gray-300 hover:bg-gray-500'
                            : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                      )}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      title="Upload medical image"
                    >
                      <Upload className="w-5 h-5" />
                    </motion.button>

                    <motion.button
                      onClick={() => setIsListening(!isListening)}
                      className={cn(
                        "p-3 rounded-full transition-all duration-300 shadow-lg",
                        isListening
                          ? 'bg-red-500 text-white hover:bg-red-600'
                          : darkMode
                            ? 'bg-gray-600 text-gray-300 hover:bg-gray-500'
                            : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                      )}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                    </motion.button>

                    <motion.button
                      onClick={() => setAutoSpeak(!autoSpeak)}
                      className={cn(
                        "p-3 rounded-full transition-all duration-300 shadow-lg",
                        autoSpeak && darkMode
                          ? "bg-green-600 text-white hover:bg-green-700"
                          : autoSpeak && !darkMode
                          ? "bg-green-600 text-white hover:bg-green-700"
                          : darkMode
                          ? "bg-gray-700 text-gray-300 hover:bg-gray-600"
                          : "bg-gray-200 text-gray-600 hover:bg-gray-300"
                      )}
                      title={autoSpeak ? "Auto-speak enabled" : "Auto-speak disabled"}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      {autoSpeak ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
                    </motion.button>

                    <motion.button
                      onClick={handleSendMessage}
                      disabled={(!inputMessage.trim() && !selectedImage) || isTyping}
                      className={cn(
                        "p-3 rounded-full transition-all duration-300 shadow-lg",
                        darkMode
                          ? "bg-blue-600 text-white hover:bg-blue-700 disabled:bg-gray-600"
                          : "bg-blue-600 text-white hover:bg-blue-700 disabled:bg-gray-400"
                      )}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Send className="w-5 h-5" />
                    </motion.button>
                  </div>

                  {isListening && (
                    <VoiceInput
                      onTranscript={handleVoiceInput}
                      onClose={() => setIsListening(false)}
                    />
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'mental-health' && (
              <motion.div
                key="mental-health"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <MentalHealthCompanion darkMode={darkMode} />
              </motion.div>
            )}

            {activeTab === 'prescription' && (
              <motion.div
                key="prescription"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <PrescriptionUpload />
              </motion.div>
            )}

            {activeTab === 'multi-agent' && (
              <motion.div
                key="multi-agent"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <MultiAgentMedicalTeam />
              </motion.div>
            )}

            {activeTab === 'vaccines' && (
              <motion.div
                key="vaccines"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <VaccineAppointmentScheduler />
              </motion.div>
            )}

            {activeTab === 'medications' && (
              <motion.div
                key="medications"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <MedicationManager darkMode={darkMode} />
              </motion.div>
            )}

            {activeTab === 'symptom-checker' && (
              <motion.div
                key="symptom-checker"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <SymptomChecker darkMode={darkMode} />
              </motion.div>
            )}

            {activeTab === 'timeline' && (
              <motion.div
                key="timeline"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <HealthTimeline darkMode={darkMode} />
              </motion.div>
            )}

          </AnimatePresence>

          {/* Disclaimer */}
          <div className={cn(
            "mt-4 flex items-start space-x-2 text-xs transition-colors duration-300",
            darkMode ? "text-gray-400" : "text-gray-500"
          )}>
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <p>
              This AI assistant provides general health information only.
              Always consult with qualified healthcare professionals for medical advice and diagnosis.
            </p>
          </div>
        </div>
      </div>

      {/* Floating Action Button */}
      <motion.div
        className="fixed bottom-6 right-6 z-50"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 1, type: "spring", stiffness: 260, damping: 20 }}
      >
        <motion.button
          onClick={() => setActiveTab('chat')}
          className={cn(
            "w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 pulse-medical",
            darkMode
              ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:from-blue-600 hover:to-purple-700 neon-glow"
              : "bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:from-blue-600 hover:to-purple-600 medical-glow"
          )}
          whileHover={{ scale: 1.1, rotate: 5 }}
          whileTap={{ scale: 0.9 }}
          animate={darkMode ? {
            boxShadow: [
              "0 0 20px rgba(59, 130, 246, 0.6)",
              "0 0 35px rgba(59, 130, 246, 0.9)",
              "0 0 20px rgba(59, 130, 246, 0.6)"
            ]
          } : {
            boxShadow: [
              "0 0 20px rgba(59, 130, 246, 0.3)",
              "0 0 30px rgba(59, 130, 246, 0.6)",
              "0 0 20px rgba(59, 130, 246, 0.3)"
            ]
          }}
          transition={{
            boxShadow: {
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }
          }}
        >
          <motion.div
            animate={{
              rotate: [0, 10, -10, 0],
              scale: [1, 1.1, 1]
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            <Heart className="w-6 h-6 heartbeat" />
          </motion.div>
        </motion.button>
      </motion.div>
      </div>
    </>
  );
}

export default App;