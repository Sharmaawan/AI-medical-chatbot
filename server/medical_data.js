// Comprehensive Medical Dataset for AI Medical Chatbot
const medicalDataset = {
  // Common Cold & Flu
  cold: {
    symptoms: ['runny nose', 'congestion', 'sneezing', 'sore throat', 'mild fever', 'cough'],
    keywords: ['cold', 'runny nose', 'congestion', 'sneezing', 'stuffy nose'],
    remedies: [
      'Rest and get plenty of sleep',
      'Stay hydrated with water, tea, or clear broths',
      'Use over-the-counter decongestants (pseudoephedrine)',
      'Take acetaminophen or ibuprofen for fever/pain',
      'Use saline nasal sprays for congestion',
      'Gargle with warm salt water for sore throat'
    ],
    otc_medicines: [
      'Acetaminophen (Tylenol) - for fever and pain',
      'Ibuprofen (Advil, Motrin) - for fever and pain',
      'Pseudoephedrine (Sudafed) - for congestion',
      'Dextromethorphan (Robitussin) - for cough',
      'Guaifenesin (Mucinex) - for mucus'
    ],
    confidence: 0.90,
    severity: 'low',
    duration: '7-10 days',
    when_to_see_doctor: 'If symptoms persist beyond 10 days, fever above 103°F, or difficulty breathing'
  },

  flu: {
    symptoms: ['high fever', 'body aches', 'fatigue', 'headache', 'cough', 'sore throat'],
    keywords: ['flu', 'influenza', 'body aches', 'muscle pain', 'high fever'],
    remedies: [
      'Rest in bed for 3-5 days',
      'Stay hydrated with water and electrolyte drinks',
      'Take acetaminophen or ibuprofen for fever and pain',
      'Use a humidifier to ease breathing',
      'Take warm baths to reduce body aches'
    ],
    otc_medicines: [
      'Acetaminophen (Tylenol) - for fever and pain',
      'Ibuprofen (Advil, Motrin) - for fever and pain',
      'Dextromethorphan (Robitussin) - for cough',
      'Guaifenesin (Mucinex) - for mucus',
      'Zinc supplements - may reduce duration'
    ],
    confidence: 0.85,
    severity: 'moderate',
    duration: '1-2 weeks',
    when_to_see_doctor: 'If fever above 103°F, difficulty breathing, chest pain, or symptoms lasting more than 2 weeks'
  },

  // Fever
  fever: {
    symptoms: ['elevated body temperature', 'chills', 'sweating', 'headache', 'muscle aches'],
    keywords: ['fever', 'temperature', 'hot', 'burning up', 'chills'],
    remedies: [
      'Rest and stay hydrated with water, juice, or clear broths',
      'Take acetaminophen or ibuprofen to reduce fever',
      'Use cool compresses on forehead and neck',
      'Take lukewarm baths (not cold)',
      'Wear light clothing and keep room cool'
    ],
    otc_medicines: [
      'Acetaminophen (Tylenol) - 500-1000mg every 4-6 hours',
      'Ibuprofen (Advil, Motrin) - 200-400mg every 4-6 hours',
      'Aspirin (for adults only) - 325-650mg every 4-6 hours'
    ],
    confidence: 0.88,
    severity: 'moderate',
    duration: '3-5 days',
    when_to_see_doctor: 'If fever above 103°F, lasts more than 3 days, or accompanied by severe symptoms'
  },

  // Headache
  headache: {
    symptoms: ['head pain', 'pressure in head', 'sensitivity to light', 'nausea'],
    keywords: ['headache', 'head pain', 'migraine', 'tension headache'],
    remedies: [
      'Rest in a quiet, dark room',
      'Apply cold or warm compress to forehead',
      'Practice relaxation techniques and deep breathing',
      'Stay hydrated and avoid caffeine',
      'Get adequate sleep and manage stress'
    ],
    otc_medicines: [
      'Acetaminophen (Tylenol) - 500-1000mg every 4-6 hours',
      'Ibuprofen (Advil, Motrin) - 200-400mg every 4-6 hours',
      'Aspirin - 325-650mg every 4-6 hours',
      'Naproxen (Aleve) - 220-440mg every 8-12 hours'
    ],
    confidence: 0.82,
    severity: 'low',
    duration: 'Few hours to 1 day',
    when_to_see_doctor: 'If severe headache, sudden onset, accompanied by fever/stiff neck, or recurring frequently'
  },

  // Cough
  cough: {
    symptoms: ['dry cough', 'wet cough', 'chest congestion', 'throat irritation'],
    keywords: ['cough', 'coughing', 'dry cough', 'wet cough', 'chest congestion'],
    remedies: [
      'Stay hydrated with water, tea, or honey',
      'Use honey (1-2 teaspoons) for soothing',
      'Use a humidifier to add moisture to air',
      'Avoid smoking and secondhand smoke',
      'Rest your voice and avoid talking loudly'
    ],
    otc_medicines: [
      'Dextromethorphan (Robitussin DM) - for dry cough',
      'Guaifenesin (Mucinex) - for wet cough with mucus',
      'Honey-based cough syrups',
      'Cough drops with menthol or honey'
    ],
    confidence: 0.85,
    severity: 'low',
    duration: '1-3 weeks',
    when_to_see_doctor: 'If cough lasts more than 3 weeks, produces blood, or accompanied by fever/difficulty breathing'
  },

  // Sore Throat
  sore_throat: {
    symptoms: ['throat pain', 'difficulty swallowing', 'hoarse voice', 'swollen glands'],
    keywords: ['sore throat', 'throat pain', 'difficulty swallowing', 'hoarse'],
    remedies: [
      'Gargle with warm salt water (1/2 tsp salt in 8 oz water)',
      'Stay hydrated with warm liquids like tea with honey',
      'Use throat lozenges or hard candies',
      'Rest your voice and avoid talking loudly',
      'Use a humidifier to add moisture to air'
    ],
    otc_medicines: [
      'Acetaminophen (Tylenol) - for pain relief',
      'Ibuprofen (Advil, Motrin) - for pain and inflammation',
      'Throat lozenges with menthol or honey',
      'Chloraseptic spray for numbing'
    ],
    confidence: 0.87,
    severity: 'low',
    duration: '3-7 days',
    when_to_see_doctor: 'If severe pain, difficulty breathing/swallowing, or lasts more than 1 week'
  },

  // Stomach Issues
  stomach_pain: {
    symptoms: ['abdominal pain', 'cramping', 'bloating', 'nausea', 'indigestion'],
    keywords: ['stomach pain', 'abdominal pain', 'stomach ache', 'cramping', 'bloating'],
    remedies: [
      'Rest and avoid lying down immediately after eating',
      'Eat small, frequent meals',
      'Avoid spicy, fatty, or acidic foods',
      'Stay hydrated with water and clear liquids',
      'Apply heat to abdomen for cramping'
    ],
    otc_medicines: [
      'Antacids (Tums, Rolaids) - for acid reflux',
      'Simethicone (Gas-X) - for gas and bloating',
      'Bismuth subsalicylate (Pepto-Bismol) - for upset stomach',
      'Ibuprofen (Advil) - for pain (avoid on empty stomach)'
    ],
    confidence: 0.80,
    severity: 'low',
    duration: 'Few hours to 1 day',
    when_to_see_doctor: 'If severe pain, persistent vomiting, blood in stool, or pain lasting more than 24 hours'
  },

  acidity: {
    symptoms: ['heartburn', 'acid reflux', 'chest burning', 'sour taste in mouth'],
    keywords: ['acidity', 'heartburn', 'acid reflux', 'chest burning', 'sour taste'],
    remedies: [
      'Avoid lying down 2-3 hours after eating',
      'Eat smaller, more frequent meals',
      'Avoid spicy, fatty, or acidic foods',
      'Elevate head of bed 6-8 inches',
      'Avoid caffeine, alcohol, and smoking'
    ],
    otc_medicines: [
      'Antacids (Tums, Rolaids) - for immediate relief',
      'H2 blockers (Pepcid, Zantac) - for longer relief',
      'Proton pump inhibitors (Prilosec, Nexium) - for severe cases'
    ],
    confidence: 0.85,
    severity: 'low',
    duration: 'Few hours',
    when_to_see_doctor: 'If symptoms occur more than twice weekly, don\'t respond to OTC medications, or accompanied by chest pain'
  },

  // Fatigue
  fatigue: {
    symptoms: ['tiredness', 'lack of energy', 'difficulty concentrating', 'sleepiness'],
    keywords: ['fatigue', 'tired', 'exhausted', 'lack of energy', 'sleepy'],
    remedies: [
      'Ensure 7-9 hours of quality sleep',
      'Exercise regularly (even light walking)',
      'Eat a balanced diet with regular meals',
      'Stay hydrated throughout the day',
      'Practice stress management techniques'
    ],
    otc_medicines: [
      'Multivitamins - to address potential deficiencies',
      'Iron supplements - if iron deficiency is suspected',
      'B-complex vitamins - for energy support',
      'Caffeine (in moderation) - for temporary alertness'
    ],
    confidence: 0.75,
    severity: 'low',
    duration: 'Varies',
    when_to_see_doctor: 'If fatigue is persistent, severe, or accompanied by other concerning symptoms'
  },

  // Dizziness
  dizziness: {
    symptoms: ['lightheadedness', 'vertigo', 'unsteadiness', 'feeling faint'],
    keywords: ['dizzy', 'dizziness', 'lightheaded', 'vertigo', 'unsteady'],
    remedies: [
      'Sit or lie down immediately when dizzy',
      'Stay hydrated with water and electrolyte drinks',
      'Avoid sudden movements and standing up quickly',
      'Get adequate sleep and rest',
      'Avoid alcohol and caffeine'
    ],
    otc_medicines: [
      'Meclizine (Dramamine) - for motion sickness',
      'Ginger supplements - for nausea',
      'Electrolyte drinks - for dehydration'
    ],
    confidence: 0.78,
    severity: 'moderate',
    duration: 'Few minutes to hours',
    when_to_see_doctor: 'If severe, persistent, accompanied by chest pain, headache, or neurological symptoms'
  },

  // Back Pain
  back_pain: {
    symptoms: ['lower back pain', 'muscle stiffness', 'difficulty moving', 'pain with movement'],
    keywords: ['back pain', 'lower back pain', 'backache', 'muscle pain'],
    remedies: [
      'Rest for 1-2 days, then gentle movement',
      'Apply ice for first 48 hours, then heat',
      'Practice gentle stretching exercises',
      'Maintain good posture',
      'Use proper lifting techniques'
    ],
    otc_medicines: [
      'Acetaminophen (Tylenol) - for pain relief',
      'Ibuprofen (Advil, Motrin) - for pain and inflammation',
      'Naproxen (Aleve) - for longer-lasting relief',
      'Topical pain relievers (Bengay, Icy Hot)'
    ],
    confidence: 0.80,
    severity: 'moderate',
    duration: 'Few days to weeks',
    when_to_see_doctor: 'If severe pain, pain radiating down legs, numbness, or lasts more than 2 weeks'
  },

  // Serious Conditions (High Severity)
  chest_pain: {
    symptoms: ['chest pressure', 'pain radiating to arm', 'shortness of breath', 'sweating'],
    keywords: ['chest pain', 'chest pressure', 'heart pain', 'chest discomfort'],
    remedies: ['SEEK IMMEDIATE MEDICAL ATTENTION'],
    otc_medicines: ['None - Emergency medical care required'],
    confidence: 0.95,
    severity: 'high',
    duration: 'Emergency',
    when_to_see_doctor: 'IMMEDIATE - Call 911 or go to emergency room'
  },

  severe_headache: {
    symptoms: ['sudden severe headache', 'worst headache ever', 'headache with fever', 'headache with confusion'],
    keywords: ['severe headache', 'worst headache', 'sudden headache', 'thunderclap headache'],
    remedies: ['SEEK IMMEDIATE MEDICAL ATTENTION'],
    otc_medicines: ['None - Emergency medical care required'],
    confidence: 0.90,
    severity: 'high',
    duration: 'Emergency',
    when_to_see_doctor: 'IMMEDIATE - Call 911 or go to emergency room'
  },

  difficulty_breathing: {
    symptoms: ['shortness of breath', 'wheezing', 'chest tightness', 'rapid breathing'],
    keywords: ['difficulty breathing', 'shortness of breath', 'wheezing', 'can\'t breathe'],
    remedies: ['SEEK IMMEDIATE MEDICAL ATTENTION'],
    otc_medicines: ['None - Emergency medical care required'],
    confidence: 0.95,
    severity: 'high',
    duration: 'Emergency',
    when_to_see_doctor: 'IMMEDIATE - Call 911 or go to emergency room'
  }
};

// Helper function to calculate confidence based on symptom matches
const calculateConfidence = (matchedSymptoms, totalSymptoms) => {
  if (matchedSymptoms.length === 0) return 0.3; // Low confidence for unknown conditions
  return Math.min(0.95, 0.6 + (matchedSymptoms.length / totalSymptoms) * 0.35);
};

// Helper function to determine severity based on conditions
const determineSeverity = (conditions) => {
  if (conditions.some(condition => medicalDataset[condition]?.severity === 'high')) {
    return 'high';
  }
  if (conditions.some(condition => medicalDataset[condition]?.severity === 'moderate')) {
    return 'moderate';
  }
  return 'low';
};

module.exports = {
  medicalDataset,
  calculateConfidence,
  determineSeverity
}; 