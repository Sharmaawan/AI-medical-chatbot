# 🏥 AI Medical Diagnosis Chatbot

A modern, responsive medical diagnosis chatbot built with React.js, featuring a beautiful ChatGPT-style interface with voice input capabilities and real-time symptom analysis.

## ✨ Features

### 🎨 **Modern UI/UX**
- **ChatGPT-style Interface**: Clean, modern chat interface with message bubbles
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile
- **Beautiful Animations**: Smooth transitions and micro-interactions using Framer Motion
- **Glassmorphism Effects**: Modern glass-like UI elements with backdrop blur
- **Gradient Design**: Beautiful color gradients throughout the interface

### 💬 **Chat Features**
- **Real-time Messaging**: Instant message sending and receiving
- **Typing Indicators**: Shows when AI is processing your message
- **Message Timestamps**: Each message shows time and date
- **Auto-scroll**: Automatically scrolls to latest messages
- **Confidence Indicators**: Shows AI confidence level for responses

### 🎤 **Voice Input**
- **Speech Recognition**: Built-in voice input functionality
- **Real-time Transcription**: See your speech converted to text instantly
- **Voice Controls**: Start/stop voice input with visual feedback
- **Cross-browser Support**: Works on Chrome, Firefox, Safari, and Edge

### 🏥 **Medical Features**
- **Symptom Analysis**: AI analyzes your symptoms and provides insights
- **Confidence Scoring**: Each response includes a confidence percentage
- **Severity Assessment**: Categorizes conditions by severity level
- **Medical Disclaimers**: Appropriate warnings for serious conditions
- **Professional Advice**: Always recommends consulting healthcare professionals

### 🔧 **Technical Features**
- **React 18**: Latest React features with hooks and functional components
- **Tailwind CSS**: Utility-first CSS framework for rapid styling
- **Framer Motion**: Smooth animations and transitions
- **Lucide Icons**: Beautiful, consistent iconography
- **Express Backend**: Simple Node.js server for API endpoints

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd medical-chatbot-frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   # Start both frontend and backend
   npm run dev
   
   # Or start them separately
   npm run client  # Frontend (port 3000)
   npm run server  # Backend (port 3001)
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000`

## 📁 Project Structure

```
medical-chatbot-frontend/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── ChatMessage.js      # Individual message component
│   │   ├── TypingIndicator.js  # AI typing animation
│   │   └── VoiceInput.js       # Voice recognition component
│   ├── utils/
│   │   └── cn.js              # Class name utility
│   ├── App.js                 # Main application component
│   ├── index.js               # React entry point
│   └── index.css              # Global styles with Tailwind
├── server/
│   └── index.js               # Express backend server
├── package.json
├── tailwind.config.js
└── README.md
```

## 🎯 Usage

### Basic Chat
1. Type your symptoms in the input box
2. Press Enter or click the Send button
3. AI will analyze and respond with medical insights

### Voice Input
1. Click the microphone icon in the input area
2. Allow microphone permissions when prompted
3. Speak your symptoms clearly
4. Click "Use Transcript" to send the voice input

### Example Conversations
- "I have a fever and headache"
- "I'm feeling tired and dizzy"
- "I have chest pain and difficulty breathing"
- "I have a persistent cough"

## 🛠️ Technology Stack

### Frontend
- **React 18**: Modern React with hooks
- **Tailwind CSS**: Utility-first CSS framework
- **Framer Motion**: Animation library
- **Lucide React**: Icon library
- **clsx & tailwind-merge**: Class name utilities

### Backend
- **Node.js**: JavaScript runtime
- **Express**: Web framework
- **CORS**: Cross-origin resource sharing

### Development
- **Create React App**: React development environment
- **PostCSS**: CSS processing
- **Autoprefixer**: CSS vendor prefixing

## 🎨 Design System

### Colors
- **Primary**: Blue gradient (`#0ea5e9` to `#0284c7`)
- **AI**: Purple gradient (`#d946ef` to `#c026d3`)
- **Medical**: Green gradient (`#22c55e` to `#16a34a`)
- **Background**: Gradient from blue to purple to pink

### Typography
- **Font**: Inter (Google Fonts)
- **Weights**: 300, 400, 500, 600, 700, 800

### Components
- **Chat Bubbles**: Rounded corners with shadows
- **Buttons**: Gradient backgrounds with hover effects
- **Input Fields**: Focus states with ring effects
- **Modals**: Backdrop blur with smooth animations

## 🔧 Configuration

### Environment Variables
Create a `.env` file in the root directory:

```env
REACT_APP_API_URL=http://localhost:3001
PORT=3000
```

### Tailwind Configuration
The `tailwind.config.js` file includes custom colors, animations, and responsive breakpoints.

## 📱 Responsive Design

The application is fully responsive with breakpoints:
- **Mobile**: < 768px
- **Tablet**: 768px - 1024px
- **Desktop**: > 1024px

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Deploy to Vercel
```bash
npm install -g vercel
vercel
```

### Deploy to Netlify
```bash
npm run build
# Upload the build folder to Netlify
```

## 🔒 Security & Privacy

- **Medical Disclaimer**: All responses include appropriate medical disclaimers
- **No Data Storage**: Messages are not permanently stored
- **HTTPS**: Use HTTPS in production for secure communication
- **CORS**: Configured for secure cross-origin requests

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## ⚠️ Medical Disclaimer

**Important**: This AI assistant provides general health information only and should not replace professional medical advice. Always consult with qualified healthcare professionals for proper diagnosis and treatment.

## 🙏 Acknowledgments

- **React Team**: For the amazing React framework
- **Tailwind CSS**: For the utility-first CSS framework
- **Framer Motion**: For smooth animations
- **Lucide**: For beautiful icons
- **Medical Community**: For health information guidelines

---

**Built with ❤️ for better healthcare accessibility** 