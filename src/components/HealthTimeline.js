import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  Clock,
  Filter,
  Search,
  ChevronDown,
  ChevronRight,
  Stethoscope,
  Pill,
  MessageCircle,
  Heart,
  Activity,
  CheckCircle,
  AlertTriangle,
  Info,
  RefreshCw
} from 'lucide-react';
import { cn } from '../utils/cn';

const HealthTimeline = ({ darkMode }) => {
  const [timelineEvents, setTimelineEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    eventTypes: [],
    categories: [],
    dateFrom: '',
    dateTo: ''
  });
  const [showFilters, setShowFilters] = useState(false);
  const [expandedEvents, setExpandedEvents] = useState(new Set());

  // Fetch timeline data
  const fetchTimelineData = async () => {
    try {
      setLoading(true);
      const userId = 'default'; // In production, get from authentication
      const response = await fetch(`http://127.0.0.1:8000/api/timeline/${userId}`);

      if (response.ok) {
        const data = await response.json();
        setTimelineEvents(data);
        setFilteredEvents(data);
      } else {
        console.error('Failed to fetch timeline data');
      }
    } catch (error) {
      console.error('Error fetching timeline data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Apply filters
  const applyFilters = async () => {
    try {
      const userId = 'default';
      const filterParams = new URLSearchParams();

      if (filters.eventTypes.length > 0) {
        filters.eventTypes.forEach(type => filterParams.append('event_types', type));
      }
      if (filters.categories.length > 0) {
        filters.categories.forEach(cat => filterParams.append('categories', cat));
      }
      if (filters.dateFrom) filterParams.append('date_from', filters.dateFrom);
      if (filters.dateTo) filterParams.append('date_to', filters.dateTo);

      const response = await fetch(`http://127.0.0.1:8000/api/timeline/${userId}/filter?${filterParams}`);

      if (response.ok) {
        const data = await response.json();
        setFilteredEvents(data);
      }
    } catch (error) {
      console.error('Error applying filters:', error);
    }
  };

  useEffect(() => {
    fetchTimelineData();
  }, []);

  useEffect(() => {
    if (Object.values(filters).some(v => Array.isArray(v) ? v.length > 0 : v)) {
      applyFilters();
    } else {
      setFilteredEvents(timelineEvents);
    }
  }, [filters, timelineEvents]);

  // Filter by search term
  const searchFilteredEvents = filteredEvents.filter(event =>
    event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    event.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Get event icon based on type
  const getEventIcon = (eventType) => {
    switch (eventType) {
      case 'consultation': return <Stethoscope className="w-5 h-5" />;
      case 'medication': return <Pill className="w-5 h-5" />;
      case 'chat': return <MessageCircle className="w-5 h-5" />;
      case 'appointment': return <Calendar className="w-5 h-5" />;
      case 'assessment': return <Activity className="w-5 h-5" />;
      default: return <Info className="w-5 h-5" />;
    }
  };

  // Get event color based on type
  const getEventColor = (eventType) => {
    switch (eventType) {
      case 'consultation': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'medication': return 'text-green-600 bg-green-50 border-green-200';
      case 'chat': return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'appointment': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'assessment': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  // Toggle event expansion
  const toggleEventExpansion = (eventId) => {
    const newExpanded = new Set(expandedEvents);
    if (newExpanded.has(eventId)) {
      newExpanded.delete(eventId);
    } else {
      newExpanded.add(eventId);
    }
    setExpandedEvents(newExpanded);
  };

  // Format timestamp
  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      return 'Today';
    } else if (diffDays === 2) {
      return 'Yesterday';
    } else if (diffDays <= 7) {
      return `${diffDays - 1} days ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  // Handle filter changes
  const handleFilterChange = (filterType, value) => {
    setFilters(prev => ({
      ...prev,
      [filterType]: value
    }));
  };

  const availableEventTypes = ['consultation', 'medication', 'chat', 'appointment', 'assessment'];
  const availableCategories = ['medical', 'medication', 'communication', 'milestone'];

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
          <Calendar className="w-8 h-8 text-white" />
        </motion.div>
        <h3 className={cn(
          "text-xl font-bold mb-2",
          darkMode ? "text-white" : "text-gray-900"
        )}>
          Health Timeline
        </h3>
        <p className={cn(
          "text-sm",
          darkMode ? "text-gray-400" : "text-gray-600"
        )}>
          Track your health journey with chronological events and milestones
        </p>
      </div>

      {/* Controls */}
      <div className="space-y-4">
        {/* Search and Filter Toggle */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className={cn(
              "absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4",
              darkMode ? "text-gray-400" : "text-gray-500"
            )} />
            <input
              type="text"
              placeholder="Search timeline events..."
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

          <motion.button
            onClick={() => setShowFilters(!showFilters)}
            className={cn(
              "px-4 py-2 rounded-lg border transition-all duration-300 flex items-center space-x-2",
              darkMode
                ? "bg-gray-700 border-gray-600 text-white hover:bg-gray-600"
                : "border-gray-300 hover:bg-gray-50"
            )}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Filter className="w-4 h-4" />
            <span>Filters</span>
            {showFilters ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </motion.button>

          <motion.button
            onClick={fetchTimelineData}
            className="px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-300 flex items-center space-x-2"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </motion.button>
        </div>

        {/* Filters Panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className={cn(
                "rounded-xl border p-4 space-y-4 overflow-hidden",
                darkMode ? "bg-gray-800/50 border-gray-600" : "bg-gray-50 border-gray-200"
              )}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Event Types */}
                <div>
                  <label className={cn(
                    "block text-sm font-medium mb-2",
                    darkMode ? "text-gray-300" : "text-gray-700"
                  )}>
                    Event Types
                  </label>
                  <div className="space-y-1">
                    {availableEventTypes.map(type => (
                      <label key={type} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={filters.eventTypes.includes(type)}
                          onChange={(e) => {
                            const newTypes = e.target.checked
                              ? [...filters.eventTypes, type]
                              : filters.eventTypes.filter(t => t !== type);
                            handleFilterChange('eventTypes', newTypes);
                          }}
                          className="rounded"
                        />
                        <span className={cn(
                          "text-sm capitalize",
                          darkMode ? "text-gray-300" : "text-gray-700"
                        )}>
                          {type}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Categories */}
                <div>
                  <label className={cn(
                    "block text-sm font-medium mb-2",
                    darkMode ? "text-gray-300" : "text-gray-700"
                  )}>
                    Categories
                  </label>
                  <div className="space-y-1">
                    {availableCategories.map(category => (
                      <label key={category} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={filters.categories.includes(category)}
                          onChange={(e) => {
                            const newCats = e.target.checked
                              ? [...filters.categories, category]
                              : filters.categories.filter(c => c !== category);
                            handleFilterChange('categories', newCats);
                          }}
                          className="rounded"
                        />
                        <span className={cn(
                          "text-sm capitalize",
                          darkMode ? "text-gray-300" : "text-gray-700"
                        )}>
                          {category}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Date Range */}
                <div>
                  <label className={cn(
                    "block text-sm font-medium mb-2",
                    darkMode ? "text-gray-300" : "text-gray-700"
                  )}>
                    From Date
                  </label>
                  <input
                    type="date"
                    value={filters.dateFrom}
                    onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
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
                    To Date
                  </label>
                  <input
                    type="date"
                    value={filters.dateTo}
                    onChange={(e) => handleFilterChange('dateTo', e.target.value)}
                    className={cn(
                      "w-full px-3 py-2 rounded-lg border focus:outline-none focus:ring-2 transition-all duration-300",
                      darkMode
                        ? "bg-gray-700 border-gray-600 text-white focus:ring-blue-400"
                        : "border-gray-300 focus:ring-blue-500"
                    )}
                  />
                </div>
              </div>

              {/* Clear Filters */}
              <div className="flex justify-end">
                <button
                  onClick={() => setFilters({ eventTypes: [], categories: [], dateFrom: '', dateTo: '' })}
                  className={cn(
                    "px-4 py-2 rounded-lg text-sm transition-all duration-300",
                    darkMode
                      ? "text-gray-400 hover:text-white hover:bg-gray-700"
                      : "text-gray-600 hover:text-gray-800 hover:bg-gray-100"
                  )}
                >
                  Clear All Filters
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Timeline line */}
        <div className={cn(
          "absolute left-6 top-0 bottom-0 w-0.5",
          darkMode ? "bg-gray-600" : "bg-gray-300"
        )} />

        {loading ? (
          <div className="flex justify-center py-12">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            >
              <RefreshCw className="w-8 h-8 text-blue-500" />
            </motion.div>
          </div>
        ) : searchFilteredEvents.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <Calendar className={cn(
              "w-16 h-16 mx-auto mb-4",
              darkMode ? "text-gray-600" : "text-gray-400"
            )} />
            <h4 className={cn(
              "text-lg font-medium mb-2",
              darkMode ? "text-gray-400" : "text-gray-600"
            )}>
              No timeline events found
            </h4>
            <p className={cn(
              "text-sm",
              darkMode ? "text-gray-500" : "text-gray-500"
            )}>
              {searchTerm || Object.values(filters).some(v => Array.isArray(v) ? v.length > 0 : v)
                ? 'Try adjusting your search or filter criteria'
                : 'Your health timeline will appear here as you interact with the system'
              }
            </p>
          </motion.div>
        ) : (
          <div className="space-y-6">
            <AnimatePresence>
              {searchFilteredEvents.map((event, index) => (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: index * 0.1 }}
                  className="relative flex items-start space-x-4"
                >
                  {/* Timeline dot */}
                  <motion.div
                    className={cn(
                      "w-12 h-12 rounded-full flex items-center justify-center border-4 z-10",
                      getEventColor(event.event_type)
                    )}
                    whileHover={{ scale: 1.1 }}
                  >
                    {getEventIcon(event.event_type)}
                  </motion.div>

                  {/* Event card */}
                  <motion.div
                    className={cn(
                      "flex-1 rounded-xl border-2 p-4 cursor-pointer transition-all duration-300",
                      darkMode
                        ? "bg-gray-800/50 border-gray-600 hover:bg-gray-800/70"
                        : "bg-white border-gray-200 hover:shadow-lg"
                    )}
                    onClick={() => toggleEventExpansion(event.id)}
                    whileHover={{ scale: 1.02 }}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h4 className={cn(
                            "text-lg font-semibold",
                            darkMode ? "text-white" : "text-gray-900"
                          )}>
                            {event.title}
                          </h4>
                          <span className={cn(
                            "px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1",
                            getEventColor(event.event_type)
                          )}>
                            <span className="capitalize">{event.event_type}</span>
                          </span>
                        </div>

                        <p className={cn(
                          "text-sm mb-3",
                          darkMode ? "text-gray-400" : "text-gray-600"
                        )}>
                          {event.description}
                        </p>

                        <div className="flex items-center space-x-4 text-xs">
                          <span className={cn(
                            "flex items-center space-x-1",
                            darkMode ? "text-gray-500" : "text-gray-500"
                          )}>
                            <Clock className="w-3 h-3" />
                            <span>{formatTimestamp(event.timestamp)}</span>
                          </span>
                          <span className={cn(
                            "capitalize",
                            darkMode ? "text-gray-500" : "text-gray-500"
                          )}>
                            {event.category}
                          </span>
                        </div>
                      </div>

                      <motion.div
                        animate={{ rotate: expandedEvents.has(event.id) ? 180 : 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <ChevronDown className={cn(
                          "w-5 h-5",
                          darkMode ? "text-gray-400" : "text-gray-500"
                        )} />
                      </motion.div>
                    </div>

                    {/* Expanded details */}
                    <AnimatePresence>
                      {expandedEvents.has(event.id) && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-600"
                        >
                          <div className="space-y-2">
                            {Object.entries(event.details).map(([key, value]) => (
                              <div key={key} className="flex justify-between">
                                <span className={cn(
                                  "text-sm font-medium capitalize",
                                  darkMode ? "text-gray-300" : "text-gray-700"
                                )}>
                                  {key.replace('_', ' ')}:
                                </span>
                                <span className={cn(
                                  "text-sm",
                                  darkMode ? "text-gray-400" : "text-gray-600"
                                )}>
                                  {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default HealthTimeline;