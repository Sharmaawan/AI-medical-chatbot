const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Simple in-memory user storage
const users = new Map();

// Add demo users for testing
users.set('admin123@gmail.com', {
  email: 'admin123@gmail.com',
  password: 'password123',
  name: 'Admin User',
  createdAt: new Date()
});

users.set('test@gmail.com', {
  email: 'test@gmail.com',
  password: '123456',
  name: 'Test User',
  createdAt: new Date()
});

// Generate token function
const generateToken = (email) => {
  return 'Bearer_' + Buffer.from(email + '_' + Date.now()).toString('base64');
};

// ====== AUTHENTICATION ROUTES ======
app.post('/api/auth/signup', (req, res) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ detail: 'Email, password, and name are required' });
    }

    if (users.has(email)) {
      return res.status(400).json({ detail: 'User already exists' });
    }

    users.set(email, { email, password, name, createdAt: new Date() });

    const access_token = generateToken(email);
    return res.json({ 
      access_token, 
      token_type: 'bearer',
      user: { email, name }
    });
  } catch (error) {
    console.error('Signup error:', error);
    return res.status(500).json({ detail: 'Signup failed' });
  }
});

app.post('/api/auth/login', (req, res) => {
  try {
    const { email, password } = req.body;
    console.log('Login attempt for:', email);

    if (!email || !password) {
      return res.status(400).json({ detail: 'Email and password are required' });
    }

    const user = users.get(email);
    if (!user) {
      console.log('User not found:', email);
      return res.status(401).json({ detail: 'Invalid email or password' });
    }

    if (user.password !== password) {
      console.log('Password mismatch for:', email);
      return res.status(401).json({ detail: 'Invalid email or password' });
    }

    console.log('Login successful for:', email);
    const access_token = generateToken(email);
    return res.json({ 
      access_token, 
      token_type: 'bearer',
      user: { email, name: user.name }
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ detail: 'Login failed' });
  }
});

// ====== API ROUTES ======
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Medical Chatbot API is running' });
});

app.post('/api/chat', (req, res) => {
  try {
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Simple response for now
    const aiResponse = {
      id: Date.now(),
      type: 'ai',
      content: 'I understand you are experiencing symptoms. Please describe them in more detail so I can provide better assistance.',
      timestamp: new Date(),
      confidence: 0.5,
      severity: 'moderate'
    };

    setTimeout(() => {
      res.json(aiResponse);
    }, 500);

  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/symptoms', (req, res) => {
  const commonSymptoms = [
    { id: 'fever', name: 'Fever', icon: '🌡️' },
    { id: 'headache', name: 'Headache', icon: '🤕' },
    { id: 'cough', name: 'Cough', icon: '🤧' },
    { id: 'fatigue', name: 'Fatigue', icon: '😴' }
  ];
  res.json(commonSymptoms);
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Medical Chatbot Server running on port ${PORT}`);
  console.log(`📡 API available at http://localhost:${PORT}/api`);
  console.log(`Demo credentials: admin123@gmail.com / password123`);
});
