import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Heart, Brain, Smile, Meh, Frown, Calendar, BookOpen, AlertTriangle, CheckCircle, MessageCircle, TrendingUp, Target, Lightbulb } from 'lucide-react';
import { cn } from '../utils/cn';

const MentalHealthCompanion = ({ darkMode }) => {
  const [activeSection, setActiveSection] = useState('chat');
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'bot',
      content: "Hello! I'm your Mental Health Companion. I'm here to support you with CBT-based conversations, mood tracking, and wellness suggestions. How are you feeling today?",
      timestamp: new Date().toLocaleTimeString(),
      mood: null
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [currentMood, setCurrentMood] = useState(null);
  const [moodEntries, setMoodEntries] = useState([]);
  const [journalEntries, setJournalEntries] = useState([]);
  const [dailyCheckIn, setDailyCheckIn] = useState(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const moodOptions = [
    { value: 1, label: 'Very Sad', icon: Frown, color: 'text-red-500' },
    { value: 2, label: 'Sad', icon: Frown, color: 'text-orange-500' },
    { value: 3, label: 'Neutral', icon: Meh, color: 'text-yellow-500' },
    { value: 4, label: 'Good', icon: Smile, color: 'text-green-500' },
    { value: 5, label: 'Excellent', icon: Smile, color: 'text-blue-500' }
  ];

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: inputMessage,
      timestamp: new Date(),
      mood: currentMood
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsTyping(true);

    try {
      const response = await fetch('/api/mental-health/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: inputMessage,
          user_id: "default",
          mood: currentMood,
          context: messages.slice(-5) // Last 5 messages for context
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const aiResponse = await response.json();

      const botMessage = {
        id: Date.now() + 1,
        type: 'bot',
        content: aiResponse.response,
        timestamp: new Date(),
        suggestions: aiResponse.suggestions || [],
        professional_help_needed: aiResponse.professional_help_needed || false
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Error calling mental health API:', error);

      const fallbackResponse = {
        id: Date.now() + 1,
        type: 'bot',
        content: "I'm here to listen. While I can't provide professional mental health treatment, I can offer general support and suggest resources. If you're experiencing a mental health crisis, please contact a professional immediately.",
        timestamp: new Date(),
        professional_help_needed: true
      };

      setMessages(prev => [...prev, fallbackResponse]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleMoodEntry = async (moodValue) => {
    setCurrentMood(moodValue);

    try {
      const response = await fetch('/api/mental-health/mood', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: "default",
          mood_level: moodValue,
          notes: `Mood logged: ${moodOptions.find(m => m.value === moodValue)?.label}`
        }),
      });

      if (response.ok) {
        const newEntry = await response.json();
        setMoodEntries(prev => [newEntry, ...prev.slice(0, 9)]); // Keep last 10 entries
      }
    } catch (error) {
      console.error('Error saving mood entry:', error);
    }
  };

  const handleJournalEntry = async (entry) => {
    try {
      const response = await fetch('/api/mental-health/journal', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: "default",
          content: entry,
          mood_level: currentMood
        }),
      });

      if (response.ok) {
        const newEntry = await response.json();
        setJournalEntries(prev => [newEntry, ...prev.slice(0, 9)]); // Keep last 10 entries
      }
    } catch (error) {
      console.error('Error saving journal entry:', error);
    }
  };

  const getWellnessSuggestions = () => {
    const suggestions = [
      "Take a 10-minute walk in nature",
      "Practice deep breathing exercises",
      "Write down 3 things you're grateful for",
      "Call a friend or loved one",
      "Try a new healthy recipe",
      "Listen to your favorite music",
      "Practice mindfulness meditation",
      "Get adequate sleep tonight",
      "Stay hydrated throughout the day",
      "Do something creative you enjoy"
    ];

    return suggestions.sort(() => Math.random() - 0.5).slice(0, 3);
  };

  const renderChatSection = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "backdrop-blur-lg rounded-3xl shadow-2xl border overflow-hidden transition-all duration-300",
        darkMode
          ? "bg-gray-800/95 border-gray-600/70 dark-border-highlight"
          : "bg-white/80 border-white/20"
      )}
    >
      {/* Header */}
      <div className={cn(
        "p-4 border-b transition-colors duration-300",
        darkMode ? "border-gray-700" : "border-gray-200"
      )}>
        <div className="flex items-center space-x-3">
          <motion.div
            className={cn(
              "w-10 h-10 rounded-full flex items-center justify-center",
              darkMode
                ? "bg-gradient-to-r from-pink-500 to-purple-600"
                : "bg-gradient-to-r from-pink-400 to-purple-500"
            )}
            animate={{
              scale: [1, 1.1, 1],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            <Brain className="w-5 h-5 text-white" />
          </motion.div>
          <div>
            <h3 className={cn(
              "font-semibold transition-colors duration-300",
              darkMode ? "text-white" : "text-gray-800"
            )}>Mental Health Companion</h3>
            <p className={cn(
              "text-sm transition-colors duration-300",
              darkMode ? "text-gray-300" : "text-gray-600"
            )}>Supportive conversations & CBT guidance</p>
          </div>
        </div>
      </div>

      {/* Mood Tracker */}
      <div className={cn(
        "p-4 border-b transition-colors duration-300",
        darkMode ? "border-gray-700" : "border-gray-200"
      )}>
        <div className="flex items-center justify-between mb-3">
          <span className={cn(
            "text-sm font-medium transition-colors duration-300",
            darkMode ? "text-gray-300" : "text-gray-700"
          )}>How are you feeling today?</span>
          {currentMood && (
            <div className="flex items-center space-x-1">
              {React.createElement(moodOptions.find(m => m.value === currentMood)?.icon, {
                className: `w-4 h-4 ${moodOptions.find(m => m.value === currentMood)?.color}`
              })}
              <span className={cn(
                "text-xs transition-colors duration-300",
                darkMode ? "text-gray-400" : "text-gray-500"
              )}>
                {moodOptions.find(m => m.value === currentMood)?.label}
              </span>
            </div>
          )}
        </div>
        <div className="flex space-x-2">
          {moodOptions.map((mood) => (
            <motion.button
              key={mood.value}
              onClick={() => handleMoodEntry(mood.value)}
              className={cn(
                "flex-1 p-2 rounded-lg transition-all duration-300 flex flex-col items-center space-y-1",
                currentMood === mood.value
                  ? darkMode
                    ? "bg-pink-600 text-white"
                    : "bg-pink-100 text-pink-700"
                  : darkMode
                    ? "bg-gray-700 text-gray-300 hover:bg-gray-600"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              )}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <mood.icon className="w-5 h-5" />
              <span className="text-xs">{mood.label}</span>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Messages Area */}
      <div className="h-80 overflow-y-auto p-4 space-y-4">
        <AnimatePresence>
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={cn(
                "flex transition-all duration-300",
                message.type === 'user' ? "justify-end" : "justify-start"
              )}
            >
              <div className={cn(
                "max-w-xs lg:max-w-md px-4 py-2 rounded-2xl shadow-sm",
                message.type === 'user'
                  ? darkMode
                    ? "bg-pink-600 text-white"
                    : "bg-pink-500 text-white"
                  : darkMode
                    ? "bg-gray-700 text-gray-100"
                    : "bg-gray-100 text-gray-800"
              )}>
                <p className="text-sm">{message.content}</p>
                {message.professional_help_needed && (
                  <div className="mt-2 flex items-center space-x-1 text-xs">
                    <AlertTriangle className="w-3 h-3 text-yellow-400" />
                    <span className="text-yellow-400">Professional help recommended</span>
                  </div>
                )}
                {message.suggestions && message.suggestions.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {message.suggestions.map((suggestion, index) => (
                      <div key={index} className="flex items-center space-x-1 text-xs">
                        <Lightbulb className="w-3 h-3 text-blue-400" />
                        <span>{suggestion}</span>
                      </div>
                    ))}
                  </div>
                )}
                <span className={cn(
                  "text-xs mt-1 block opacity-70",
                  message.type === 'user' ? "text-pink-100" : "text-gray-500"
                )}>
                  {message.timestamp.toLocaleString()}
                </span>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {isTyping && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-start"
          >
            <div className={cn(
              "px-4 py-2 rounded-2xl shadow-sm",
              darkMode ? "bg-gray-700" : "bg-gray-100"
            )}>
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className={cn(
        "border-t p-4 transition-colors duration-300",
        darkMode ? "border-gray-700" : "border-gray-200"
      )}>
        <div className="flex items-center space-x-3">
          <div className="flex-1">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Share what's on your mind..."
              className={cn(
                "w-full px-4 py-3 rounded-full focus:outline-none focus:ring-2 transition-all duration-300",
                darkMode
                  ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:ring-pink-400 focus:border-transparent"
                  : "border-gray-300 focus:ring-pink-500 focus:border-transparent"
              )}
            />
          </div>
          <motion.button
            onClick={handleSendMessage}
            disabled={!inputMessage.trim() || isTyping}
            className={cn(
              "p-3 rounded-full transition-all duration-300 shadow-lg",
              darkMode
                ? "bg-pink-600 text-white hover:bg-pink-700 disabled:bg-gray-600"
                : "bg-pink-600 text-white hover:bg-pink-700 disabled:bg-gray-400"
            )}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Send className="w-5 h-5" />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );

  const renderMoodTrackingSection = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "backdrop-blur-lg rounded-3xl shadow-2xl border overflow-hidden transition-all duration-300",
        darkMode
          ? "bg-gray-800/95 border-gray-600/70 dark-border-highlight"
          : "bg-white/80 border-white/20"
      )}
    >
      <div className="p-6">
        <div className="flex items-center space-x-3 mb-6">
          <TrendingUp className={cn(
            "w-6 h-6 transition-colors duration-300",
            darkMode ? "text-pink-400" : "text-pink-600"
          )} />
          <h3 className={cn(
            "text-xl font-semibold transition-colors duration-300",
            darkMode ? "text-white" : "text-gray-800"
          )}>Mood Tracking</h3>
        </div>

        {/* Current Mood */}
        <div className="mb-6">
          <h4 className={cn(
            "text-lg font-medium mb-3 transition-colors duration-300",
            darkMode ? "text-gray-300" : "text-gray-700"
          )}>How are you feeling right now?</h4>
          <div className="grid grid-cols-5 gap-3">
            {moodOptions.map((mood) => (
              <motion.button
                key={mood.value}
                onClick={() => handleMoodEntry(mood.value)}
                className={cn(
                  "p-4 rounded-xl transition-all duration-300 flex flex-col items-center space-y-2",
                  currentMood === mood.value
                    ? darkMode
                      ? "bg-pink-600 text-white shadow-lg"
                      : "bg-pink-100 text-pink-700 shadow-md"
                    : darkMode
                      ? "bg-gray-700 text-gray-300 hover:bg-gray-600"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                )}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <mood.icon className="w-8 h-8" />
                <span className="text-sm font-medium">{mood.label}</span>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Recent Entries */}
        <div>
          <h4 className={cn(
            "text-lg font-medium mb-3 transition-colors duration-300",
            darkMode ? "text-gray-300" : "text-gray-700"
          )}>Recent Mood Entries</h4>
          <div className="space-y-3">
            {moodEntries.length > 0 ? (
              moodEntries.map((entry, index) => (
                <motion.div
                  key={entry.id || index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={cn(
                    "p-4 rounded-xl transition-colors duration-300",
                    darkMode ? "bg-gray-700" : "bg-gray-50"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      {React.createElement(moodOptions.find(m => m.value === entry.mood_level)?.icon, {
                        className: `w-5 h-5 ${moodOptions.find(m => m.value === entry.mood_level)?.color}`
                      })}
                      <span className={cn(
                        "font-medium transition-colors duration-300",
                        darkMode ? "text-white" : "text-gray-800"
                      )}>
                        {moodOptions.find(m => m.value === entry.mood_level)?.label}
                      </span>
                    </div>
                    <span className={cn(
                      "text-sm transition-colors duration-300",
                      darkMode ? "text-gray-400" : "text-gray-500"
                    )}>
                      {new Date(entry.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  {entry.notes && (
                    <p className={cn(
                      "text-sm mt-2 transition-colors duration-300",
                      darkMode ? "text-gray-300" : "text-gray-600"
                    )}>
                      {entry.notes}
                    </p>
                  )}
                </motion.div>
              ))
            ) : (
              <div className={cn(
                "text-center py-8 transition-colors duration-300",
                darkMode ? "text-gray-400" : "text-gray-500"
              )}>
                <TrendingUp className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No mood entries yet. Start tracking your mood above!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );

  const renderJournalSection = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "backdrop-blur-lg rounded-3xl shadow-2xl border overflow-hidden transition-all duration-300",
        darkMode
          ? "bg-gray-800/95 border-gray-600/70 dark-border-highlight"
          : "bg-white/80 border-white/20"
      )}
    >
      <div className="p-6">
        <div className="flex items-center space-x-3 mb-6">
          <BookOpen className={cn(
            "w-6 h-6 transition-colors duration-300",
            darkMode ? "text-purple-400" : "text-purple-600"
          )} />
          <h3 className={cn(
            "text-xl font-semibold transition-colors duration-300",
            darkMode ? "text-white" : "text-gray-800"
          )}>Journal</h3>
        </div>

        {/* New Entry */}
        <div className="mb-6">
          <h4 className={cn(
            "text-lg font-medium mb-3 transition-colors duration-300",
            darkMode ? "text-gray-300" : "text-gray-700"
          )}>Write a new entry</h4>
          <textarea
            placeholder="What's on your mind today? How are you feeling? What are you grateful for?"
            className={cn(
              "w-full p-4 rounded-xl transition-all duration-300 resize-none",
              darkMode
                ? "bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:ring-purple-400 focus:border-transparent"
                : "border-gray-300 focus:ring-purple-500 focus:border-transparent"
            )}
            rows={4}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && e.ctrlKey) {
                const content = e.target.value.trim();
                if (content) {
                  handleJournalEntry(content);
                  e.target.value = '';
                }
              }
            }}
          />
          <p className={cn(
            "text-xs mt-2 transition-colors duration-300",
            darkMode ? "text-gray-400" : "text-gray-500"
          )}>
            Press Ctrl+Enter to save your entry
          </p>
        </div>

        {/* Recent Entries */}
        <div>
          <h4 className={cn(
            "text-lg font-medium mb-3 transition-colors duration-300",
            darkMode ? "text-gray-300" : "text-gray-700"
          )}>Recent Entries</h4>
          <div className="space-y-3">
            {journalEntries.length > 0 ? (
              journalEntries.map((entry, index) => (
                <motion.div
                  key={entry.id || index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={cn(
                    "p-4 rounded-xl transition-colors duration-300",
                    darkMode ? "bg-gray-700" : "bg-gray-50"
                  )}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className={cn(
                      "text-sm font-medium transition-colors duration-300",
                      darkMode ? "text-purple-400" : "text-purple-600"
                    )}>
                      {new Date(entry.created_at).toLocaleDateString()}
                    </span>
                    {entry.mood_level && (
                      <div className="flex items-center space-x-1">
                        {React.createElement(moodOptions.find(m => m.value === entry.mood_level)?.icon, {
                          className: `w-4 h-4 ${moodOptions.find(m => m.value === entry.mood_level)?.color}`
                        })}
                        <span className={cn(
                          "text-xs transition-colors duration-300",
                          darkMode ? "text-gray-400" : "text-gray-500"
                        )}>
                          {moodOptions.find(m => m.value === entry.mood_level)?.label}
                        </span>
                      </div>
                    )}
                  </div>
                  <p className={cn(
                    "text-sm leading-relaxed transition-colors duration-300",
                    darkMode ? "text-gray-300" : "text-gray-700"
                  )}>
                    {entry.content}
                  </p>
                </motion.div>
              ))
            ) : (
              <div className={cn(
                "text-center py-8 transition-colors duration-300",
                darkMode ? "text-gray-400" : "text-gray-500"
              )}>
                <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No journal entries yet. Start writing your thoughts above!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );

  const renderWellnessSection = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "backdrop-blur-lg rounded-3xl shadow-2xl border overflow-hidden transition-all duration-300",
        darkMode
          ? "bg-gray-800/95 border-gray-600/70 dark-border-highlight"
          : "bg-white/80 border-white/20"
      )}
    >
      <div className="p-6">
        <div className="flex items-center space-x-3 mb-6">
          <Target className={cn(
            "w-6 h-6 transition-colors duration-300",
            darkMode ? "text-green-400" : "text-green-600"
          )} />
          <h3 className={cn(
            "text-xl font-semibold transition-colors duration-300",
            darkMode ? "text-white" : "text-gray-800"
          )}>Daily Wellness</h3>
        </div>

        {/* Daily Check-in */}
        <div className="mb-6">
          <h4 className={cn(
            "text-lg font-medium mb-3 transition-colors duration-300",
            darkMode ? "text-gray-300" : "text-gray-700"
          )}>Daily Check-in</h4>
          <div className="grid grid-cols-2 gap-4">
            <motion.button
              onClick={() => setDailyCheckIn('completed')}
              className={cn(
                "p-4 rounded-xl transition-all duration-300 flex flex-col items-center space-y-2",
                dailyCheckIn === 'completed'
                  ? darkMode
                    ? "bg-green-600 text-white shadow-lg"
                    : "bg-green-100 text-green-700 shadow-md"
                  : darkMode
                    ? "bg-gray-700 text-gray-300 hover:bg-gray-600"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              )}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <CheckCircle className="w-8 h-8" />
              <span className="text-sm font-medium">Completed</span>
            </motion.button>
            <motion.button
              onClick={() => setDailyCheckIn('skipped')}
              className={cn(
                "p-4 rounded-xl transition-all duration-300 flex flex-col items-center space-y-2",
                dailyCheckIn === 'skipped'
                  ? darkMode
                    ? "bg-orange-600 text-white shadow-lg"
                    : "bg-orange-100 text-orange-700 shadow-md"
                  : darkMode
                    ? "bg-gray-700 text-gray-300 hover:bg-gray-600"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              )}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Calendar className="w-8 h-8" />
              <span className="text-sm font-medium">Skip Today</span>
            </motion.button>
          </div>
        </div>

        {/* Wellness Suggestions */}
        <div>
          <h4 className={cn(
            "text-lg font-medium mb-3 transition-colors duration-300",
            darkMode ? "text-gray-300" : "text-gray-700"
          )}>Today's Wellness Suggestions</h4>
          <div className="space-y-3">
            {getWellnessSuggestions().map((suggestion, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className={cn(
                  "p-4 rounded-xl transition-colors duration-300 flex items-center space-x-3",
                  darkMode ? "bg-gray-700" : "bg-gray-50"
                )}
              >
                <div className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center",
                  darkMode ? "bg-green-600" : "bg-green-500"
                )}>
                  <span className="text-white text-sm font-bold">{index + 1}</span>
                </div>
                <span className={cn(
                  "flex-1 transition-colors duration-300",
                  darkMode ? "text-gray-300" : "text-gray-700"
                )}>
                  {suggestion}
                </span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Professional Help Reminder */}
        <div className={cn(
          "mt-6 p-4 rounded-xl transition-colors duration-300",
          darkMode ? "bg-red-900/50 border border-red-700" : "bg-red-50 border border-red-200"
        )}>
          <div className="flex items-start space-x-3">
            <AlertTriangle className={cn(
              "w-5 h-5 mt-0.5 flex-shrink-0",
              darkMode ? "text-red-400" : "text-red-600"
            )} />
            <div>
              <h5 className={cn(
                "font-medium mb-1 transition-colors duration-300",
                darkMode ? "text-red-300" : "text-red-800"
              )}>When to Seek Professional Help</h5>
              <ul className={cn(
                "text-sm space-y-1 transition-colors duration-300",
                darkMode ? "text-red-200" : "text-red-700"
              )}>
                <li>• Persistent feelings of sadness or hopelessness</li>
                <li>• Difficulty functioning in daily life</li>
                <li>• Thoughts of self-harm or suicide</li>
                <li>• Severe anxiety or panic attacks</li>
                <li>• Significant changes in sleep or appetite</li>
              </ul>
              <p className={cn(
                "text-sm mt-2 font-medium transition-colors duration-300",
                darkMode ? "text-red-300" : "text-red-800"
              )}>
                If you're experiencing any of these, please contact a mental health professional immediately.
              </p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );

  return (
    <div className="space-y-6">
      {/* Section Navigation */}
      <div className="flex space-x-4">
        {[
          { id: 'chat', label: 'Chat', icon: MessageCircle },
          { id: 'mood', label: 'Mood Tracking', icon: TrendingUp },
          { id: 'journal', label: 'Journal', icon: BookOpen },
          { id: 'wellness', label: 'Wellness', icon: Target }
        ].map((section) => (
          <motion.button
            key={section.id}
            onClick={() => setActiveSection(section.id)}
            className={cn(
              "px-6 py-3 rounded-xl transition-all duration-300 flex items-center space-x-2 font-medium",
              activeSection === section.id
                ? darkMode
                  ? "bg-pink-600 text-white shadow-lg"
                  : "bg-pink-100 text-pink-700 shadow-md"
                : darkMode
                  ? "text-gray-300 hover:text-white hover:bg-gray-700/50"
                  : "text-gray-600 hover:text-gray-800 hover:bg-gray-100"
            )}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <section.icon className="w-5 h-5" />
            <span>{section.label}</span>
          </motion.button>
        ))}
      </div>

      {/* Section Content */}
      <AnimatePresence mode="wait">
        {activeSection === 'chat' && (
          <motion.div
            key="chat"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            {renderChatSection()}
          </motion.div>
        )}

        {activeSection === 'mood' && (
          <motion.div
            key="mood"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            {renderMoodTrackingSection()}
          </motion.div>
        )}

        {activeSection === 'journal' && (
          <motion.div
            key="journal"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            {renderJournalSection()}
          </motion.div>
        )}

        {activeSection === 'wellness' && (
          <motion.div
            key="wellness"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            {renderWellnessSection()}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MentalHealthCompanion;
