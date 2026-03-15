import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell,
  CheckCircle,
  X,
  Mail,
  MessageSquare,
  Smartphone,
  Calendar,
  Clock,
  AlertTriangle
} from 'lucide-react';
import { cn } from '../utils/cn';

const NotificationSystem = ({ appointment, onClose, darkMode }) => {
  const [notifications, setNotifications] = useState([]);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (appointment) {
      generateNotifications();
    }
  }, [appointment]);

  const generateNotifications = () => {
    const newNotifications = [
      {
        id: 1,
        type: 'email',
        title: 'Appointment Confirmation',
        message: `Your appointment with ${appointment.doctor.name} has been confirmed.`,
        recipient: appointment.patient.email,
        status: 'pending',
        icon: Mail
      },
      {
        id: 2,
        type: 'whatsapp',
        title: 'WhatsApp Appointment Confirmation',
        message: `📅 *Appointment Confirmed*\n\nHello ${appointment.patient.name},\n\nYour appointment with ${appointment.doctor.name} has been confirmed for ${appointment.date.toLocaleDateString()} at ${appointment.time}.\n\n📋 *Important Reminders:*\n• Arrive 15 minutes early\n• Bring your ID and insurance card\n• Prepare questions for your doctor\n\nThank you for choosing our healthcare services! 🏥`,
        recipient: appointment.patient.phone,
        status: 'pending',
        icon: MessageSquare
      },
      {
        id: 3,
        type: 'sms',
        title: 'SMS Appointment Reminder',
        message: `Reminder: You have an appointment with ${appointment.doctor.name} on ${appointment.date.toLocaleDateString()} at ${appointment.time}.`,
        recipient: appointment.patient.phone,
        status: 'pending',
        icon: Smartphone
      },
      {
        id: 4,
        type: 'push',
        title: 'Appointment Scheduled',
        message: `Your ${appointment.type} consultation is scheduled for ${appointment.date.toLocaleDateString()} at ${appointment.time}.`,
        recipient: 'Mobile App',
        status: 'pending',
        icon: Bell
      }
    ];

    setNotifications(newNotifications);
  };

  const sendNotification = async (notificationId) => {
    setSending(true);

    try {
      const notification = notifications.find(n => n.id === notificationId);
      if (!notification) return;

      let response;
      if (notification.type === 'whatsapp') {
        // Send WhatsApp message
        response = await fetch('http://127.0.0.1:8000/send-whatsapp', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            to_number: notification.recipient,
            message: notification.message
          }),
        });
      } else if (notification.type === 'email') {
        // Send email
        response = await fetch('http://127.0.0.1:8000/send-email', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            to_email: notification.recipient,
            subject: notification.title,
            body: notification.message
          }),
        });
      } else if (notification.type === 'sms') {
        // Send SMS (mock implementation for now)
        response = await fetch('http://127.0.0.1:8000/send-sms', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            to_number: notification.recipient,
            message: notification.message
          }),
        });
      } else {
        // Simulate for push notifications
        response = { ok: true, json: async () => ({ status: 'mock_success', message_id: `mock_push_${Date.now()}` }) };
      }

      if (response.ok) {
        const result = await response.json();
        let newStatus;
        if (result.status === 'success') {
          newStatus = 'sent';
        } else if (result.status === 'mock_success') {
          newStatus = 'mock_success';
        } else if (result.status === 'error') {
          newStatus = 'failed';
        } else {
          newStatus = 'failed';
        }
        setNotifications(prev =>
          prev.map(notif =>
            notif.id === notificationId
              ? { ...notif, status: newStatus }
              : notif
          )
        );
      } else {
        setNotifications(prev =>
          prev.map(notif =>
            notif.id === notificationId
              ? { ...notif, status: 'failed' }
              : notif
          )
        );
      }
    } catch (error) {
      console.error('Error sending notification:', error);
      setNotifications(prev =>
        prev.map(notif =>
          notif.id === notificationId
            ? { ...notif, status: 'failed' }
            : notif
        )
      );
    } finally {
      setSending(false);
    }
  };

  const sendAllNotifications = async () => {
    setSending(true);

    // Send all notifications
    for (const notification of notifications) {
      if (notification.status === 'pending') {
        try {
          await sendNotification(notification.id);
          // Add delay between sends to avoid overwhelming the backend
          await new Promise(resolve => setTimeout(resolve, 500));
        } catch (error) {
          console.error(`Failed to send notification ${notification.id}:`, error);
        }
      }
    }

    setSending(false);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'sent': return 'text-green-600 bg-green-50 border-green-200';
      case 'mock_success': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'pending': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'failed': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'sent': return <CheckCircle className="w-4 h-4" />;
      case 'mock_success': return <CheckCircle className="w-4 h-4" />;
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'failed': return <AlertTriangle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Demo Mode Banner */}
      {notifications.some(n => n.status === 'mock_success') && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-4 rounded-xl shadow-lg"
        >
          <div className="flex items-center space-x-3">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center"
            >
              <Bell className="w-4 h-4" />
            </motion.div>
            <div>
              <h4 className="font-semibold text-lg">Demo Mode Active</h4>
              <p className="text-sm text-blue-100">
                Notifications are being simulated. Configure credentials to send real messages.
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Header */}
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
          <Bell className="w-8 h-8 text-white" />
        </motion.div>
        <h3 className={cn(
          "text-xl font-bold mb-2",
          darkMode ? "text-white" : "text-gray-900"
        )}>
          Send Notifications
        </h3>
        <p className={cn(
          "text-sm",
          darkMode ? "text-gray-400" : "text-gray-600"
        )}>
          Notify the patient about their appointment
        </p>
      </div>

      {/* Appointment Summary */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className={cn(
          "p-4 rounded-xl border",
          darkMode ? "bg-gray-800/50 border-gray-600" : "bg-gray-50 border-gray-200"
        )}
      >
        <h4 className={cn(
          "font-semibold mb-3",
          darkMode ? "text-white" : "text-gray-900"
        )}>
          Appointment Details
        </h4>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className={darkMode ? "text-gray-400" : "text-gray-600"}>Doctor:</span>
            <span className={darkMode ? "text-white" : "text-gray-900"}>{appointment.doctor.name}</span>
          </div>
          <div className="flex justify-between">
            <span className={darkMode ? "text-gray-400" : "text-gray-600"}>Date:</span>
            <span className={darkMode ? "text-white" : "text-gray-900"}>
              {appointment.date.toLocaleDateString()}
            </span>
          </div>
          <div className="flex justify-between">
            <span className={darkMode ? "text-gray-400" : "text-gray-600"}>Time:</span>
            <span className={darkMode ? "text-white" : "text-gray-900"}>{appointment.time}</span>
          </div>
          <div className="flex justify-between">
            <span className={darkMode ? "text-gray-400" : "text-gray-600"}>Type:</span>
            <span className={darkMode ? "text-white" : "text-gray-900"}>
              {appointment.type === 'online' ? 'Video Call' : 'In-Person'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className={darkMode ? "text-gray-400" : "text-gray-600"}>Patient:</span>
            <span className={darkMode ? "text-white" : "text-gray-900"}>{appointment.patient.name}</span>
          </div>
        </div>
      </motion.div>

      {/* Notifications List */}
      <div className="space-y-3">
        <h4 className={cn(
          "font-semibold",
          darkMode ? "text-white" : "text-gray-900"
        )}>
          Send Notifications
        </h4>

        {notifications.map((notification, index) => {
          const IconComponent = notification.icon;

          return (
            <motion.div
              key={notification.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className={cn(
                "p-4 rounded-xl border-2 transition-all duration-300",
                darkMode
                  ? "bg-gray-800/50 border-gray-600"
                  : "bg-white border-gray-200"
              )}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <motion.div
                    className={cn(
                      "w-10 h-10 rounded-lg flex items-center justify-center",
                      darkMode ? "bg-gray-700" : "bg-gray-100"
                    )}
                    whileHover={{ scale: 1.1 }}
                  >
                    <IconComponent className={cn(
                      "w-5 h-5",
                      notification.type === 'email' && "text-blue-500",
                      notification.type === 'whatsapp' && "text-green-500",
                      notification.type === 'sms' && "text-orange-500",
                      notification.type === 'push' && "text-purple-500"
                    )} />
                  </motion.div>

                  <div className="flex-1">
                    <h5 className={cn(
                      "font-medium",
                      darkMode ? "text-white" : "text-gray-900"
                    )}>
                      {notification.title}
                    </h5>
                    <p className={cn(
                      "text-sm",
                      darkMode ? "text-gray-400" : "text-gray-600"
                    )}>
                      {notification.type.toUpperCase()} to {notification.recipient}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <div className={cn(
                    "px-3 py-1 rounded-full text-xs font-medium flex items-center space-x-1",
                    getStatusColor(notification.status)
                  )}>
                    {getStatusIcon(notification.status)}
                    <span className="capitalize">
                      {notification.status === 'mock_success' ? 'Mock Sent' : notification.status === 'failed' ? 'Failed' : notification.status}
                    </span>
                  </div>

                  {notification.status === 'mock_success' && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="text-xs text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-200 flex items-center space-x-1"
                    >
                      <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                      <span className="font-medium">Demo Mode</span>
                    </motion.div>
                  )}

                  {notification.status === 'pending' && (
                    <motion.button
                      onClick={() => sendNotification(notification.id)}
                      disabled={sending}
                      className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white text-sm rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-300"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      Send
                    </motion.button>
                  )}
                </div>
              </div>

              {(notification.status === 'sent' || notification.status === 'mock_success') && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className={`mt-3 p-3 border rounded-lg ${
                    notification.status === 'sent'
                      ? 'bg-green-50 border-green-200'
                      : 'bg-blue-50 border-blue-200'
                  }`}
                >
                  <div className={`text-sm ${notification.status === 'sent' ? 'text-green-800' : 'text-blue-800'}`}>
                    <div className="flex items-center mb-2">
                      <CheckCircle className="w-4 h-4 mr-2" />
                      <span className="font-medium">
                        {notification.status === 'sent'
                          ? 'Notification sent successfully!'
                          : 'Demo Mode: Mock notification sent'
                        }
                      </span>
                    </div>
                    {notification.status === 'mock_success' && (
                      <div className="text-xs text-blue-600 bg-blue-50 p-2 rounded border border-blue-200">
                        <strong>Note:</strong> This notification was simulated. To send real messages:
                        <br />• Configure Twilio for WhatsApp/SMS
                        <br />• Set up Gmail app password for email
                        <br />• Update credentials in .env file
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Send All Button */}
      {notifications.some(n => n.status === 'pending') && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <motion.button
            onClick={sendAllNotifications}
            disabled={sending}
            className="px-8 py-3 bg-gradient-to-r from-green-500 to-blue-600 text-white font-semibold rounded-xl hover:from-green-600 hover:to-blue-700 transition-all duration-300 shadow-lg hover:shadow-xl"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {sending ? (
              <div className="flex items-center space-x-2">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                />
                <span>Sending...</span>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Bell className="w-5 h-5" />
                <span>Send All Notifications</span>
              </div>
            )}
          </motion.button>
        </motion.div>
      )}

      {/* Completion Message */}
      {notifications.every(n => n.status === 'sent' || n.status === 'mock_success') && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`text-center p-6 border rounded-xl ${
            notifications.every(n => n.status === 'sent')
              ? 'bg-green-50 border-green-200'
              : 'bg-blue-50 border-blue-200'
          }`}
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
            className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 ${
              notifications.every(n => n.status === 'sent')
                ? 'bg-green-500'
                : 'bg-blue-500'
            }`}
          >
            <CheckCircle className="w-6 h-6 text-white" />
          </motion.div>
          <h4 className={`text-lg font-semibold mb-2 ${
            notifications.every(n => n.status === 'sent')
              ? 'text-green-800'
              : 'text-blue-800'
          }`}>
            {notifications.every(n => n.status === 'sent')
              ? 'All Notifications Sent Successfully!'
              : notifications.some(n => n.status === 'mock_success')
                ? 'Demo Mode: Mock Notifications Sent'
                : 'Notifications Sent'
            }
          </h4>
          <div className={`${
            notifications.every(n => n.status === 'sent')
              ? 'text-green-700'
              : 'text-blue-700'
          }`}>
            {notifications.every(n => n.status === 'sent')
              ? 'The patient has been notified about their appointment via email, WhatsApp, SMS, and push notification.'
              : notifications.some(n => n.status === 'mock_success')
                ? (
                  <div className="space-y-2">
                    <p>Mock notifications have been simulated successfully.</p>
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm">
                      <strong>Demo Mode Active:</strong> Messages are logged but not actually sent to recipients.
                      <br />
                      <strong>To enable real messaging:</strong>
                      <br />• Configure Twilio credentials for WhatsApp/SMS
                      <br />• Set up Gmail app password for email
                      <br />• Update .env file and restart server
                      <br />• Check MESSAGING_SETUP.md for detailed instructions
                    </div>
                  </div>
                )
                : 'Notifications have been processed. Some may be in demo mode.'
            }
          </div>
        </motion.div>
      )}

      {/* Error Message */}
      {notifications.some(n => n.status === 'failed') && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center p-6 border rounded-xl bg-red-50 border-red-200"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
            className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 bg-red-500"
          >
            <AlertTriangle className="w-6 h-6 text-white" />
          </motion.div>
          <h4 className="text-lg font-semibold mb-2 text-red-800">
            Notification Setup Required
          </h4>
          <p className="text-red-700 mb-4">
            Some notifications failed to send because messaging credentials are not configured.
          </p>
          <div className="text-left text-sm text-red-600 bg-red-100 p-3 rounded-lg">
            <p className="font-semibold mb-2">To enable real messaging:</p>
            <p>• <strong>WhatsApp:</strong> Set up Twilio account and update TWILIO_* variables in .env</p>
            <p>• <strong>Email:</strong> Configure Gmail app password and update EMAIL_* variables in .env</p>
            <p>• See MESSAGING_SETUP.md for detailed instructions</p>
          </div>
        </motion.div>
      )}

      {/* Close Button */}
      <div className="text-center">
        <motion.button
          onClick={onClose}
          className={cn(
            "px-6 py-2 rounded-lg font-medium transition-all duration-300",
            darkMode
              ? "bg-gray-700 text-gray-300 hover:bg-gray-600"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300"
          )}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          Close
        </motion.button>
      </div>
    </motion.div>
  );
};

export default NotificationSystem;