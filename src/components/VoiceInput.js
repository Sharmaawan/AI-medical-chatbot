import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, X, Volume2, VolumeX } from 'lucide-react';

const VoiceInput = ({ onTranscript, onClose }) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isListening) {
      startListening();
    } else {
      stopListening();
    }
  }, [isListening]);

  const startListening = () => {
    console.log('VoiceInput: Starting speech recognition...');

    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      console.error('VoiceInput: Speech recognition not supported');
      setError('Speech recognition is not supported in this browser. Please use Google Chrome for voice input functionality.');
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      console.log('VoiceInput: Speech recognition started');
      setIsListening(true);
      setError('');
    };

    recognition.onresult = (event) => {
      console.log('VoiceInput: Speech recognition result received', event);
      let finalTranscript = '';
      let interimTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }

      const fullTranscript = finalTranscript + interimTranscript;
      console.log('VoiceInput: Transcript:', fullTranscript);
      setTranscript(fullTranscript);
    };

    recognition.onerror = (event) => {
      console.error('VoiceInput: Speech recognition error:', event.error);
      setError(`Error: ${event.error}`);
      setIsListening(false);
    };

    recognition.onend = () => {
      console.log('VoiceInput: Speech recognition ended');
      setIsListening(false);
    };

    try {
      recognition.start();
      console.log('VoiceInput: Speech recognition start() called');
    } catch (error) {
      console.error('VoiceInput: Failed to start speech recognition:', error);
      setError('Failed to start speech recognition.');
    }
  };

  const stopListening = () => {
    setIsListening(false);
  };

  const handleSubmit = () => {
    if (transcript.trim()) {
      onTranscript(transcript);
      onClose();
    }
  };

  const handleClose = () => {
    stopListening();
    onClose();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={handleClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white rounded-3xl shadow-2xl p-6 w-full max-w-md"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-primary-500 to-ai-500 rounded-full flex items-center justify-center">
                {isListening ? (
                  <Volume2 className="w-5 h-5 text-white animate-pulse" />
                ) : (
                  <VolumeX className="w-5 h-5 text-white" />
                )}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Voice Input</h3>
                <p className="text-sm text-gray-600">
                  {isListening ? 'Listening...' : 'Click to start speaking'}
                </p>
              </div>
            </div>
            <button
              onClick={handleClose}
              className="p-2 rounded-full hover:bg-gray-100 transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Status */}
          <div className="mb-6">
            {error ? (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            ) : (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-blue-600 text-sm">
                  {isListening 
                    ? 'Speak now... I\'m listening to your symptoms.' 
                    : 'Click the microphone to start voice input.'
                  }
                </p>
              </div>
            )}
          </div>

          {/* Transcript */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Transcript
            </label>
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 min-h-[100px] max-h-[200px] overflow-y-auto">
              {transcript ? (
                <p className="text-gray-900 text-sm whitespace-pre-wrap">{transcript}</p>
              ) : (
                <p className="text-gray-500 text-sm italic">
                  {isListening ? 'Listening...' : 'Your speech will appear here'}
                </p>
              )}
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => setIsListening(!isListening)}
              className={`
                flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200
                ${isListening 
                  ? 'bg-red-500 text-white hover:bg-red-600' 
                  : 'bg-primary-500 text-white hover:bg-primary-600'
                }
              `}
            >
              {isListening ? (
                <>
                  <MicOff className="w-4 h-4" />
                  <span>Stop</span>
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4" />
                  <span>Start</span>
                </>
              )}
            </button>

            {transcript.trim() && (
              <button
                onClick={handleSubmit}
                className="bg-gradient-to-r from-primary-500 to-ai-500 text-white px-4 py-2 rounded-lg hover:from-primary-600 hover:to-ai-600 transition-all duration-200"
              >
                Use Transcript
              </button>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default VoiceInput; 